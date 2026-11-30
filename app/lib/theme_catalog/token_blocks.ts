/**
 * The block list the build emits into CSS. Order matters: a later block wins a
 * tie, and the root focus ring has to come after every style block.
 */
import { ACCENT_HUES, SCHEME_META, STYLE_META } from "../theme_meta";
import { ACCENT_TOKENS } from "./accent_tokens";
import { ROOT_SCHEME_TOKENS, ROOT_STYLE_TOKENS } from "./root_tokens";
import { SCHEME_TOKENS } from "./scheme_tokens";
import { STYLE_TOKENS_BY_ID } from "./style_tokens";
import type { ThemeTokenBlock, TokenDeclarations } from "./types";

export const XP_DARK_TOKENS: TokenDeclarations = {
	"--xp-link": "#96cbff",
};

export const FOCUS_RING_TOKENS: TokenDeclarations = {
	"--focus-ring": "var(--ink)",
};

/** Attribute-scoped custom properties emitted by app/theme_plugin.ts. */
export function themeTokenBlocks(): ThemeTokenBlock[] {
	return [
		{
			selector: ':root, [data-scheme="mocha"]',
			declarations: ROOT_SCHEME_TOKENS,
		},
		{ selector: ":root, [data-style]", declarations: ROOT_STYLE_TOKENS },
		...SCHEME_META.filter((scheme) => scheme.id !== "mocha").map((scheme) => ({
			selector: `[data-scheme="${scheme.id}"]`,
			declarations: SCHEME_TOKENS[scheme.id],
		})),
		...ACCENT_HUES.map((hue) => ({
			selector: `[data-accent="${hue}"]`,
			declarations: ACCENT_TOKENS[hue],
		})),
		...STYLE_META.map((style) => ({
			selector: `[data-style="${style.id}"]`,
			declarations: STYLE_TOKENS_BY_ID[style.id],
		})),
		{ selector: '.dark[data-style="xp"]', declarations: XP_DARK_TOKENS },
		{ selector: ":root", declarations: FOCUS_RING_TOKENS },
	];
}
