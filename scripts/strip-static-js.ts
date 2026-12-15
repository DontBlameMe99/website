/**
 * Post-build pass for the pages that need no client framework on first load:
 * home, contact, disclosure, the blog index, and the 404 page are
 * fully prerendered HTML whose interactive controls are the header theme
 * toggle, the email copy button on contact, and the post filter on the blog
 * index. Serving them the React entry means
 * downloading ~138kB gzipped of framework code to hydrate a static page. This
 * script removes the modulepreload links and every script except ld+json
 * blocks from those HTML files, reinserts the generated font preload
 * and boot scripts exactly as Vite emitted them (their stylesheet URL maps
 * only exist after Vite's define replacement, so regenerating them here
 * would lose the maps), and appends small vanilla scripts for the toggle
 * on contact the copy control, and on the blog index the filter.
 *
 * Projects is deliberately not stripped: its expanding rows need React
 * state on a direct load, so the page hydrates like a normal page.
 * Blog posts get the same treatment with one difference: their text is
 * static, but their figures are interactive, so the post pages keep every
 * script in its original position and defer only the module entry script.
 * The modulepreload links and the entry script element stay in the file in
 * inert form (a rel the browser ignores, a script type it will not run),
 * because React expects that Scripts output to be in the DOM when it
 * hydrates. A small loader restores the links and replays the entry module
 * on the first of: an interactive host approaching the viewport, browser
 * idle after load, or the first pointer or keyboard interaction. Vanilla
 * handlers cover the theme toggle and the code copy buttons until hydration
 * attaches the React ones.
 *
 * Client-side navigation from a React page to one of these routes still
 * loads the route module through React Router as before. The dev server is
 * untouched and serves the hydrated versions.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { postSlugs } from "../app/content/posts";
import { CONTACT } from "../app/lib/site";
import { SCHEMES, STORAGE_KEYS } from "../app/lib/themes";

const PAGES = [
	"index.html",
	"contact/index.html",
	"disclosure/index.html",
	"blog/index.html",
	"404/index.html",
];

const POST_PAGES = postSlugs.map((slug) => `blog/${slug}/index.html`);
const ALL_PAGES = [
	...PAGES.map((page) => ({ page, post: false })),
	...POST_PAGES.map((page) => ({ page, post: true })),
];

const toggleScriptFor = (schemeUrls: Record<string, string>) => `
<script>
	(function () {
		var btn = document.querySelector('button[aria-label^="Switch to"]');
		if (!btn || !window.__dbmBoot) return;
		var hydrated = function () {
			var main = document.querySelector("#main-content");
			return !!main && Object.keys(main).some(function (k) { return k.indexOf("__reactFiber$") === 0; });
		};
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
			if (!nav || hydrated()) return;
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
			if (hydrated()) return;
			// Wait for the target scheme sheet before flipping anything: a
			// failed request leaves mode, label, and storage unchanged.
			whenSchemeReady(targetSchemeFor(next), function (ok) {
				if (!ok) return;
				if (hydrated()) return;
				window.__dbmModeOverride = next;
				try { localStorage.setItem(${JSON.stringify(STORAGE_KEYS.mode)}, next); } catch (e) {}
				applyBoot();
			});
		});
		window.addEventListener("storage", function (event) {
			if (event.key !== null && themeKeys.indexOf(event.key) === -1) return;
			if (hydrated()) return;
			window.__dbmModeOverride = null;
			applyBoot();
		});
		var preference = window.matchMedia("(prefers-color-scheme: light)");
		preference.addEventListener("change", function (event) {
			if (hydrated()) return;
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
				if (hydrated()) return;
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

// Mirrors use_blog_filters.ts on the blog index: URL params are the state,
// the query matches titles plus tag substrings, the tag matches exactly, and
// the sort toggle flips the date order. Typing replaces the URL entry while
// every other action pushes one, same as the React version.
const blogFilterScript = `
<script>
	(function () {
		var search = document.querySelector("search");
		if (!search) return;
		var input = search.querySelector('input[type="search"]');
		var clearBtn = search.querySelector('button[aria-label="Clear filter"]');
		var sortBtn = search.querySelector(
			'button[aria-label="Newest first"], button[aria-label="Oldest first"]',
		);
		var status = search.querySelector('[role="status"]');
		var countEl = search.querySelector(".count-in");
		var chips = Array.prototype.slice.call(
			search.querySelectorAll("button[data-filter]"),
		);
		var row = chips.length ? chips[0].parentElement : null;
		var empty = document.querySelector("[data-blog-empty]");
		var resetBtn = empty ? empty.querySelector("[data-blog-reset]") : null;
		if (!input || !empty || !row) return;
		var cards = Array.prototype.slice.call(
			document.querySelectorAll("li[data-order]"),
		);
		var results = cards.length ? cards[0].closest("ul") : null;
		if (!results) return;
		var total = cards.length;
		var settleTimer = null;
		var readState = function () {
			var params = new URLSearchParams(location.search);
			return {
				q: params.get("q") || "",
				tag: params.get("tag"),
				oldest: params.get("sort") === "old",
			};
		};
		var writeParams = function (changes, replace) {
			var params = new URLSearchParams(location.search);
			Object.keys(changes).forEach(function (key) {
				var value = changes[key];
				if (value) params.set(key, value);
				else params.delete(key);
			});
			var query = params.toString();
			var url = location.pathname + (query ? "?" + query : "");
			if (replace) history.replaceState(null, "", url);
			else history.pushState(null, "", url);
		};
		var syncDecorations = function () {
			var style = document.documentElement.dataset.style;
			var selected = null;
			chips.forEach(function (chip) {
				if (chip.getAttribute("aria-pressed") === "true") selected = chip;
			});
			var pill = row.querySelector(".filter-pill");
			if (style === "material") {
				if (!pill) {
					pill = document.createElement("span");
					pill.className = "filter-pill";
					pill.setAttribute("aria-hidden", "true");
					row.insertBefore(pill, row.firstChild);
				}
				if (selected) {
					var rowBox = row.getBoundingClientRect();
					var chipBox = selected.getBoundingClientRect();
					pill.style.transform =
						"translate(" +
						(chipBox.left - rowBox.left) +
						"px, " +
						(chipBox.top - rowBox.top) +
						"px)";
					pill.style.width = chipBox.width + "px";
					pill.style.height = chipBox.height + "px";
					pill.style.opacity = "1";
				} else {
					pill.style.opacity = "0";
				}
			} else if (pill) {
				pill.remove();
			}
			var marker = row.querySelector(".glass-marker");
			var clearMarker = function () {
				[
					"--marker-left",
					"--marker-top",
					"--marker-width",
					"--marker-height",
					"--marker-opacity",
				].forEach(function (name) {
					row.style.removeProperty(name);
				});
			};
			if (style === "glassmorphism") {
				row.classList.add("glass-marker-scope");
				if (!marker) {
					marker = document.createElement("span");
					marker.className = "glass-marker";
					marker.setAttribute("aria-hidden", "true");
					row.insertBefore(marker, row.firstChild);
				}
				if (selected) {
					var scopeBox = row.getBoundingClientRect();
					var activeBox = selected.getBoundingClientRect();
					row.style.setProperty(
						"--marker-left",
						activeBox.left - scopeBox.left + "px",
					);
					row.style.setProperty(
						"--marker-top",
						activeBox.top - scopeBox.top + "px",
					);
					row.style.setProperty("--marker-width", activeBox.width + "px");
					row.style.setProperty("--marker-height", activeBox.height + "px");
					row.style.setProperty("--marker-opacity", "1");
				} else {
					clearMarker();
				}
			} else {
				row.classList.remove("glass-marker-scope");
				if (marker) marker.remove();
				clearMarker();
			}
		};
		var apply = function () {
			var state = readState();
			var needle = state.q.trim().toLowerCase();
			var sorted = cards.slice().sort(function (a, b) {
				return Number(b.dataset.order) - Number(a.dataset.order);
			});
			if (state.oldest) sorted.reverse();
			var orderChanged = sorted.some(function (card, index) {
				return results.children[index] !== card;
			});
			if (orderChanged) {
				sorted.forEach(function (card) {
					results.appendChild(card);
				});
			}
			var shown = 0;
			cards.forEach(function (card) {
				var tags = (card.dataset.tags || "").split(" ").filter(Boolean);
				var matchesTag = !state.tag || tags.indexOf(state.tag) > -1;
				var matchesQuery =
					!needle ||
					(card.dataset.title || "").toLowerCase().indexOf(needle) > -1 ||
					tags.some(function (value) {
						return value.indexOf(needle) > -1;
					});
				var show = matchesTag && matchesQuery;
				card.style.display = show ? "" : "none";
				card.hidden = !show;
				if (show) shown++;
			});
			var isEmpty = shown === 0;
			results.style.display = isEmpty ? "none" : "";
			results.hidden = isEmpty;
			empty.style.display = isEmpty ? "" : "none";
			empty.hidden = !isEmpty;
			if (input.value !== state.q) input.value = state.q;
			if (clearBtn) {
				clearBtn.disabled = !state.q;
				clearBtn.tabIndex = state.q ? 0 : -1;
				clearBtn.classList.toggle("pointer-events-none", !state.q);
				clearBtn.classList.toggle("opacity-0", !state.q);
			}
			if (countEl && countEl.textContent !== String(shown)) {
				countEl.textContent = String(shown);
				countEl.classList.remove("count-in");
				void countEl.offsetWidth;
				countEl.classList.add("count-in");
			}
			if (status) {
				var message = "Showing " + shown + " of " + total + " posts";
				if (settleTimer) clearTimeout(settleTimer);
				settleTimer = setTimeout(function () {
					if (status.textContent !== message) status.textContent = message;
				}, 500);
			}
			chips.forEach(function (chip) {
				var label = chip.getAttribute("data-filter");
				var selected =
					label === "All" ? state.tag === null : state.tag === label;
				chip.setAttribute("aria-pressed", String(selected));
				chip.classList.toggle("nb-accent", selected);
				chip.classList.toggle("text-subtext0", !selected);
				chip.classList.toggle("hover:bg-surface0", !selected);
				chip.classList.toggle("hover:text-text", !selected);
			});
			if (sortBtn) {
				sortBtn.setAttribute(
					"aria-label",
					state.oldest ? "Oldest first" : "Newest first",
				);
				var icon = sortBtn.querySelector("svg");
				if (icon) icon.classList.toggle("rotate-180", state.oldest);
				for (var i = 0; i < sortBtn.childNodes.length; i++) {
					if (sortBtn.childNodes[i].nodeType === 3) {
						sortBtn.childNodes[i].textContent = state.oldest
							? "Oldest"
							: "Newest";
					}
				}
			}
			syncDecorations();
		};
		input.addEventListener("input", function () {
			writeParams({ q: input.value }, true);
			apply();
		});
		if (clearBtn) {
			clearBtn.addEventListener("click", function () {
				writeParams({ q: null });
				apply();
			});
		}
		if (sortBtn) {
			sortBtn.addEventListener("click", function () {
				var current = new URLSearchParams(location.search);
				writeParams({ sort: current.get("sort") === "old" ? null : "old" });
				apply();
			});
		}
		chips.forEach(function (chip) {
			chip.addEventListener("click", function () {
				var label = chip.getAttribute("data-filter");
				if (label === "All") {
					writeParams({ tag: null });
				} else {
					var current = new URLSearchParams(location.search);
					writeParams({ tag: current.get("tag") === label ? null : label });
				}
				apply();
			});
		});
		if (resetBtn) {
			resetBtn.addEventListener("click", function () {
				history.pushState(null, "", location.pathname);
				apply();
			});
		}
		window.addEventListener("popstate", apply);
		if (typeof ResizeObserver !== "undefined") {
			var decorationObserver = new ResizeObserver(syncDecorations);
			decorationObserver.observe(row);
			chips.forEach(function (chip) {
				decorationObserver.observe(chip);
			});
		}
		var observer = new MutationObserver(function () {
			syncDecorations();
		});
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["data-style"],
		});
		apply();
	})();
</script>`;

// Deferred hydration for post pages. Replays the page's own module entry
// script (route registration plus the entry import) on first engagement.
// The vanilla copy handler mirrors CopyControl in the code block (1500ms
// reset, same messages) and defers the replay until its Copied state resets,
// so React hydrates against the server DOM. It stays inert after hydration
// by checking for React's fiber key instead of trusting a flag.
const lazyHydrationScriptFor = (moduleCode: string) => `
<script>
	(function () {
		if (document.currentScript) document.currentScript.remove();
		var CODE = ${JSON.stringify(moduleCode).replace(/<\/script/gi, "<\\/script")};
		var started = false;
		var wantStart = false;
		var copyPending = 0;
		var observer = null;
		var idleHandle = 0;
		var idleIsRic = false;
		var pollId = 0;
		var lastAnnouncement = "";
		var themeBtn = document.querySelector('button[aria-label^="Switch to"]');
		var themeLabel = themeBtn ? themeBtn.getAttribute("aria-label") : null;
		var themeTitle = themeBtn ? themeBtn.getAttribute("title") : null;
		var metas = document.querySelectorAll('meta[name="theme-color"]');
		var metaContents = [];
		metas.forEach(function (m) { metaContents.push(m.content); });
		var bar = document.querySelector(".scroll-progress");
		var barStyle = bar ? bar.getAttribute("style") : null;
		var nav = document.querySelector('nav[aria-label="Primary"]');
		var hydrated = function (el) {
			var main = document.querySelector("#main-content");
			if (main && Object.keys(main).some(function (k) { return k.indexOf("__reactFiber$") === 0; })) return true;
			return !!(el && Object.keys(el).some(function (k) { return k.indexOf("__reactFiber$") === 0; }));
		};
		var restoreChrome = function () {
			if (themeBtn) {
				if (themeLabel !== null) themeBtn.setAttribute("aria-label", themeLabel);
				if (themeTitle !== null) themeBtn.setAttribute("title", themeTitle);
			}
			metas.forEach(function (m, i) { m.content = metaContents[i]; });
			if (bar) {
				if (barStyle === null) bar.removeAttribute("style");
				else bar.setAttribute("style", barStyle);
			}
			if (nav) nav.querySelectorAll(".nav-pill,.glass-marker").forEach(function (el) { el.remove(); });
		};
		var detachTriggers = function () {
			if (observer) observer.disconnect();
			if (idleIsRic && typeof cancelIdleCallback !== "undefined") cancelIdleCallback(idleHandle);
			else if (idleHandle) clearTimeout(idleHandle);
			window.removeEventListener("load", scheduleIdle);
			["pointerdown", "keydown", "touchstart", "wheel"].forEach(function (type) {
				window.removeEventListener(type, onInteract);
			});
		};
		var begin = function () {
			if (!wantStart || started || copyPending > 0) return;
			started = true;
			detachTriggers();
			restoreChrome();
			document.querySelectorAll('link[rel="lazy-modulepreload"]').forEach(function (el) { el.rel = "modulepreload"; });
			var s = document.createElement("script");
			s.type = "module";
			s.textContent = CODE;
			document.body.appendChild(s);
			pollId = setInterval(function () {
				if (hydrated(null)) {
					clearInterval(pollId);
					document.removeEventListener("click", onCopy, true);
				}
			}, 100);
			setTimeout(function () { clearInterval(pollId); }, 30000);
		};
		var requestStart = function () { wantStart = true; begin(); };
		var scheduleIdle = function () {
			if (started || idleHandle) return;
			if (typeof requestIdleCallback !== "undefined") {
				idleIsRic = true;
				idleHandle = requestIdleCallback(function () { requestStart(); }, { timeout: 3000 });
			} else {
				idleHandle = setTimeout(function () { requestStart(); }, 3000);
			}
		};
		var onInteract = function (event) {
			var t = event.target;
			if (t && t.closest && (t.closest(".code-block__copy") || t.closest('button[aria-label^="Switch to"]'))) return;
			requestStart();
		};
		var copyStates = new Map();
		var onCopy = function (event) {
			if (hydrated(null)) return;
			var t = event.target;
			var btn = t && t.closest ? t.closest(".code-block__copy") : null;
			if (!btn) return;
			var block = btn.closest(".code-block");
			var codeEl = block ? block.querySelector("pre code") : null;
			var text = codeEl ? codeEl.textContent : "";
			var st = copyStates.get(btn);
			if (!st) {
				var labelNode = null;
				for (var i = 0; i < btn.childNodes.length; i++) {
					if (btn.childNodes[i].nodeType === 3) labelNode = btn.childNodes[i];
				}
				st = {
					attempt: 0,
					timer: null,
					pending: false,
					labelNode: labelNode,
					status: btn.nextElementSibling,
					icon: btn.querySelector(".copy-state"),
					aria0: btn.getAttribute("aria-label") || "",
				};
				copyStates.set(btn, st);
			}
			var mine = ++st.attempt;
			if (st.timer) clearTimeout(st.timer);
			if (!st.pending) { st.pending = true; copyPending++; }
			wantStart = true;
			var paint = function (state) {
				var label = state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy";
				if (st.labelNode) st.labelNode.textContent = label;
				var suffix = st.aria0.replace(/^(Copy failed|Copied|Copy) /, "");
				btn.setAttribute("aria-label", suffix ? label + " " + suffix : label);
				if (state === "copied") btn.setAttribute("data-copied", "");
				else btn.removeAttribute("data-copied");
				if (st.icon) st.icon.setAttribute("data-copied", state === "copied" ? "true" : "false");
				if (st.status) {
					var message =
						state === "copied"
							? "Code copied to the clipboard"
							: state === "failed"
								? "Could not copy. Select the code instead."
								: "";
					if (!message) {
						st.status.textContent = "";
					} else {
						var announce = message === lastAnnouncement ? message + "\\u00a0" : message;
						lastAnnouncement = message;
						requestAnimationFrame(function () { st.status.textContent = announce; });
					}
				}
			};
			var settle = function (state) {
				if (mine !== st.attempt) return;
				if (hydrated(btn) || started) {
					st.pending = false;
					copyPending--;
					begin();
					return;
				}
				paint(state);
				st.timer = setTimeout(function () {
					if (mine !== st.attempt) return;
					if (!hydrated(btn)) paint("idle");
					st.pending = false;
					copyPending--;
					begin();
				}, 1500);
			};
			Promise.resolve()
				.then(function () { return navigator.clipboard.writeText(text); })
				.then(
					function () { settle("copied"); },
					function () { settle("failed"); },
				);
		};
		if (typeof IntersectionObserver !== "undefined") {
			var hosts = document.querySelectorAll('article figure, article input[type="range"], article button');
			if (hosts.length) {
				observer = new IntersectionObserver(
					function (entries) {
						if (entries.some(function (e) { return e.isIntersecting; })) requestStart();
					},
					{ rootMargin: "400px" },
				);
				hosts.forEach(function (h) { observer.observe(h); });
			}
		}
		["pointerdown", "keydown", "touchstart", "wheel"].forEach(function (type) {
			window.addEventListener(type, onInteract, { passive: true });
		});
		document.addEventListener("click", onCopy, true);
		if (document.readyState === "complete") scheduleIdle();
		else window.addEventListener("load", scheduleIdle);
	})();
</script>`;
for (const { page, post } of ALL_PAGES) {
	const path = resolve(process.cwd(), "build/client", page);
	let html = readFileSync(path, "utf8");
	const before = html.length;
	html = post
		? html.replace(/\brel="modulepreload"/gi, 'rel="lazy-modulepreload"')
		: html.replace(/<link\b[^>]*\brel="modulepreload"[^>]*\/?>/gi, "");
	// Remove every script element by scanning tag boundaries on a lowercased
	// copy, keeping the generated font preload and boot scripts verbatim.
	// Post pages keep every script in place except the module entry, which
	// the deferred loader replays (kept inert in the file, see header).
	const keeperMark = JSON.stringify(STORAGE_KEYS.style);
	const lower = html.toLowerCase();
	const keepers: string[] = [];
	let moduleCode = "";
	let moduleCount = 0;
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
		const openingTag = html.slice(start, openEnd + 1);
		const isLdJson = openingTag
			.toLowerCase()
			.includes('type="application/ld+json"');
		if (/type\s*=\s*"module"/i.test(openingTag)) {
			moduleCount++;
			moduleCode = html.slice(openEnd + 1, closeStart);
			stripped += html.slice(cursor, start);
			if (post)
				stripped += element.replace(
					/type\s*=\s*"module"/i,
					'type="text/plain"',
				);
		} else if (element.includes(keeperMark)) {
			keepers.push(element);
			stripped += post
				? html.slice(cursor, closeEnd + 1)
				: html.slice(cursor, start);
		} else if (post) {
			stripped += html.slice(cursor, closeEnd + 1);
		} else {
			stripped += html.slice(cursor, start);
			if (isLdJson) stripped += element;
		}
		cursor = closeEnd + 1;
	}
	if (keepers.length !== 2) {
		throw new Error(
			`strip-static-js: expected font and boot scripts in ${page}, found ${keepers.length}`,
		);
	}
	// Static pages get the keepers back after the core stylesheet. Post pages
	// keep every script in its original position so the head order React
	// hydrates against is unchanged.
	if (!post) {
		html = stripped.replace(
			/(<link\b[^>]*rel="stylesheet"[^>]*\/?>)/i,
			(match) => `${match}${keepers.join("")}`,
		);
	} else {
		html = stripped;
	}
	if (!html.includes("</body>")) {
		throw new Error(`strip-static-js: no </body> in ${page}`);
	}
	const bootKeeper = keepers.find((k) => k.includes("__dbmBoot")) ?? "";
	const schemeMatch = bootKeeper.match(/var schemeUrls = (\{[^}]*\});/);
	const schemeUrls: Record<string, string> = schemeMatch
		? (JSON.parse(schemeMatch[1]) as Record<string, string>)
		: {};
	let extras: string;
	if (post) {
		if (moduleCount !== 1) {
			throw new Error(
				`strip-static-js: expected one module entry script in ${page}, found ${moduleCount}`,
			);
		}
		const entryMatch = moduleCode.match(
			/import\("(\/assets\/entry\.client-[^"]+\.js)"\)/,
		);
		if (!entryMatch) {
			throw new Error(
				`strip-static-js: no entry import in module script of ${page}`,
			);
		}
		// The loader runs before the toggle script so it captures the server
		// label, theme metas, and progress bar before the toggle rewrites them.
		extras = lazyHydrationScriptFor(moduleCode) + toggleScriptFor(schemeUrls);
	} else if (page === "contact/index.html") {
		extras = toggleScriptFor(schemeUrls) + copyScript;
	} else if (page === "blog/index.html") {
		extras = toggleScriptFor(schemeUrls) + blogFilterScript;
	} else {
		extras = toggleScriptFor(schemeUrls);
	}
	html = html.replace("</body>", () => `${extras}</body>`);
	writeFileSync(path, html);
	console.log(`strip-static-js: ${page} ${before} -> ${html.length} bytes`);
}
