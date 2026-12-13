/**
 * The theme the app reads and the actions it calls, shared through React
 * context. What those actions do lives in theme_commands.ts.
 */
import { createContext, useContext } from "react";
import type { CustomTheme } from "~/lib/custom_theme_state";
import type {
	Accent,
	Mode,
	SchemeChoice,
	SchemeId,
	StyleChoice,
	StyleId,
	ThemePrefs,
} from "~/lib/themes";

/** Import outcome: a rejection, or an applied theme with an optional AAA warning. */
export type ImportThemeResult = { error: string } | { warning: string | null };

export type ThemeCommands = {
	setMode: (mode: Mode) => void;
	setStyle: (style: StyleChoice) => void;
	/** Saves a scheme for its own brightness. A custom entry takes a slot. */
	setScheme: (scheme: SchemeChoice, mode?: Mode) => void;
	setAccent: (accent: Accent) => void;
	/** Replaces one custom palette with a copy of a built-in scheme. */
	copyPalette: (mode: Mode, from: SchemeId) => void;
	/** Replaces the custom style with a copy of a built-in style. */
	copyStyle: (from: StyleId) => void;
	setPaletteToken: (mode: Mode, token: string, hex: string) => void;
	/** An empty value drops the override and follows the default again. */
	setStyleToken: (token: string, value: string) => void;
	resetCustom: () => void;
	exportTheme: () => string;
	/**
	 * Applies a pasted theme file. An unusable file returns its error. A usable
	 * one applies even when a custom palette misses AAA, and returns that fact
	 * as a warning instead of an error.
	 */
	importTheme: (text: string) => Promise<ImportThemeResult>;
};

export type ThemeContextValue = ThemePrefs & {
	/** The scheme the current mode resolves to. */
	scheme: SchemeChoice;
	/** Both palettes and the style the visitor has edited, or null per slot. */
	custom: CustomTheme;
} & ThemeCommands;

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
	const value = useContext(ThemeContext);
	if (!value) throw new Error("useTheme must be called inside ThemeProvider");
	return value;
}
