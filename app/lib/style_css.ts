import {
	LAZY_STYLES,
	STYLES_BEFORE_SHARED,
	STYLE_CSS_URLS,
	type StyleChoice,
} from "~/lib/themes";

/**
 * Runtime side of the per-style sheets vite.config.ts emits. The boot script in
 * themes.ts inserts the saved style's link before first paint, and this module
 * mirrors that slot logic for later switches: styles that sit before
 * shared_controls.css in app.css insert before the core sheet, the rest append
 * to the head. Loading is deduped per style for the page's life.
 */

const loaded = new Set<StyleChoice>();
const pending = new Map<StyleChoice, Promise<void>>();

const hrefFor = (style: StyleChoice): string | undefined =>
	style === "custom" ? undefined : STYLE_CSS_URLS[style];

const coreSheet = () =>
	document.querySelector<HTMLLinkElement>(
		'link[rel="stylesheet"]:not([data-style-css])',
	);

const insertLink = (style: StyleChoice, href: string): HTMLLinkElement => {
	const link = document.createElement("link");
	link.rel = "stylesheet";
	link.href = href;
	link.dataset.styleCss = style;
	const core = coreSheet();
	if (
		style !== "custom" &&
		STYLES_BEFORE_SHARED.includes(style) &&
		core?.parentNode
	) {
		core.parentNode.insertBefore(link, core);
	} else {
		document.head.appendChild(link);
	}
	return link;
};

/** True when the style needs no fetch: core, custom, or already loaded. */
export function styleCssReady(style: StyleChoice): boolean {
	return !hrefFor(style) || loaded.has(style);
}

/** Resolves once the style's sheet is in, or when there is nothing to load. */
export function ensureStyleCss(style: StyleChoice): Promise<void> {
	const href = hrefFor(style);
	if (!href || loaded.has(style)) return Promise.resolve();
	const running = pending.get(style);
	if (running) return running;
	const existing = document.querySelector<HTMLLinkElement>(
		`link[data-style-css="${style}"]`,
	);
	let link = existing ?? insertLink(style, href);
	// A boot-inserted link that already failed (a cached page naming a sheet
	// this deploy dropped) has no sheet and will never fire load or error
	// again, so listeners attached now would wait forever. Replace a reused
	// sheetless link with a fresh one the listeners below can settle on. A
	// link inserted by this call is exempt: it is still loading, not failed.
	if (existing && !link.sheet) {
		link.remove();
		link = insertLink(style, href);
	}
	const done = new Promise<void>((resolve) => {
		const finish = (ok: boolean) => {
			pending.delete(style);
			if (ok) loaded.add(style);
			else link.remove();
			resolve();
		};
		if (link.sheet) {
			finish(true);
			return;
		}
		link.addEventListener("load", () => finish(true), { once: true });
		link.addEventListener("error", () => finish(false), { once: true });
	});
	pending.set(style, done);
	return done;
}

/** Every lazy sheet, for the theme page previews. Insertion keeps app.css order. */
export function ensureAllStyleCss(): Promise<void> {
	return Promise.all(LAZY_STYLES.map((style) => ensureStyleCss(style))).then(
		() => undefined,
	);
}
