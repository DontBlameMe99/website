/**
 * The theme file a visitor can export and paste back: the saved choices plus
 * the custom sets they point at.
 */
import { resolveCustomTheme, type ThemeState } from "~/lib/custom_theme_state";
import { accentToStored, resolvePrefs, type StoredPrefs } from "~/lib/themes";

export const themeFile = ({ prefs, custom }: ThemeState): string =>
	JSON.stringify(
		{
			version: 1,
			mode: prefs.mode,
			style: prefs.style,
			darkScheme: prefs.darkScheme,
			lightScheme: prefs.lightScheme,
			accent: accentToStored(prefs.accent),
			custom,
		},
		null,
		2,
	);

/**
 * Reads the same shape `themeFile` writes. A file that names a custom set it
 * does not carry is an error rather than a silent downgrade, so an imported
 * theme looks like the one that was shared.
 */
export const readThemeFile = (
	text: string,
): { state: ThemeState } | { error: string } => {
	let raw: unknown;
	try {
		raw = JSON.parse(text);
	} catch {
		return { error: "That is not JSON." };
	}
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
		return { error: "A theme file is a JSON object." };
	}

	const record = raw as Record<string, unknown>;
	const custom = resolveCustomTheme(record.custom);
	const string = (value: unknown) => (typeof value === "string" ? value : null);
	const stored: StoredPrefs = {
		mode: string(record.mode),
		style: string(record.style),
		darkScheme: string(record.darkScheme),
		lightScheme: string(record.lightScheme),
		accent: string(record.accent),
	};
	const prefs = resolvePrefs(stored);

	// A set that is present is carried, even when every style field is empty.
	const carries = (slot: "dark" | "light" | "style") => !!custom[slot];
	const missing = (
		[
			["darkScheme", "dark"],
			["lightScheme", "light"],
			["style", "style"],
		] as const
	).find(([key, slot]) => prefs[key] === "custom" && !carries(slot));
	if (missing) {
		return {
			error: `The file picks a custom ${missing[1]} set but does not carry one.`,
		};
	}

	return { state: { prefs, custom } };
};
