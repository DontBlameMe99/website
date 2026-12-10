/**
 * The visitor's own theme: a palette per brightness and a style override, plus
 * what a stored or imported one is allowed to contain and which choice may
 * point at it.
 *
 * A custom palette replaces every color a scheme defines, so any colorscheme
 * fits. A custom style overrides the shape tokens a built-in style starts from,
 * so a look the catalog does not have fits too.
 *
 * Values are stored as plain CSS. Nothing here needs to know what a token
 * paints, which is also why the editor can render the catalog from one table.
 */
import {
	DEFAULT_PREFS,
	isHex,
	PALETTE_TOKENS,
	STORAGE_KEYS,
	STYLE_TOKENS,
	STYLE_VALUE_MAX,
	type ThemePrefs,
} from "~/lib/themes";

/** A palette is complete, so a stored or imported one is all 26 colors. */
export type CustomPalette = Record<string, string>;
export type CustomStyle = Record<string, string>;

export type CustomTheme = {
	dark: CustomPalette | null;
	light: CustomPalette | null;
	style: CustomStyle | null;
};

export type ThemeState = {
	prefs: ThemePrefs;
	custom: CustomTheme;
};

export const EMPTY_CUSTOM: CustomTheme = {
	dark: null,
	light: null,
	style: null,
};

/**
 * A value is written straight into an inline custom property, so it has to stay
 * one value: a semicolon or a brace could start a declaration of its own, and
 * the cap keeps a paste from filling storage.
 */
const hasControl = (value: string) => {
	for (const char of value) if (char < " ") return true;
	return false;
};

export const isCssValue = (value: unknown): value is string =>
	typeof value === "string" &&
	value.trim().length > 0 &&
	value.length <= STYLE_VALUE_MAX &&
	!hasControl(value) &&
	!/[;{}<>\\]/.test(value);

const SHORT_HEX = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;

/** The build minifies #ffffff to #fff; storage and the pickers hold six. */
export const hex6 = (value: unknown): string | null => {
	if (typeof value !== "string") return null;
	const short = SHORT_HEX.exec(value);
	if (!short) return isHex(value) ? value.toLowerCase() : null;
	return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
};

const pickPalette = (value: unknown): CustomPalette | null => {
	if (!value || typeof value !== "object") return null;
	const palette: CustomPalette = {};
	for (const token of PALETTE_TOKENS) {
		const hex = hex6((value as Record<string, unknown>)[token]);
		if (!hex) return null;
		palette[token] = hex.toLowerCase();
	}
	return palette;
};

/**
 * A style is sparse: an absent token keeps whatever the defaults say. An empty
 * object is still a style the visitor saved, so it stays one, and the boot
 * script and the import check agree with that.
 */
const pickStyle = (value: unknown): CustomStyle | null => {
	if (!value || typeof value !== "object") return null;
	const style: CustomStyle = {};
	for (const token of STYLE_TOKENS) {
		const item = (value as Record<string, unknown>)[token];
		if (isCssValue(item)) style[token] = item.trim();
	}
	return style;
};

/** Storage and pasted files are user-editable, so every value gets checked. */
export const resolveCustomTheme = (value: unknown): CustomTheme => {
	const raw = (value ?? {}) as Record<string, unknown>;
	return {
		dark: pickPalette(raw.dark),
		light: pickPalette(raw.light),
		style: pickStyle(raw.style),
	};
};

export const isEmptyCustom = (custom: CustomTheme): boolean =>
	!custom.dark && !custom.light && !custom.style;

/**
 * A saved choice can point at a custom set that is no longer there, for example
 * after clearing site data. Fall back per axis instead of painting a scheme
 * attribute that no palette answers.
 */
export const resolveSelection = (
	prefs: ThemePrefs,
	custom: CustomTheme,
): ThemePrefs => {
	const fallback = <T extends string>(
		value: T,
		saved: unknown,
		fallback: T,
	): T => (value === "custom" && !saved ? fallback : value);
	return {
		...prefs,
		darkScheme: fallback(
			prefs.darkScheme,
			custom.dark,
			DEFAULT_PREFS.darkScheme,
		),
		lightScheme: fallback(
			prefs.lightScheme,
			custom.light,
			DEFAULT_PREFS.lightScheme,
		),
		style: fallback(prefs.style, custom.style, DEFAULT_PREFS.style),
	};
};

export const readCustomTheme = (): CustomTheme => {
	try {
		const raw = localStorage.getItem(STORAGE_KEYS.custom);
		return raw ? resolveCustomTheme(JSON.parse(raw)) : EMPTY_CUSTOM;
	} catch {
		// Storage can be blocked or hold junk. The defaults still paint.
		return EMPTY_CUSTOM;
	}
};

export const writeCustomTheme = (custom: CustomTheme) => {
	try {
		if (isEmptyCustom(custom)) {
			localStorage.removeItem(STORAGE_KEYS.custom);
			return;
		}
		localStorage.setItem(STORAGE_KEYS.custom, JSON.stringify(custom));
	} catch {
		// The theme still applies for this page view.
	}
};
