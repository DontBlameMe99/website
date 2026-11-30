import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Served from build/client; the prerendered tree with the SPA fallback. */
export function buildRoot(): string {
	return resolve(
		dirname(fileURLToPath(import.meta.url)),
		"..",
		"..",
		"build",
		"client",
	);
}

const MIME: Record<string, string> = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".svg": "image/svg+xml",
	".woff2": "font/woff2",
	".png": "image/png",
	".webp": "image/webp",
	".xml": "application/xml; charset=utf-8",
	".txt": "text/plain; charset=utf-8",
};

export type StaticServer = {
	port: number;
	stop: () => Promise<void>;
};

/** Serves the prerendered tree, with the SPA fallback the build ships. */
export async function serveStatic(root: string): Promise<StaticServer> {
	if (!existsSync(join(root, "index.html"))) {
		throw new Error(
			`${root}/index.html is missing. Run "bun run build" before the contrast audit.`,
		);
	}

	const server = createServer((request, response) => {
		void (async () => {
			const url = new URL(request.url ?? "/", "http://localhost");
			let path = decodeURIComponent(url.pathname);
			if (path.endsWith("/")) path += "index.html";

			const candidates = [
				join(root, path),
				join(root, path, "index.html"),
				join(root, "__spa-fallback.html"),
			];
			for (const candidate of candidates) {
				if (!candidate.startsWith(resolve(root))) continue;
				if (!existsSync(candidate) || !statSync(candidate).isFile()) continue;
				response.writeHead(200, {
					"Content-Type":
						MIME[extname(candidate)] ?? "application/octet-stream",
				});
				response.end(readFileSync(candidate));
				return;
			}
			response.writeHead(404, { "Content-Type": "text/plain" });
			response.end("not found");
		})().catch(() => {
			try {
				response.writeHead(500);
				response.end();
			} catch {
				// the response is already gone
			}
		});
	});

	await new Promise<void>((listening) =>
		server.listen(0, "127.0.0.1", listening),
	);
	const address = server.address();
	const port = typeof address === "object" && address ? address.port : 0;
	return {
		port,
		stop: () =>
			new Promise<void>((closed) => {
				server.close(() => closed());
			}),
	};
}
