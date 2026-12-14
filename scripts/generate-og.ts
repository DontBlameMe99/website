/**
 * Generate a 1200x630 social preview card for every post from its title.
 *
 * Run: bun scripts/generate-og.ts (or bun run og)
 *
 * Reads titles, dates, and tags from app/content/posts/index.ts and writes
 * public/og directory, one PNG per post slug.
 *
 * Run this once after adding a post so its card exists before sharing it.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
	type PostSlug,
	postEntries,
	postSlugs,
} from "../app/content/posts/index";
import { SITE } from "../app/lib/site";
import { chromeBinary } from "./contrast/chromium";

const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = join(root, "public/og");
const fontPath = join(
	root,
	"public/fonts/montserrat/Montserrat-Variable.woff2",
);
const fontUrl = pathToFileURL(fontPath).href;

// Mocha tokens from app/lib/theme_catalog/schemes_dark.ts.
const CRUST = "#11111b";
const MAUVE = "#cba6f7";
const TEXT = "#cdd6f4";
const SUBTEXT = "#aab1ca";
const SURFACE0 = "#313244";

function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

function formatDate(iso: string): string {
	return new Intl.DateTimeFormat("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${iso}T00:00:00Z`));
}

function titleSize(title: string): number {
	if (title.length <= 22) return 88;
	if (title.length <= 34) return 78;
	if (title.length <= 46) return 66;
	return 58;
}

function cardHtml(slug: PostSlug): string {
	const post = postEntries[slug];
	const meta = `${formatDate(post.date)}   ${post.tags.join(", ")}`;
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
@font-face {
	font-family: "Montserrat";
	src: url("${fontUrl}") format("woff2");
	font-weight: 100 900;
	font-style: normal;
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body {
	background: ${CRUST};
	color: ${TEXT};
	font-family: "Montserrat", sans-serif;
}
main {
	height: 100%;
	padding: 72px 90px 60px;
	display: flex;
	flex-direction: column;
}
.bar {
	width: 96px;
	height: 10px;
	border-radius: 5px;
	background: ${MAUVE};
}
.middle {
	flex: 1;
	display: flex;
	align-items: center;
}
h1 {
	font-weight: 800;
	line-height: 1.15;
	letter-spacing: -0.01em;
	overflow-wrap: break-word;
}
footer {
	border-top: 1px solid ${SURFACE0};
	padding-top: 28px;
	display: flex;
	justify-content: space-between;
	align-items: baseline;
}
.site {
	color: ${MAUVE};
	font-weight: 700;
	font-size: 30px;
}
.meta {
	color: ${SUBTEXT};
	font-weight: 500;
	font-size: 27px;
	white-space: pre;
}
</style>
</head>
<body>
<main>
<div class="bar"></div>
<div class="middle"><h1 style="font-size:${titleSize(post.title)}px">${escapeHtml(post.title)}</h1></div>
<footer><span class="site">${escapeHtml(SITE.name)}</span><span class="meta">${escapeHtml(meta)}</span></footer>
</main>
</body>
</html>`;
}

async function assertPngSize(path: string): Promise<number> {
	const bytes = await readFile(path);
	const width = bytes.readUInt32BE(16);
	const height = bytes.readUInt32BE(20);
	if (width !== 1200 || height !== 630) {
		throw new Error(`${path} is ${width}x${height}, expected 1200x630.`);
	}
	return bytes.length;
}

async function main(): Promise<void> {
	if (!existsSync(fontPath)) {
		throw new Error(`Montserrat font not found at ${fontPath}.`);
	}
	const binary = chromeBinary();
	await mkdir(outDir, { recursive: true });
	const tmp = await mkdtemp(join(tmpdir(), "og-"));
	try {
		const htmlPath = join(tmp, "card.html");
		for (const slug of postSlugs) {
			await writeFile(htmlPath, cardHtml(slug), "utf8");
			const outPath = join(outDir, `${slug}.png`);
			const flags = [
				"--headless",
				"--hide-scrollbars",
				"--force-device-scale-factor=1",
				"--window-size=1200,630",
				"--virtual-time-budget=10000",
				"--no-first-run",
				"--disable-dev-shm-usage",
				`--user-data-dir=${join(tmp, "profile")}`,
				`--screenshot=${outPath}`,
				pathToFileURL(htmlPath).href,
			];
			if (process.getuid?.() === 0 || process.env.CI) {
				flags.unshift("--no-sandbox");
			}
			const result = spawnSync(binary, flags, { encoding: "utf8" });
			if (result.error) throw result.error;
			if (result.status !== 0) {
				throw new Error(
					`Chromium failed for ${slug} (exit ${result.status}).\n${result.stderr ?? ""}`,
				);
			}
			const bytes = await assertPngSize(outPath);
			console.log(`${slug}.png ${(bytes / 1024).toFixed(1)}KB`);
		}
	} finally {
		await rm(tmp, { recursive: true, force: true });
	}
}

main().catch((error: unknown) => {
	console.error(error instanceof Error ? error.message : String(error));
	process.exitCode = 1;
});
