/**
 * One accent block per hue. The accent is a pointer into the palette in use, so
 * one pick follows every colorscheme and both brightnesses.
 */
import { ACCENT_HUES } from "../theme_meta";
import type { AccentHue } from "../themes";
import type { TokenDeclarations } from "./types";

/** Every hue declares the same one declaration, aimed at its own token. */
const accentTokens = (): Record<AccentHue, TokenDeclarations> => {
	const tokens = {} as Record<AccentHue, TokenDeclarations>;
	for (const hue of ACCENT_HUES) {
		tokens[hue] = { "--accent-surface": `var(--${hue})` };
	}
	return tokens;
};

export const ACCENT_TOKENS: Record<AccentHue, TokenDeclarations> =
	accentTokens();
