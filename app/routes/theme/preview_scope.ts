import type { CustomTheme } from "~/lib/custom_theme";
import { type Accent, type AccentHue, inkOn, type Mode } from "~/lib/themes";

/** Attributes that paint a preview scope, by hue or by the two hex variables. */
export type ChoiceScope = {
	"data-accent"?: AccentHue;
	style?: React.CSSProperties;
};

/**
 * A preview scopes its own palette, so it has to spell out the accent too: an
 * attribute for a hue, the two variables for a hex.
 */
export function accentScope(accent: Accent): ChoiceScope {
	if (accent.kind === "hue") return { "data-accent": accent.hue };
	return {
		style: {
			"--accent-surface": accent.hex,
			"--on-accent": inkOn(accent.hex),
		} as React.CSSProperties,
	};
}

/** Token values as inline custom properties. */
export function tokenStyle(
	tokens: Record<string, string> | null,
): Record<string, string> | undefined {
	if (!tokens) return undefined;
	const style: Record<string, string> = {};
	for (const [token, value] of Object.entries(tokens))
		style[`--${token}`] = value;
	return style;
}

/**
 * A preview of the visitor's own look cannot use an attribute block, because
 * the tokens live in storage. Inline them, palette and style together.
 */
export function customPreview(
	mode: Mode,
	custom: CustomTheme,
	palette = true,
): React.CSSProperties | undefined {
	const tokens: Record<string, string> = {};
	if (palette && custom[mode]) Object.assign(tokens, custom[mode]);
	if (custom.style) Object.assign(tokens, custom.style);
	if (!Object.keys(tokens).length) return undefined;

	return {
		...tokenStyle(tokens),
		colorScheme: mode,
		// The build lowers light-dark() to this pair, and a custom scope has no
		// scheme block to declare it.
		"--lightningcss-light": mode === "light" ? "initial" : " ",
		"--lightningcss-dark": mode === "dark" ? "initial" : " ",
	} as React.CSSProperties;
}
