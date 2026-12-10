/**
 * One accent block per hue. The accent is a pointer into the palette in use, so
 * one pick follows every colorscheme and both brightnesses.
 */
import { ACCENT_HUES } from "../theme_meta";
import type { AccentHue } from "../themes";
import type { TokenDeclarations } from "./types";

/** Every hue declares the same one declaration, aimed at its own token. */
export const ACCENT_TOKENS: Record<AccentHue, TokenDeclarations> =
	Object.fromEntries(
		ACCENT_HUES.map((hue): [AccentHue, TokenDeclarations] => [
			hue,
			{ "--accent-surface": `var(--${hue})` },
		]),
	) as unknown as Record<AccentHue, TokenDeclarations>;
