/**
 * Types, storage guards, and the plain-JS boot script. Labels and token names
 * are small enough for every route; the CSS token blocks live elsewhere.
 */
import {
	ACCENT_HUES,
	PALETTE_TOKENS,
	SCHEME_META,
	STYLE_META,
	STYLE_TOKENS,
} from "./theme_meta";

export { ACCENT_HUES, PALETTE_TOKENS, STYLE_TOKENS };

export type AccentHue = (typeof ACCENT_HUES)[number];
export type Accent =
	| { kind: "hue"; hue: AccentHue }
	| { kind: "custom"; hex: string };

export type Mode = "dark" | "light";
export type StyleId =
	| "neobrutalist"
	| "flat"
	| "paper"
	| "glassmorphism"
	| "xp"
	| "msdos"
	| "minecraft"
	| "material"
	| "futuristic"
	| "skeuomorphic";
export type SchemeId =
	| "frappe"
	| "macchiato"
	| "mocha"
	| "dracula"
	| "nord"
	| "mono"
	| "gruvbox-dark"
	| "solarized-dark"
	| "everforest-dark"
	| "tokyo-night"
	| "latte"
	| "alucard"
	| "nord-light"
	| "mono-light"
	| "gruvbox-light"
	| "solarized-light"
	| "everforest-light";

/** A choice points at a built-in entry or at the visitor's own tokens. */
export type SchemeChoice = SchemeId | "custom";
export type StyleChoice = StyleId | "custom";

export type PaletteToken = (typeof PALETTE_TOKENS)[number];
export type StyleToken = (typeof STYLE_TOKENS)[number];

/**
 * An expanded page image is long: a style copied from the built CSS can carry a
 * gradient over a formatter's line budget. The boot script and the validator
 * must agree on the cap, or the first paint drops a value hydration keeps.
 */
export const STYLE_VALUE_MAX = 2000;

export type Style = {
	id: StyleId;
	label: string;
	blurb: string;
};

export type ColorScheme = {
	id: SchemeId;
	label: string;
	mode: Mode;
	blurb: string;
};

export const SCHEMES: readonly ColorScheme[] = SCHEME_META;
export const STYLES: readonly Style[] = STYLE_META;

export const DARK_SCHEMES: readonly ColorScheme[] = SCHEMES.filter(
	(scheme) => scheme.mode === "dark",
);

export const LIGHT_SCHEMES: readonly ColorScheme[] = SCHEMES.filter(
	(scheme) => scheme.mode === "light",
);

export type ThemePrefs = {
	mode: Mode;
	style: StyleChoice;
	darkScheme: SchemeChoice;
	lightScheme: SchemeChoice;
	accent: Accent;
};

export const STORAGE_KEYS = {
	mode: "dbm-theme",
	style: "dbm-style",
	darkScheme: "dbm-dark-scheme",
	lightScheme: "dbm-light-scheme",
	accent: "dbm-accent",
	custom: "dbm-custom",
} as const;

export const DEFAULT_PREFS = {
	mode: "dark",
	style: "neobrutalist",
	darkScheme: "mocha",
	lightScheme: "latte",
	accent: { kind: "hue", hue: "mauve" },
} as const satisfies ThemePrefs;

/**
 * Per-style stylesheet URLs for the 8 non-default styles, injected by the build
 * (vite.config.ts). Empty outside a Vite build, where the core sheet is all
 * there is. The default style, neobrutalist, ships in the core sheet.
 */
export const STYLE_CSS_URLS: Partial<Record<StyleId, string>> =
	import.meta.env?.DB_STYLE_CSS_URLS ?? {};

/** Per-scheme stylesheet URLs for the 15 non-mocha schemes. Mocha stays core. */
export const SCHEME_CSS_URLS: Partial<Record<SchemeId, string>> =
	import.meta.env?.DB_SCHEME_CSS_URLS ?? {};

/**
 * Cascade slots from app.css: these five sheets sit before shared_controls.css
 * and lose ties to it, so their links go before the core sheet. The other four
 * sit after it and win ties, so their links append to the head instead.
 */
export const STYLES_BEFORE_SHARED: StyleId[] = [
	"futuristic",
	"flat",
	"glassmorphism",
	"xp",
	"skeuomorphic",
];
export const STYLES_AFTER_SHARED: StyleId[] = [
	"material",
	"msdos",
	"minecraft",
	"paper",
];
export const LAZY_STYLES: StyleId[] = [
	...STYLES_BEFORE_SHARED,
	...STYLES_AFTER_SHARED,
];

