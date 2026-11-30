import { type CdpSession, withTimeout } from "./cdp";
import {
	type Chromium,
	launchChromium,
	stopChromium,
	type Viewport,
} from "./chromium";
import { type Bitmap, decodePng } from "./png";

/** A load event that has not arrived in this long is a failure, not a slow page. */
const LOAD_TIMEOUT_MS = 30_000;

/**
 * A page in a launched browser. Everything protocol-shaped lives in
 * `CdpSession`; this adds navigation, screenshots, and the URL under test.
 */
export class Chrome {
	private constructor(
		private readonly session: CdpSession,
		private readonly browser: Chromium,
		readonly baseUrl: string,
	) {}

	static async launch(
		baseUrl: string,
		viewport: Viewport,
		deviceScaleFactor = 1,
	): Promise<Chrome> {
		const browser = await launchChromium(viewport, deviceScaleFactor);
		return new Chrome(browser.session, browser, baseUrl);
	}

	send<T = unknown>(
		method: string,
		params: Record<string, unknown> = {},
	): Promise<T> {
		return this.session.send<T>(method, params);
	}

	evaluate<T = unknown>(expression: string): Promise<T> {
		return this.session.evaluate<T>(expression);
	}

	async goto(path: string): Promise<void> {
		const loaded = this.session.waitFor("Page.loadEventFired");
		// The navigation can reject first and take the load waiter down with it.
		loaded.promise.catch(() => {});
		try {
			await this.send("Page.navigate", { url: `${this.baseUrl}${path}` });
			await withTimeout(loaded.promise, LOAD_TIMEOUT_MS, "Page load timed out");
		} finally {
			loaded.cancel();
		}
	}

	async screenshot(): Promise<Bitmap> {
		const { data } = await this.send<{ data: string }>(
			"Page.captureScreenshot",
			{
				format: "png",
				fromSurface: true,
				captureBeyondViewport: false,
			},
		);
		return decodePng(Buffer.from(data, "base64"));
	}

	async close(): Promise<void> {
		this.session.close(new Error("Chromium closed"));
		await stopChromium(this.browser);
	}
}
