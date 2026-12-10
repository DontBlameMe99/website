/**
 * The block list the build emits into CSS. Order matters: a later block wins a
 * tie, and the root focus ring has to come after every style block.
 */
import { ACCENT_HUES, SCHEME_META, STYLE_META } from "../theme_meta";
import type { SchemeId } from "../themes";
import { ACCENT_TOKENS } from "./accent_tokens";
import { ROOT_STYLE_TOKENS } from "./root_tokens";
import { DARK_SCHEME_TOKENS } from "./schemes_dark";
import { LIGHT_SCHEME_TOKENS } from "./schemes_light";
import { STYLE_TOKENS_BY_ID } from "./style_tokens";
import type { ThemeTokenBlock, TokenDeclarations } from "./types";

export const SCHEME_TOKENS: Record<SchemeId, TokenDeclarations> = {
	...DARK_SCHEME_TOKENS,
	...LIGHT_SCHEME_TOKENS,
};

/** Attribute-scoped custom properties emitted by app/theme_plugin.ts. */
export function themeTokenBlocks(): ThemeTokenBlock[] {
	return [
		{
			selector: ':root, [data-scheme="mocha"]',
			declarations: SCHEME_TOKENS.mocha,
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
		{
			selector: [
				'.dark[data-style="xp"]',
				...SCHEME_META.filter((scheme) => scheme.mode === "dark").map(
					(scheme) => `[data-scheme="${scheme.id}"][data-style="xp"]`,
				),
			].join(", "),
			declarations: { "--xp-link": "#96cbff" },
		},
		{ selector: ":root", declarations: { "--focus-ring": "var(--ink)" } },
	];
}
