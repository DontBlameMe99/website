/**
 * Post-build pass for the pages that need no client framework: home, projects,
 * contact, disclosure, and the 404 page are fully prerendered HTML whose only
 * interactive controls are the header theme toggle and, on contact, the email
 * copy button. Serving them the React entry means downloading ~138kB gzipped
 * of framework code to hydrate a static page. This script removes the
 * modulepreload links and every script from those five HTML files, reinserts
 * the generated font preload and theme boot scripts exactly as Vite emitted
 * them (their stylesheet URL maps only exist after Vite's define replacement,
 * so regenerating them here would lose the maps), and appends small vanilla
 * scripts for the toggle and, on contact, the copy control.
 *
 * Client-side navigation from a React page to one of these routes still
 * loads the route module through React Router as before. The dev server is
 * untouched and serves the hydrated versions.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { CONTACT } from "../app/lib/site";
import { STORAGE_KEYS } from "../app/lib/themes";

const PAGES = [
	"index.html",
	"projects/index.html",
	"contact/index.html",
	"disclosure/index.html",
	"404/index.html",
];

const toggleScript = `
<script>
	(function () {
		var btn = document.querySelector('button[aria-label^="Switch to"]');
		if (!btn || !window.__dbmBoot) return;
		var root = document.documentElement;
		var themeKeys = ${JSON.stringify(Object.values(STORAGE_KEYS))};
		var paintLabel = function () {
			var label =
				"Switch to " + (root.classList.contains("dark") ? "light" : "dark") + " theme";
			btn.setAttribute("aria-label", label);
			btn.title = label;
		};
		var syncChrome = function () {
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
			// A sheet inserted by the boot run just before this sync may not
			// have landed yet; re-sync when it does.
			document
				.querySelectorAll("link[data-scheme-css],link[data-style-css]")
				.forEach(function (link) {
					if (!link.sheet) link.addEventListener("load", syncChrome, { once: true });
				});
		};
		var applyBoot = function () {
			window.__dbmBoot();
			paintLabel();
			syncChrome();
		};
		paintLabel();
		syncChrome();
		window.addEventListener("load", syncChrome);
		btn.addEventListener("click", function () {
			var next = root.classList.contains("dark") ? "light" : "dark";
			// Keep the choice in memory first: if persistence throws, boot must
			// still paint the mode the label announces.
			window.__dbmModeOverride = next;
			try { localStorage.setItem(${JSON.stringify(STORAGE_KEYS.mode)}, next); } catch (e) {}
			applyBoot();
		});
		window.addEventListener("storage", function (event) {
			if (event.key !== null && themeKeys.indexOf(event.key) === -1) return;
			window.__dbmModeOverride = null;
			applyBoot();
		});
		var preference = window.matchMedia("(prefers-color-scheme: light)");
		preference.addEventListener("change", function (event) {
			var stored = null;
			try { stored = localStorage.getItem(${JSON.stringify(STORAGE_KEYS.mode)}); } catch (e) {}
			if (stored) return;
			window.__dbmModeOverride = event.matches ? "light" : "dark";
			applyBoot();
		});
	})();
</script>`;

// Mirrors CopyControl on the contact page (app/routes/contact/index.tsx):
// same messages, same 1600ms reset, clipboard write through useCopy's path.
const copyScript = `
<script>
	(function () {
		var btn = document.querySelector('button[aria-label="Copy email address"]');
		if (!btn) return;
		var status = btn.nextElementSibling;
		var icon = btn.querySelector(".copy-state");
		var labelNode = null;
		for (var i = 0; i < btn.childNodes.length; i++) {
			if (btn.childNodes[i].nodeType === 3) labelNode = btn.childNodes[i];
		}
		var timer = null;
		var last = "";
		var setState = function (state) {
			var label =
				state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy";
			if (labelNode) labelNode.textContent = label;
			btn.setAttribute("aria-label", label + " email address");
			if (icon) icon.setAttribute("data-copied", state === "copied" ? "true" : "false");
			if (status) {
				var message =
					state === "copied"
						? "Email address copied to the clipboard"
						: state === "failed"
							? "Could not copy. Select the address instead."
							: "";
				status.textContent = "";
				var announce = message && message === last ? message + "\\u00a0" : message;
				requestAnimationFrame(function () {
					status.textContent = announce;
				});
				if (message) last = message;
			}
		};
		btn.addEventListener("click", function () {
			if (timer) clearTimeout(timer);
			navigator.clipboard
				.writeText(${JSON.stringify(CONTACT.email)})
				.then(
					function () {
						setState("copied");
					},
					function () {
						setState("failed");
					},
				)
				.finally(function () {
					timer = setTimeout(function () {
						setState("idle");
					}, 1600);
				});
		});
	})();
</script>`;

for (const page of PAGES) {
	const path = resolve(process.cwd(), "build/client", page);
	let html = readFileSync(path, "utf8");
	const before = html.length;
	html = html.replace(/<link\b[^>]*\brel="modulepreload"[^>]*\/?>/gi, "");
	// Remove every script element by scanning tag boundaries on a lowercased
	// copy, keeping the generated font preload and boot scripts verbatim.
	const keeperMark = JSON.stringify(STORAGE_KEYS.style);
	const lower = html.toLowerCase();
	const keepers: string[] = [];
	let stripped = "";
	let cursor = 0;
	for (;;) {
		const start = lower.indexOf("<script", cursor);
		if (start === -1) {
			stripped += html.slice(cursor);
			break;
		}
		const openEnd = html.indexOf(">", start);
		const closeStart = openEnd === -1 ? -1 : lower.indexOf("</script", openEnd);
		const closeEnd = closeStart === -1 ? -1 : html.indexOf(">", closeStart);
		if (closeEnd === -1) {
			stripped += html.slice(cursor);
			break;
		}
		const element = html.slice(start, closeEnd + 1);
		if (element.includes(keeperMark)) keepers.push(element);
		stripped += html.slice(cursor, start);
		cursor = closeEnd + 1;
	}
	if (keepers.length !== 2) {
		throw new Error(
			`strip-static-js: expected font and boot scripts in ${page}, found ${keepers.length}`,
		);
	}
	html = stripped.replace(
		/(<link\b[^>]*rel="stylesheet"[^>]*\/?>)/i,
		(match) => `${match}${keepers.join("")}`,
	);
	if (!html.includes("</body>")) {
		throw new Error(`strip-static-js: no </body> in ${page}`);
	}
	const extras =
		page === "contact/index.html" ? toggleScript + copyScript : toggleScript;
	html = html.replace("</body>", () => `${extras}</body>`);
	writeFileSync(path, html);
	console.log(`strip-static-js: ${page} ${before} -> ${html.length} bytes`);
}
