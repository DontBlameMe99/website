import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";
import {
	schemeTokenBlocks,
	styleTokenBlocks,
} from "./app/lib/theme_catalog/token_blocks";
import type { ThemeTokenBlock } from "./app/lib/theme_catalog/types";
import { DEFAULT_PREFS, SCHEMES, STYLES } from "./app/lib/themes";

/**
 * The 9 non-default interface styles and 16 non-mocha color schemes ship as
 * separate hashed sheets instead of one core stylesheet. Each style file is
 * source sheet, unminified. The token blocks stay unlayered: in the single
 * bundle they sat in the base layer after the root token block and won ties
 * against it, and a file inserted before the core sheet can only keep that
 * outcome unlayered. The URL map reaches client code through a define, and the boot script in
 * app/lib/themes.ts inserts the saved visitor's link before first paint.
 */
const blocksCss = (blocks: ThemeTokenBlock[]): string =>
	blocks
		.map(
			(block) =>
				`${block.selector}{${Object.entries(block.declarations)
					.map(([key, value]) => `${key}:${value}`)
					.join(";")}}`,
		)
		.join("\n");


const sheetContent = (styleId: string): string =>
	`${blocksCss(styleTokenBlocks(styleId))}\n${readFileSync(resolve(process.cwd(), `app/styles/${styleId}.css`), "utf8")}`;
const styleSheets = new Map<string, string>();
const styleCssUrls: Record<string, string> = {};
for (const style of STYLES) {
	if (style.id === DEFAULT_PREFS.style) continue;
	const content = sheetContent(style.id);
	const hash = createHash("sha256").update(content).digest("hex").slice(0, 8);
	styleSheets.set(style.id, content);
	styleCssUrls[style.id] = `/assets/style-${style.id}-${hash}.css`;
}

const schemeSheets = new Map<string, string>();
const schemeCssUrls: Record<string, string> = {};
for (const scheme of SCHEMES) {
	if (scheme.id === "mocha") continue;
	const content = blocksCss(schemeTokenBlocks(scheme.id));
	const hash = createHash("sha256").update(content).digest("hex").slice(0, 8);
	schemeSheets.set(scheme.id, content);
	schemeCssUrls[scheme.id] = `/assets/scheme-${scheme.id}-${hash}.css`;
}

const styleCss = (): Plugin => ({
	name: "dbm-style-css",
	generateBundle() {
		if (this.environment && this.environment.name !== "client") return;
		for (const [id, content] of styleSheets) {
			this.emitFile({
				type: "asset",
				fileName: styleCssUrls[id].slice(1),
				source: content,
			});
		}
		for (const [id, content] of schemeSheets) {
			this.emitFile({
				type: "asset",
				fileName: schemeCssUrls[id].slice(1),
				source: content,
			});
		}
	},
	configureServer(server) {
		// Lazy sheets are served by the middleware below, outside Vite's CSS
		// pipeline, so no HMR update reaches them. Reload the page instead
		// when a lazy sheet or its token source changes.
		server.watcher.on("change", (file) => {
			const normalized = file.split("\\").join("/");
			const lazySheet =
				/\/app\/styles\/(futuristic|flat|glassmorphism|xp|skeuomorphic|material|msdos|minecraft|paper)\.css$/.test(
					normalized,
				);
			const lazyTokens =
				/\/app\/lib\/theme_catalog\/(style_tokens|schemes_dark|schemes_light|token_blocks|palette)\.ts$/.test(
					normalized,
				);
			if (lazySheet || lazyTokens) server.ws.send({ type: "full-reload" });
		});
		server.middlewares.use((req, res, next) => {
			const path = req.url?.split("?")[0];
			const styleHit = Object.entries(styleCssUrls).find(
				([, url]) => url === path,
			);
			const schemeHit = styleHit
				? undefined
				: Object.entries(schemeCssUrls).find(([, url]) => url === path);
			if (!styleHit && !schemeHit) {
				next();
				return;
			}
			res.setHeader("content-type", "text/css; charset=utf-8");
			// Read fresh per request so sheet edits hot-reload in dev like the
			// core sheet does, instead of serving the config-load snapshot.
			res.end(
				styleHit
					? sheetContent(styleHit[0])
					: blocksCss(schemeTokenBlocks(schemeHit?.[0] as string)),
			);
		});
	},
});

export default defineConfig({
	build: {
		reportCompressedSize: false,
	},
	plugins: [tailwindcss(), reactRouter(), styleCss()],
	define: {
		"import.meta.env.DB_STYLE_CSS_URLS": JSON.stringify(styleCssUrls),
		"import.meta.env.DB_SCHEME_CSS_URLS": JSON.stringify(schemeCssUrls),
	},
	resolve: {
		tsconfigPaths: true,
	},
	server: {
		watch: {
			ignored: [
				"**/.direnv/**",
				"**/build/**",
				"**/.react-router/**",
				"**/.tmp/**",
			],
		},
	},
});
