import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CdpSession } from "./cdp";

export type Viewport = { width: number; height: number };

/** One browser process, its throwaway profile, and its CDP connection. */
export type Chromium = {
	child: ChildProcess;
	profile: string;
	session: CdpSession;
};

const CHROME_CANDIDATES = [
	process.env.CHROME_BIN,
	"chromium",
	"chromium-browser",
	"google-chrome",
	"google-chrome-stable",
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

/** Chromium writes DevToolsActivePort once it is listening; poll for it. */
const DEVTOOLS_POLLS = 300;
const DEVTOOLS_POLL_MS = 50;

/** Enough stderr to explain a failed launch, without unbounded growth. */
const STDERR_KEEP = 4000;

/** Chromium gets this long to exit before it is killed outright. */
const EXIT_GRACE_MS = 1500;

const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export function chromeBinary(): string {
	for (const candidate of CHROME_CANDIDATES) {
		if (!candidate) continue;
		if (candidate.startsWith("/")) {
			if (existsSync(candidate)) return candidate;
			continue;
		}
		const found = spawnSync("sh", ["-c", `command -v ${candidate}`], {
			encoding: "utf8",
		});
		const path = found.stdout?.trim();
		if (found.status === 0 && path) return path;
	}
	throw new Error(
		"Chromium not found. Set CHROME_BIN or install chromium (the dev shell has it).",
	);
}

async function openTarget(port: number): Promise<CdpSession> {
	const targets = (await (
		await fetch(`http://127.0.0.1:${port}/json/list`)
	).json()) as { type: string; webSocketDebuggerUrl: string }[];
	const target = targets.find(
		(item) => item.type === "page" && item.webSocketDebuggerUrl,
	);
	if (!target) throw new Error("Chromium exposed no page target.");
	return CdpSession.connect(target.webSocketDebuggerUrl);
}

/**
 * Starts a headless Chromium on a throwaway profile and pins the viewport and
 * the media features the audit measures against.
 */
export async function launchChromium(
	viewport: Viewport,
	deviceScaleFactor: number,
): Promise<Chromium> {
	const binary = chromeBinary();
	const profile = await mkdtemp(join(tmpdir(), "dbm-contrast-"));
	const flags = [
		"--headless=new",
		"--remote-debugging-port=0",
		`--user-data-dir=${profile}`,
		"--no-first-run",
		"--no-default-browser-check",
		"--disable-search-engine-choice-screen",
		"--disable-dev-shm-usage",
		"--hide-scrollbars",
		"--force-color-profile=srgb",
		"--mute-audio",
		"about:blank",
	];
	if (process.getuid?.() === 0 || process.env.CI) flags.unshift("--no-sandbox");

	let stderr = "";
	const child = spawn(binary, flags, {
		stdio: ["ignore", "ignore", "pipe"],
	});
	child.stderr?.on("data", (chunk: Buffer) => {
		stderr += chunk.toString();
		if (stderr.length > STDERR_KEEP) stderr = stderr.slice(-STDERR_KEEP);
	});

	const discard = async (): Promise<void> => {
		child.kill("SIGKILL");
		await rm(profile, { recursive: true, force: true });
	};

	let port = 0;
	for (let i = 0; i < DEVTOOLS_POLLS; i++) {
		try {
			const text = await readFile(join(profile, "DevToolsActivePort"), "utf8");
			port = Number(text.split("\n")[0]);
			if (port) break;
		} catch {
			// not started yet
		}
		await sleep(DEVTOOLS_POLL_MS);
	}
	if (!port) {
		await discard();
		throw new Error(`Chromium did not start.\n${stderr}`);
	}

	let session: CdpSession;
	try {
		session = await openTarget(port);
	} catch (error) {
		await discard();
		throw error instanceof Error ? error : new Error(String(error));
	}

	await session.send("Page.enable");
	await session.send("Runtime.enable");
	await session.send("Emulation.setDeviceMetricsOverride", {
		width: viewport.width,
		height: viewport.height,
		deviceScaleFactor,
		mobile: false,
	});
	await session.send("Emulation.setEmulatedMedia", {
		features: [
			{ name: "prefers-reduced-motion", value: "reduce" },
			{ name: "prefers-color-scheme", value: "dark" },
		],
	});
	return { child, profile, session };
}

/** Terminates the browser and removes its profile. */
export async function stopChromium({
	child,
	profile,
}: Chromium): Promise<void> {
	child.kill("SIGTERM");
	await Promise.race([
		new Promise<void>((exited) => {
			if (child.exitCode !== null) exited();
			else child.once("exit", () => exited());
		}),
		sleep(EXIT_GRACE_MS),
	]);
	if (child.exitCode === null) child.kill("SIGKILL");
	await rm(profile, { recursive: true, force: true });
}
