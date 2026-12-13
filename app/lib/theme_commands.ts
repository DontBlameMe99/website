/**
 * The actions the theme UI calls, and the transition behind each one. A change
 * that needs the built-in catalogs also names its seeded transition, which the
 * queue loads when the visitor has no tokens of their own for that slot yet.
 */
import type { ThemeState } from "~/lib/custom_theme_state";
import type { ThemeCommands } from "~/lib/theme_context";
import { contrastWarning } from "~/lib/theme_contrast";
import { readThemeFile, themeFile } from "~/lib/theme_file";
import { onlySeeded, type ThemeUpdate } from "~/lib/theme_seed_queue";
import {
	resetCustom,
	setAccent,
	setBuiltinScheme,
	setBuiltinStyle,
	setMode,
	setPaletteToken,
	setSavedScheme,
	setSavedStyle,
	setStyleToken,
} from "~/lib/theme_update_core";

export const createThemeCommands = (
	commit: (update: ThemeUpdate) => Promise<boolean>,
	read: () => ThemeState,
): ThemeCommands => ({
	setMode: (mode) => commit({ now: (current) => setMode(current, mode) }),
	setStyle: (style) =>
		commit({
			// The visitor's own tokens are enough; only a first custom style
			// has to be seeded from the style in use.
			now: (current) =>
				style === "custom"
					? setSavedStyle(current)
					: setBuiltinStyle(current, style),
			seeded: (current, seeds) => seeds.setStyle(current),
		}),
	setScheme: (scheme, slot) =>
		commit({
			now: (current) =>
				scheme === "custom"
					? setSavedScheme(current, slot ?? current.prefs.mode)
					: setBuiltinScheme(current, scheme, slot),
			seeded: (current, seeds) => seeds.setScheme(current, slot),
		}),
	setAccent: (accent) =>
		commit({ now: (current) => setAccent(current, accent) }),
	copyPalette: (mode, from) =>
		commit(
			onlySeeded((current, seeds) => seeds.copyPalette(current, mode, from)),
		),
	copyStyle: (from) =>
		commit(onlySeeded((current, seeds) => seeds.copyStyle(current, from))),
	setPaletteToken: (mode, token, hex) =>
		commit({ now: (current) => setPaletteToken(current, mode, token, hex) }),
	setStyleToken: (token, value) =>
		commit({ now: (current) => setStyleToken(current, token, value) }),
	resetCustom: () => commit({ now: resetCustom }),
	exportTheme: () => themeFile(read()),
	importTheme: async (text) => {
		const result = readThemeFile(text);
		if ("error" in result) return { error: result.error };
		const applied = await commit({ now: () => result.state });
		if (!applied) {
			return {
				error:
					"Could not load that theme's stylesheets. Check your connection and try again.",
			};
		}
		// AAA misses warn here and still apply. Rejecting them would break the
		// promise that an exported theme imports unchanged.
		return { warning: contrastWarning(result.state.custom) };
	},
});
