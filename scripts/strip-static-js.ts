/**
 * Post-build pass for the pages that need no client framework: home, projects,
 * contact, disclosure, and the 404 page are fully prerendered HTML whose only
 * interactive controls are the header theme toggle and, on contact, the email
 * copy button. Serving them the React entry means downloading ~138kB gzipped
 * of framework code to hydrate a static page. This script removes the
 * modulepreload links and every script except ld+json blocks from those five
 * HTML files, reinserts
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
import { SCHEMES, STORAGE_KEYS } from "../app/lib/themes";

const PAGES = [
	"index.html",
	"projects/index.html",
	"contact/index.html",
	"disclosure/index.html",
	"404/index.html",
];

const toggleScriptFor = (schemeUrls: Record<string, string>) => `
<script>
	(function () {
		var btn = document.querySelector('button[aria-label^="Switch to"]');
		if (!btn || !window.__dbmBoot) return;
		var root = document.documentElement;
		var themeKeys = ${JSON.stringify(Object.values(STORAGE_KEYS))};
		var schemeUrls = ${JSON.stringify(schemeUrls)};
		var darkSchemes = ${JSON.stringify(SCHEMES.filter((s) => s.mode === "dark").map((s) => s.id))};
		var lightSchemes = ${JSON.stringify(SCHEMES.filter((s) => s.mode === "light").map((s) => s.id))};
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
		var nav = document.querySelector('nav[aria-label="Primary"]');
		var pill = null;
		var marker = null;
		var syncMarkers = function () {
			if (!nav) return;
			var style = root.dataset.style;
			var active = nav.querySelector('a[aria-current="page"]');
			if (style === "material") {
				if (!pill) {
					pill = document.createElement("span");
					pill.className = "nav-pill";
					pill.setAttribute("aria-hidden", "true");
					nav.insertBefore(pill, nav.firstChild);
				}
				if (active) {
					var nb = nav.getBoundingClientRect();
					var lb = active.getBoundingClientRect();
					pill.style.transform = "translateX(" + (lb.left - nb.left) + "px)";
					pill.style.width = lb.width + "px";
					pill.style.opacity = "1";
				} else {
					pill.style.opacity = "0";
				}
			} else if (pill) {
				pill.remove();
				pill = null;
			}
			if (style === "glassmorphism") {
				if (!marker) {
					marker = document.createElement("span");
					marker.className = "glass-marker";
					marker.setAttribute("aria-hidden", "true");
					nav.insertBefore(marker, nav.firstChild);
				}
				if (active) {
					var nb2 = nav.getBoundingClientRect();
					var lb2 = active.getBoundingClientRect();
					nav.style.setProperty("--marker-left", lb2.left - nb2.left + "px");
					nav.style.setProperty("--marker-top", lb2.top - nb2.top + "px");
					nav.style.setProperty("--marker-width", lb2.width + "px");
					nav.style.setProperty("--marker-height", lb2.height + "px");
					nav.style.setProperty("--marker-opacity", "1");
				} else {
					nav.style.setProperty("--marker-opacity", "0");
				}
			} else {
				if (marker) {
					marker.remove();
					marker = null;
				}
				["--marker-left", "--marker-top", "--marker-width", "--marker-height", "--marker-opacity"].forEach(
					function (name) {
						nav.style.removeProperty(name);
					},
				);
			}
		};
		var applyBoot = function () {
			window.__dbmBoot();
			paintLabel();
			syncChrome();
			syncMarkers();
		};
		var targetSchemeFor = function (next) {
			var key = next === "dark" ? ${JSON.stringify(STORAGE_KEYS.darkScheme)} : ${JSON.stringify(STORAGE_KEYS.lightScheme)};
			var list = next === "dark" ? darkSchemes : lightSchemes;
			var value = null;
			try { value = localStorage.getItem(key); } catch (e) {}
			if (list.indexOf(value) > -1) return value;
			if (value === "custom") return "custom";
			return next === "dark" ? "mocha" : "latte";
		};
		var whenSchemeReady = function (scheme, cb) {
			if (scheme === "custom" || !schemeUrls[scheme]) return cb(true);
			var link = document.querySelector('link[data-scheme-css="' + scheme + '"]');
			if (link && link.sheet) return cb(true);
			if (link) link.remove();
			link = document.createElement("link");
			link.rel = "stylesheet";
			link.href = schemeUrls[scheme];
			link.dataset.schemeCss = scheme;
			link.setAttribute("blocking", "render");
			var core = document.querySelector(
				'link[rel="stylesheet"]:not([data-scheme-css]):not([data-style-css])',
			);
			if (core && core.parentNode) core.parentNode.insertBefore(link, core);
			else document.head.appendChild(link);
			var done = false;
			var finish = function (ok) {
				if (done) return;
				done = true;
				if (!ok) link.remove();
				cb(ok);
			};
			link.addEventListener("load", function () { finish(true); }, { once: true });
			link.addEventListener("error", function () { finish(false); }, { once: true });
		};
		paintLabel();
		syncChrome();
		syncMarkers();
		window.addEventListener("load", function () {
			syncChrome();
			syncMarkers();
		});
		if (nav && typeof ResizeObserver !== "undefined") {
			var observer = new ResizeObserver(syncMarkers);
			observer.observe(nav);
			if (nav.parentElement) observer.observe(nav.parentElement);
			var current = nav.querySelector('a[aria-current="page"]');
			if (current) observer.observe(current);
		}
		if (document.fonts && document.fonts.ready) {
			void document.fonts.ready.then(syncMarkers);
		}
		btn.addEventListener("click", function () {
			var next = root.classList.contains("dark") ? "light" : "dark";
			// Wait for the target scheme sheet before flipping anything: a
			// failed request leaves mode, label, and storage unchanged.
			whenSchemeReady(targetSchemeFor(next), function (ok) {
				if (!ok) return;
				window.__dbmModeOverride = next;
				try { localStorage.setItem(${JSON.stringify(STORAGE_KEYS.mode)}, next); } catch (e) {}
				applyBoot();
			});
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
			if (stored === "light" || stored === "dark") return;
			window.__dbmModeOverride = event.matches ? "light" : "dark";
			applyBoot();
		});
		// Reading-progress fallback for browsers without scroll-driven
		// animations, mirroring ScrollProgress's JS path.
		var bar = document.querySelector(".scroll-progress");
		var supported =
			typeof CSS !== "undefined" &&
			CSS.supports("animation-timeline: scroll()") &&
			CSS.supports("animation-range: 0 100%");
		if (bar && !supported) {
			var ticking = false;
			var updateBar = function () {
				ticking = false;
				var range = root.scrollHeight - root.clientHeight;
				var progress =
					range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
				bar.style.setProperty("--progress", String(progress));
				bar.style.transform = "scaleX(" + progress + ")";
			};
			var onScroll = function () {
				if (!ticking) {
					ticking = true;
					requestAnimationFrame(updateBar);
				}
			};
			window.addEventListener("scroll", onScroll, { passive: true });
			window.addEventListener("resize", updateBar);
			updateBar();
		}
		// Deferred telemetry, mirroring DeferredTelemetry's 1500ms delay. The
		// packages guard against duplicate injection themselves.
		setTimeout(function () {
			["/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"].forEach(
				function (src) {
					if (document.querySelector('script[src*="' + src + '"]')) return;
					var s = document.createElement("script");
					s.src = src;
					s.defer = true;
					document.head.appendChild(s);
				},
			);
		}, 1500);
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
		var attempt = 0;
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
			var mine = ++attempt;
			if (timer) clearTimeout(timer);
			var settle = function (state) {
				if (mine !== attempt) return;
				setState(state);
				timer = setTimeout(function () {
					if (mine === attempt) setState("idle");
				}, 1600);
			};
			Promise.resolve()
				.then(function () {
					return navigator.clipboard.writeText(${JSON.stringify(CONTACT.email)});
				})
				.then(
					function () {
						settle("copied");
					},
					function () {
						settle("failed");
					},
				);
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
		if (
			html
				.slice(start, openEnd + 1)
				.toLowerCase()
				.includes('type="application/ld+json"')
		) {
			stripped += element;
		}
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
	const bootKeeper = keepers.find((k) => k.includes("__dbmBoot")) ?? "";
	const schemeMatch = bootKeeper.match(/var schemeUrls = (\{[^}]*\});/);
	const schemeUrls: Record<string, string> = schemeMatch
		? (JSON.parse(schemeMatch[1]) as Record<string, string>)
		: {};
	const extras =
		page === "contact/index.html"
			? toggleScriptFor(schemeUrls) + copyScript
			: toggleScriptFor(schemeUrls);
	html = html.replace("</body>", () => `${extras}</body>`);
	writeFileSync(path, html);
	console.log(`strip-static-js: ${page} ${before} -> ${html.length} bytes`);
}