const isMode = (value: unknown): value is Mode =>
	value === "dark" || value === "light";

const isStyleId = (value: unknown): value is StyleId =>
	STYLES.some((style) => style.id === value);

const isStyleChoice = (value: unknown): value is StyleChoice =>
	value === "custom" || isStyleId(value);

const HEX = /^#[0-9a-f]{6}$/i;

export const isHex = (value: unknown): value is string =>
	typeof value === "string" && HEX.test(value);

const isAccentHue = (value: unknown): value is AccentHue =>
	ACCENT_HUES.includes(value as AccentHue);

/** Storage holds the hue name or the hex itself, so there is nothing to migrate. */
export const accentToStored = (accent: Accent): string =>
	accent.kind === "hue" ? accent.hue : accent.hex;

export const resolveAccent = (value: unknown): Accent => {
	if (isAccentHue(value)) return { kind: "hue", hue: value };
	if (isHex(value)) return { kind: "custom", hex: value.toLowerCase() };
	return DEFAULT_PREFS.accent;
};

/**
 * Where dark and white ink trade places. The later of the two always carries at
 * least 4.3:1, which is the best a two-ink choice can do at the crossover.
 */
const INK_THRESHOLD = 0.192;

const toLinear = (channel: number) => {
	const c = channel / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** Relative luminance of a hex color, as the contrast ratio reads it. */
export const luminance = (hex: string): number => {
	const value = Number.parseInt(hex.slice(1), 16);
	return (
		0.2126 * toLinear((value >> 16) & 255) +
		0.7152 * toLinear((value >> 8) & 255) +
		0.0722 * toLinear(value & 255)
	);
};

/** Ink for a custom fill: dark or white, whichever the color can carry. */
export const inkOn = (hex: string): string =>
	luminance(hex) > INK_THRESHOLD ? "#11111b" : "#ffffff";

/**
 * The lightningcss dark/light pair for a brightness. The build lowers
 * light-dark() to these two custom properties, and scheme blocks declare
 * them, so only custom scopes write the pair themselves.
 */
export const brightnessVars = (mode: Mode): Record<string, string> => ({
	"--lightningcss-light": mode === "light" ? "initial" : " ",
	"--lightningcss-dark": mode === "dark" ? "initial" : " ",
});

/** A scheme belongs to one brightness, so it can never be picked for the other.
 * A custom palette belongs to a brightness too, but whether one was saved is a
 * separate question: the caller checks that before painting.
 */
export const isSchemeForMode = (
	value: unknown,
	mode: Mode,
): value is SchemeChoice =>
	value === "custom" ||
	SCHEMES.some((scheme) => scheme.id === value && scheme.mode === mode);

export const schemeForMode = (
	mode: Mode,
	darkScheme: SchemeChoice,
	lightScheme: SchemeChoice,
): SchemeChoice => (mode === "dark" ? darkScheme : lightScheme);

const getScheme = (id: SchemeId): ColorScheme =>
	SCHEMES.find((scheme) => scheme.id === id) ?? SCHEMES[0];

/**
 * Saves a scheme for its own brightness without changing the brightness in
 * use. A dark page can keep a light palette on file for later. A custom entry
 * has no brightness of its own, so the caller names the slot for it.
 */
export const withScheme = (
	prefs: ThemePrefs,
	id: SchemeChoice,
	mode: Mode = prefs.mode,
): ThemePrefs => {
	const slot = id === "custom" ? mode : getScheme(id).mode;
	return slot === "dark"
		? { ...prefs, darkScheme: id }
		: { ...prefs, lightScheme: id };
};

export type StoredPrefs = Partial<Record<keyof ThemePrefs, string | null>>;

/** Storage is user-editable, so every value gets checked before it is used. */
export function resolvePrefs(
	stored: StoredPrefs,
	fallbackMode: Mode = DEFAULT_PREFS.mode,
): ThemePrefs {
	const darkScheme = isSchemeForMode(stored.darkScheme, "dark")
		? stored.darkScheme
		: DEFAULT_PREFS.darkScheme;
	const lightScheme = isSchemeForMode(stored.lightScheme, "light")
		? stored.lightScheme
		: DEFAULT_PREFS.lightScheme;

	return {
		mode: isMode(stored.mode) ? stored.mode : fallbackMode,
		style: isStyleChoice(stored.style) ? stored.style : DEFAULT_PREFS.style,
		darkScheme,
		lightScheme,
		accent: resolveAccent(stored.accent),
	};
}

/**
 * Montserrat is the default sans. XP, MS-DOS, Minecraft, and Paper start on another
 * face, so their first visit can skip this transfer. Custom styles keep it:
 * they may override --font-sans back to Montserrat.
 */
export const fontPreloadScript = `
	(function () {
		var style;
		try { style = localStorage.getItem(${JSON.stringify(STORAGE_KEYS.style)}); } catch (e) {}
		if (${JSON.stringify(["xp", "msdos", "minecraft", "paper"])}.indexOf(style) !== -1) return;
		var link = document.createElement('link');
		link.rel = 'preload';
		link.as = 'font';
		link.type = 'font/woff2';
		link.href = ${JSON.stringify("/fonts/montserrat/Montserrat-Variable.woff2")};
		link.crossOrigin = 'anonymous';
		document.head.appendChild(link);
	})();
`;

/**
 * Runs before hydration so the first paint already has the right shape,
 * palette, and accent. Duplicates resolvePrefs and the custom-token validation
 * in plain JS on purpose: it may not import a module, and a flash of the wrong
 * theme is worse than one short copy.
 * Exposed as window.__dbmBoot so the static-page toggle script can re-run it.
 */
export const themeBootScript = `
	(function () {
		var boot = function () {
		var ids = {
			style: ${JSON.stringify(STYLES.map((style) => style.id))},
			dark: ${JSON.stringify(DARK_SCHEMES.map((scheme) => scheme.id))},
			light: ${JSON.stringify(LIGHT_SCHEMES.map((scheme) => scheme.id))},
			accent: ${JSON.stringify(ACCENT_HUES)}
		};
		var keys = ${JSON.stringify(STORAGE_KEYS)};
		var palette = ${JSON.stringify(PALETTE_TOKENS)};
		var styles = ${JSON.stringify(STYLE_TOKENS)};
		var hex = /^#[0-9a-f]{6}$/i;
		var unsafe = /[;{}<>\\\\]/;
		var read = function (key) {
			try { return localStorage.getItem(key); } catch (e) { return null; }
		};
		var valid = function (value, list) { return list.indexOf(value) !== -1; };
		var color = function (value) {
			return typeof value === 'string' && hex.test(value);
		};
		var ink = function (value) {
			var toLinear = function (channel) {
				var c = channel / 255;
				return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
			};
			var n = parseInt(value.slice(1), 16);
			var luminance =
				0.2126 * toLinear((n >> 16) & 255) +
				0.7152 * toLinear((n >> 8) & 255) +
				0.0722 * toLinear(n & 255);
			return luminance > ${INK_THRESHOLD} ? '#11111b' : '#ffffff';
		};
		var paletteOf = function (raw) {
			if (!raw || typeof raw !== 'object') return null;
			var out = {};
			for (var i = 0; i < palette.length; i++) {
				var value = raw[palette[i]];
				if (!color(value)) return null;
				out[palette[i]] = value.toLowerCase();
			}
			return out;
		};
		var styleOf = function (raw) {
			if (!raw || typeof raw !== 'object') return null;
			var out = {};
			for (var token in raw) {
				if (!Object.prototype.hasOwnProperty.call(raw, token)) continue;
				var value = raw[token];
				if (!valid(token, styles) || typeof value !== 'string') continue;
				if (!value || value.length > ${STYLE_VALUE_MAX} || unsafe.test(value)) continue;
				out[token] = value;
			}
			return out;
		};
		var pick = function (stored, list, fallback, own) {
			if (valid(stored, list)) return stored;
			if (stored === 'custom' && own) return 'custom';
			return fallback;
		};

		var root = document.documentElement;
		var mode = window.__dbmModeOverride || read(keys.mode);
		if (mode !== 'light' && mode !== 'dark') {
			mode = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
		}

		var custom = { dark: null, light: null, style: null };
		var saved = read(keys.custom);
		if (saved) {
			try {
				var parsed = JSON.parse(saved);
				custom.dark = paletteOf(parsed.dark);
				custom.light = paletteOf(parsed.light);
				custom.style = styleOf(parsed.style);
			} catch (e) {}
		}

		var style = pick(read(keys.style), ids.style, ${JSON.stringify(DEFAULT_PREFS.style)}, custom.style);
		var dark = pick(read(keys.darkScheme), ids.dark, ${JSON.stringify(DEFAULT_PREFS.darkScheme)}, custom.dark);
		var light = pick(read(keys.lightScheme), ids.light, ${JSON.stringify(DEFAULT_PREFS.lightScheme)}, custom.light);
		var accent = read(keys.accent);
		var scheme = mode === 'dark' ? dark : light;

		root.classList.remove('light', 'dark');
		root.classList.add(mode);
		root.dataset.style = style;
		root.dataset.scheme = scheme;
		/* A custom palette has no scheme block to declare its brightness, and the
		   build lowers light-dark() to this pair. */
		root.style.colorScheme = mode;
		root.style.setProperty('--lightningcss-light', mode === 'light' ? 'initial' : ' ');
		root.style.setProperty('--lightningcss-dark', mode === 'dark' ? 'initial' : ' ');

		var write = function (tokens) {
			if (!tokens) return;
			for (var token in tokens) {
				if (Object.prototype.hasOwnProperty.call(tokens, token)) {
					root.style.setProperty('--' + token, tokens[token]);
				}
			}
		};
		/* A re-run (the static-page toggle) must not let the previous mode's
		   custom tokens override this mode's palette. Mirrors CUSTOM_KEYS
		   cleanup in theme_dom.ts. */
		for (var pi = 0; pi < palette.length; pi++) {
			root.style.removeProperty('--' + palette[pi]);
		}
		for (var si = 0; si < styles.length; si++) {
			root.style.removeProperty('--' + styles[si]);
		}
		root.style.removeProperty('--accent-surface');
		if (scheme === 'custom') write(custom[mode]);
		if (style === 'custom') write(custom.style);

		if (accent && hex.test(accent)) {
			root.style.setProperty('--accent-surface', accent);
			root.style.setProperty('--on-accent', ink(accent));
		} else {
			root.dataset.accent = valid(accent, ids.accent) ? accent : ${JSON.stringify(
				DEFAULT_PREFS.accent.kind === "hue"
					? DEFAULT_PREFS.accent.hue
					: "mauve",
			)};
		}
		/* The saved style's sheet is split out of the core bundle. Insert its
		   link now, while the parser is blocked here, so it lands before first
		   paint. The slot matches app.css: styles before shared_controls.css
		   insert before the core sheet, the rest append to the head. */
		var schemeUrls = ${JSON.stringify(SCHEME_CSS_URLS)};
		var coreSheet = document.querySelector(
			'link[rel="stylesheet"]:not([data-scheme-css]):not([data-style-css])',
		);
		var loadSchemeSheet = function (id, block) {
			var href = schemeUrls[id];
			if (!href) return;
			var existingScheme = document.querySelector('link[data-scheme-css="' + id + '"]');
			if (existingScheme && existingScheme.sheet) return;
			// A sheetless reused link already failed (or is stale); replace it
			// so this run requests the sheet again.
			if (existingScheme) existingScheme.remove();
			var link = document.createElement('link');
			link.rel = 'stylesheet';
			link.href = href;
			link.dataset.schemeCss = id;
			if (block) link.setAttribute('blocking', 'render');
			if (coreSheet && coreSheet.parentNode) {
				coreSheet.parentNode.insertBefore(link, coreSheet);
			} else {
				document.head.appendChild(link);
			}
		};
		var styleUrls = ${JSON.stringify(STYLE_CSS_URLS)};
		var beforeShared = ${JSON.stringify(STYLES_BEFORE_SHARED)};
		var loadStyleSheet = function (id, block) {
			var href = styleUrls[id];
			if (!href) return;
			var existingStyle = document.querySelector('link[data-style-css="' + id + '"]');
			if (existingStyle && existingStyle.sheet) return;
			if (existingStyle) existingStyle.remove();
			var link = document.createElement('link');
			link.rel = 'stylesheet';
			link.href = href;
			link.dataset.styleCss = id;
			if (block) link.setAttribute('blocking', 'render');
			if (beforeShared.indexOf(id) !== -1 && coreSheet && coreSheet.parentNode) {
				coreSheet.parentNode.insertBefore(link, coreSheet);
			} else {
				document.head.appendChild(link);
			}
		};
		if (window.location.pathname === '/theme' || window.location.pathname === '/theme/') {
			var allSchemes = Object.keys(schemeUrls);
			for (var s = 0; s < allSchemes.length; s++) loadSchemeSheet(allSchemes[s]);
			var allStyles = ${JSON.stringify(LAZY_STYLES)};
			for (var i = 0; i < allStyles.length; i++) loadStyleSheet(allStyles[i]);
		} else {
			loadSchemeSheet(scheme, true);
			loadStyleSheet(style, true);
		}
		};
		window.__dbmBoot = boot;
		boot();
	})();
`;
