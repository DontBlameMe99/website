import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";
import { styleTokenBlocks } from "./app/lib/theme_catalog/token_blocks";
import { DEFAULT_PREFS, STYLES } from "./app/lib/themes";

/**
 * The 8 non-default interface styles ship as separate hashed sheets instead of
 * one core stylesheet. Each file is the style's token block followed by its
 * source sheet, unminified. The token blocks stay unlayered: in the single
 * bundle they sat in the base layer after the root token block and won ties
 * against it, and a file inserted before the core sheet can only keep that
 * outcome unlayered. The URL map reaches client code through a define, and the boot script in
 * app/lib/themes.ts inserts the saved visitor's link before first paint.
 */
const blockCss = (styleId: string): string =>
	styleTokenBlocks(styleId)
		.map(
			(block) =>
				`${block.selector}{${Object.entries(block.declarations)
					.map(([key, value]) => `${key}:${value}`)
					.join(";")}}`,
		)
		.join("\n");


const sheetContent = (styleId: string): string =>
	`${blockCss(styleId)}\n${readFileSync(resolve(process.cwd(), `app/styles/${styleId}.css`), "utf8")}`;
const styleSheets = new Map<string, string>();
const styleCssUrls: Record<string, string> = {};
for (const style of STYLES) {
	if (style.id === DEFAULT_PREFS.style) continue;
	const content = sheetContent(style.id);
	const hash = createHash("sha256").update(content).digest("hex").slice(0, 8);
	styleSheets.set(style.id, content);
	styleCssUrls[style.id] = `/assets/style-${style.id}-${hash}.css`;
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
	},
	configureServer(server) {
		server.middlewares.use((req, res, next) => {
			const hit = Object.entries(styleCssUrls).find(
				([, url]) => url === req.url?.split("?")[0],
			);
			if (!hit) {
				next();
				return;
			}
			res.setHeader("content-type", "text/css; charset=utf-8");
			// Read fresh per request so sheet edits hot-reload in dev like the
			// core sheet does, instead of serving the config-load snapshot.
			res.end(sheetContent(hit[0]));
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
