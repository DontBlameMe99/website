/** A CDP command with no answer in this long is stuck, not merely slow. */
const COMMAND_TIMEOUT_MS = 30_000;

type Pending = {
	resolve: (value: unknown) => void;
	reject: (error: Error) => void;
	timer: ReturnType<typeof setTimeout>;
};

type Waiter = {
	run: () => void;
	reject: (error: Error) => void;
};

type CdpMessage = {
	id?: number;
	method?: string;
	error?: unknown;
	result?: unknown;
};

/** Rejects with `message` when `promise` has not settled within `ms`. */
export function withTimeout<T>(
	promise: Promise<T>,
	ms: number,
	message: string,
): Promise<T> {
	return new Promise<T>((resolve, reject) => {
		const timer = setTimeout(() => reject(new Error(message)), ms);
		promise.then(
			(value) => {
				clearTimeout(timer);
				resolve(value);
			},
			(error) => {
				clearTimeout(timer);
				reject(error);
			},
		);
	});
}

/**
 * One CDP connection: numbered commands, per-method event waiters, and one
 * shared failure path so a vanished browser rejects everything still pending.
 */
export class CdpSession {
	private nextId = 1;
	private disconnected = false;
	private readonly pending = new Map<number, Pending>();
	private readonly listeners = new Map<string, Waiter[]>();

	private constructor(private readonly socket: WebSocket) {}

	static async connect(url: string): Promise<CdpSession> {
		const socket = new WebSocket(url);
		await new Promise<void>((opened, failed) => {
			socket.addEventListener("open", () => opened(), { once: true });
			socket.addEventListener(
				"error",
				() => failed(new Error("Could not connect to Chromium.")),
				{ once: true },
			);
		});
		const session = new CdpSession(socket);
		socket.addEventListener("message", (event) =>
			session.receive(String(event.data)),
		);
		socket.addEventListener("close", () =>
			session.failAll(new Error("Chromium disconnected")),
		);
		socket.addEventListener("error", () =>
			session.failAll(new Error("Chromium disconnected")),
		);
		return session;
	}

	send<T = unknown>(
		method: string,
		params: Record<string, unknown> = {},
	): Promise<T> {
		if (this.disconnected)
			return Promise.reject(new Error("Chromium disconnected"));
		return new Promise<T>((send, failed) => {
			const id = this.nextId++;
			const timer = setTimeout(() => {
				if (!this.pending.delete(id)) return;
				failed(new Error(`CDP ${method} timed out`));
			}, COMMAND_TIMEOUT_MS);
			this.pending.set(id, {
				resolve: (value) => {
					clearTimeout(timer);
					send(value as T);
				},
				reject: (error) => {
					clearTimeout(timer);
					failed(error);
				},
				timer,
			});
			try {
				this.socket.send(JSON.stringify({ id, method, params }));
			} catch (error) {
				if (!this.pending.delete(id)) return;
				clearTimeout(timer);
				failed(error instanceof Error ? error : new Error(String(error)));
			}
		});
	}

	/** Evaluates an expression in the page and returns its value. */
	async evaluate<T = unknown>(expression: string): Promise<T> {
		const result = await this.send<{
			result: { value?: T };
			exceptionDetails?: { exception?: { description?: string } };
		}>("Runtime.evaluate", {
			expression,
			awaitPromise: true,
			returnByValue: true,
		});
		if (result.exceptionDetails) {
			throw new Error(
				result.exceptionDetails.exception?.description ??
					"evaluate failed in the page",
			);
		}
		return result.result.value as T;
	}

	/** Resolves on the next `method` event, or rejects when the browser dies. */
	waitFor(method: string): { promise: Promise<void>; cancel: () => void } {
		let remove = () => {};
		const promise = new Promise<void>((resolveOnce, rejectOnce) => {
			const waiter: Waiter = {
				run: () => {
					remove();
					resolveOnce();
				},
				reject: (error) => {
					remove();
					rejectOnce(error);
				},
			};
			remove = () =>
				this.listeners.set(
					method,
					(this.listeners.get(method) ?? []).filter((item) => item !== waiter),
				);
			this.listeners.set(method, [
				...(this.listeners.get(method) ?? []),
				waiter,
			]);
		});
		return { promise, cancel: () => remove() };
	}

	/** Fails everything in flight and drops the socket. */
	close(error: Error): void {
		this.failAll(error);
		try {
			this.socket.close();
		} catch {
			// already closed
		}
	}

	private failAll(error: Error): void {
		if (this.disconnected) return;
		this.disconnected = true;
		for (const pending of this.pending.values()) {
			clearTimeout(pending.timer);
			pending.reject(error);
		}
		this.pending.clear();
		for (const waiters of this.listeners.values()) {
			for (const waiter of waiters) waiter.reject(error);
		}
		this.listeners.clear();
	}

	private receive(raw: string): void {
		const message = JSON.parse(raw) as CdpMessage;
		if (message.id !== undefined) {
			const pending = this.pending.get(message.id);
			if (!pending) return;
			this.pending.delete(message.id);
			clearTimeout(pending.timer);
			if (message.error)
				pending.reject(new Error(JSON.stringify(message.error)));
			else pending.resolve(message.result);
			return;
		}
		if (!message.method) return;
		for (const waiter of this.listeners.get(message.method) ?? []) waiter.run();
	}
}
