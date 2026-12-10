/**
 * Post-build pass for the pages that need no client framework: home, projects,
 * contact, disclosure, and the 404 page are fully prerendered HTML whose only
 * interactive control is the header theme toggle. Serving them the React
 * entry means downloading ~138kB gzipped of framework code to hydrate a
 * static page. This script removes the modulepreload links and every script
 * from those five HTML files, reinserts the font preload and theme boot
 * scripts from app/lib/themes.ts right after the core stylesheet link, and
 * appends a small vanilla toggle that flips the stored mode and re-runs
 * window.__dbmBoot from the boot script.
 *
 * Client-side navigation from a React page to one of these routes still
 * loads the route module through React Router as before. The dev server is
 * untouched and serves the hydrated versions.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
	fontPreloadScript,
	STORAGE_KEYS,
	themeBootScript,
} from "../app/lib/themes";

const PAGES = [
	"index.html",
	"projects/index.html",
	"contact/index.html",
	"disclosure/index.html",
	"404/index.html",
];

const keepers = `<script>${fontPreloadScript}</script><script>${themeBootScript}</script>`;

const toggleScript = `
<script>
	(function () {
		var btn = document.querySelector('button[aria-label^="Switch to"]');
		if (!btn || !window.__dbmBoot) return;
		btn.addEventListener("click", function () {
			var root = document.documentElement;
			var next = root.classList.contains("dark") ? "light" : "dark";
			try { localStorage.setItem(${JSON.stringify(STORAGE_KEYS.mode)}, next); } catch (e) {}
			window.__dbmBoot();
			var label = "Switch to " + (next === "dark" ? "light" : "dark") + " theme";
			btn.setAttribute("aria-label", label);
			btn.title = label;
			try {
				var probe = document.createElement("span");
				probe.style.color = "var(--page-surface)";
				root.appendChild(probe);
				var used = getComputedStyle(probe).color;
				probe.remove();
				if (/^(rgb|oklch|#)/.test(used)) {
					document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
						meta.content = used;
					});
				}
			} catch (e) {}
		});
	})();
</script>`;

for (const page of PAGES) {
	const path = resolve(process.cwd(), "build/client", page);
	let html = readFileSync(path, "utf8");
	const before = html.length;
	html = html.replace(/<link\b[^>]*\brel="modulepreload"[^>]*\/?>/gi, "");
	// codeql[js/incomplete-multi-character-sanitization] Input is React Router's own prerender output from this repo's source, with no user-controlled content.
	html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "");
	html = html.replace(
		/(<link\b[^>]*rel="stylesheet"[^>]*\/?>)/i,
		(match) => `${match}${keepers}`,
	);
	if (!html.includes("</body>")) {
		throw new Error(`strip-static-js: no </body> in ${page}`);
	}
	html = html.replace("</body>", () => `${toggleScript}</body>`);
	writeFileSync(path, html);
	console.log(`strip-static-js: ${page} ${before} -> ${html.length} bytes`);
}
