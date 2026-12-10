/**
 * What the theme remembers between visits: the stored choices, the state built
 * from them, and the writes that keep them current.
 */
import {
	EMPTY_CUSTOM,
	readCustomTheme,
	resolveSelection,
	type ThemeState,
	writeCustomTheme,
} from "~/lib/custom_theme_state";
import {
	accentToStored,
	DEFAULT_PREFS,
	type Mode,
	resolvePrefs,
	STORAGE_KEYS,
	type StoredPrefs,
	type ThemePrefs,
} from "~/lib/themes";

/** The colour scheme the OS asks for, when nothing has been saved yet. */
const systemMode = (): Mode =>
	window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";

/** The pref keys storage holds. The custom theme has its own key and writer. */
const PREF_KEYS = [
	"mode",
	"style",
	"darkScheme",
	"lightScheme",
	"accent",
] as const;

const readStored = (): StoredPrefs => {
	try {
		const stored: StoredPrefs = {};
		for (const key of PREF_KEYS)
			stored[key] = localStorage.getItem(STORAGE_KEYS[key]);
		return stored;
	} catch {
		// Storage can be blocked. Fall through to the defaults.
		return {};
	}
};

/** The brightness a visitor pinned, or null when the OS still decides. */
export const storedMode = (): Mode | null => {
	const mode = readStored().mode;
	return mode === "light" || mode === "dark" ? mode : null;
};

/** Saved choices, or the OS for brightness when there is no saved choice. */
export const storedState = (): ThemeState => {
	if (typeof window === "undefined") {
		return { prefs: DEFAULT_PREFS, custom: EMPTY_CUSTOM };
	}
	const custom = readCustomTheme();
	return {
		prefs: resolveSelection(resolvePrefs(readStored(), systemMode()), custom),
		custom,
	};
};

const writePrefs = (prefs: ThemePrefs) => {
	try {
		const values: Record<keyof ThemePrefs, string> = {
			...prefs,
			accent: accentToStored(prefs.accent),
		};
		for (const key of PREF_KEYS)
			localStorage.setItem(STORAGE_KEYS[key], values[key]);
	} catch {
		// The theme still applies for this page view.
	}
};

export const writeState = (state: ThemeState) => {
	writePrefs(state.prefs);
	writeCustomTheme(state.custom);
};
