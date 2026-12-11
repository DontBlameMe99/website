import type { ThemeState } from "~/lib/custom_theme_state";
import {
	LAZY_STYLES,
	SCHEME_CSS_URLS,
	STYLES_BEFORE_SHARED,
	STYLE_CSS_URLS,
	type SchemeChoice,
	type StyleChoice,
	schemeForMode,
} from "~/lib/themes";

/**
 * Runtime side of the per-style and per-scheme sheets vite.config.ts emits.
 * The boot script in themes.ts inserts the saved visitor's links before first
 * paint, and this module mirrors that slot logic for later switches: styles
 * before shared_controls.css in app.css insert before the core sheet, styles
 * after it append to the head, and scheme sheets insert before the first
 * stylesheet so style tokens keep winning their ties. Loading is deduped per
 * sheet for the page's life.
 */
const loaded = new Set<string>();
const pending = new Map<string, Promise<boolean>>();

const styleHref = (style: StyleChoice): string | undefined =>
	style === "custom" ? undefined : STYLE_CSS_URLS[style];
const schemeHref = (scheme: SchemeChoice): string | undefined =>
	scheme === "custom" ? undefined : SCHEME_CSS_URLS[scheme];

const coreSheet = () =>
	document.querySelector<HTMLLinkElement>(
		'link[rel="stylesheet"]:not([data-style-css]):not([data-scheme-css])',
	);

const makeLink = (href: string): HTMLLinkElement => {
	const link = document.createElement("link");
	link.rel = "stylesheet";
	link.href = href;
	return link;
};

const insertStyleLink = (style: StyleChoice, href: string): HTMLLinkElement => {
	const link = makeLink(href);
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

const insertSchemeLink = (
	scheme: SchemeChoice,
	href: string,
): HTMLLinkElement => {
	const link = makeLink(href);
	link.dataset.schemeCss = scheme;
	const first = document.querySelector<HTMLLinkElement>(
		'link[rel="stylesheet"]',
	);
	if (first?.parentNode) first.parentNode.insertBefore(link, first);
	else document.head.appendChild(link);
	return link;
};

const ensureSheet = (
	key: string,
	href: string | undefined,
	selector: string,
	insert: () => HTMLLinkElement,
): Promise<boolean> => {
	if (!href || loaded.has(key)) return Promise.resolve(true);
	const running = pending.get(key);
	if (running) return running;
	const existing = document.querySelector<HTMLLinkElement>(selector);
	let link = existing ?? insert();
	// A boot-inserted link that already failed (a cached page naming a sheet
	// this deploy dropped) has no sheet and will never fire load or error
	// again, so listeners attached now would wait forever. Replace a reused
	// sheetless link with a fresh one the listeners below can settle on. A
	// link inserted by this call is exempt: it is still loading, not failed.
	if (existing && !link.sheet) {
		link.remove();
		link = insert();
	}
	const done = new Promise<boolean>((resolve) => {
		const finish = (ok: boolean) => {
			pending.delete(key);
			if (ok) loaded.add(key);
			else link.remove();
			resolve(ok);
		};
		if (link.sheet) {
			finish(true);
			return;
		}
		link.addEventListener("load", () => finish(true), { once: true });
		link.addEventListener("error", () => finish(false), { once: true });
	});
	pending.set(key, done);
	return done;
};

/** True when the style needs no fetch: core, custom, or already loaded. */
export function styleCssReady(style: StyleChoice): boolean {
	return !styleHref(style) || loaded.has(`style:${style}`);
}

/** True when the scheme needs no fetch: core, custom, or already loaded. */
export function schemeCssReady(scheme: SchemeChoice): boolean {
	return !schemeHref(scheme) || loaded.has(`scheme:${scheme}`);
}

/** Resolves once the style's sheet is in, or when there is nothing to load. */
export function ensureStyleCss(style: StyleChoice): Promise<boolean> {
	return ensureSheet(
		`style:${style}`,
		styleHref(style),
		`link[data-style-css="${style}"]`,
		() => insertStyleLink(style, styleHref(style) as string),
	);
}

/** Resolves once the scheme's sheet is in, or when there is nothing to load. */
export function ensureSchemeCss(scheme: SchemeChoice): Promise<boolean> {
	return ensureSheet(
		`scheme:${scheme}`,
		schemeHref(scheme),
		`link[data-scheme-css="${scheme}"]`,
		() => insertSchemeLink(scheme, schemeHref(scheme) as string),
	);
}

const schemeOf = (state: ThemeState): SchemeChoice =>
	schemeForMode(
		state.prefs.mode,
		state.prefs.darkScheme,
		state.prefs.lightScheme,
	);

/** True when both sheets the state paints with are already in. */
export function themeCssReady(state: ThemeState): boolean {
	return styleCssReady(state.prefs.style) && schemeCssReady(schemeOf(state));
}

/** Resolves once the style and scheme sheets for the state are in. */
export function ensureThemeCss(state: ThemeState): Promise<boolean> {
	return Promise.all([
		ensureStyleCss(state.prefs.style),
		ensureSchemeCss(schemeOf(state)),
	]).then((results) => results.every(Boolean));
}

/** Every lazy style sheet, for the theme page previews. Insertion keeps order. */
export function ensureAllStyleCss(): Promise<boolean> {
	return Promise.all(LAZY_STYLES.map((style) => ensureStyleCss(style))).then(
		(results) => results.every(Boolean),
	);
}

/** Every lazy scheme sheet, for the theme page palette previews. */
export function ensureAllSchemeCss(): Promise<boolean> {
	return Promise.all(
		(Object.keys(SCHEME_CSS_URLS) as SchemeChoice[]).map((scheme) =>
			ensureSchemeCss(scheme),
		),
	).then((results) => results.every(Boolean));
}
