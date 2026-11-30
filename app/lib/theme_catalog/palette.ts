/**
 * The rule every scheme block follows: one authored value per palette token,
 * plus the copies a palette derives from its own tokens.
 */
import { ACCENT_HUES } from "../theme_meta";
import type { Mode, PaletteToken } from "../themes";
import type { TokenDeclarations } from "./types";

/** A palette as authored: one value per token, derived copies left out. */
export type PaletteColors = Record<PaletteToken, string>;

/**
 * The order a scheme block declares its tokens, which is part of the emitted
 * CSS. It follows PALETTE_TOKENS except that `ink` comes after the surfaces, so
 * `on-accent` closes every block.
 */
const SCHEME_ORDER = [
	...ACCENT_HUES,
	"text",
	"subtext1-base",
	"subtext0-base",
	"overlay2-base",
	"overlay1-base",
	"overlay0",
	"surface2",
	"surface1",
	"surface0",
	"base",
	"mantle",
	"crust",
	"ink",
	"on-accent",
] as const satisfies readonly PaletteToken[];

/** The copies every palette declares, each emitted after the token it repeats. */
const DERIVED: Record<string, string> = {
	"subtext1-base": "subtext1",
	"subtext0-base": "subtext0",
	"overlay2-base": "overlay2",
	"overlay1-base": "overlay1",
};

const schemeBlock = (
	mode: Mode,
	colors: PaletteColors,
	extra: TokenDeclarations | undefined,
): TokenDeclarations => {
	const declarations: TokenDeclarations = { "color-scheme": mode };
	for (const token of SCHEME_ORDER) {
		declarations[`--${token}`] = colors[token];
		const derived = DERIVED[token];
		if (derived) declarations[`--${derived}`] = `var(--${token})`;
	}
	return { ...declarations, ...extra };
};

/** One declarations block per palette, all built by the same rule. */
export const schemeTokens = <Id extends string>(
	mode: Mode,
	palettes: Record<Id, PaletteColors>,
	extra: Partial<Record<Id, TokenDeclarations>> = {},
): Record<Id, TokenDeclarations> => {
	const tokens = {} as Record<Id, TokenDeclarations>;
	for (const id of Object.keys(palettes) as Id[]) {
		tokens[id] = schemeBlock(mode, palettes[id], extra[id]);
	}
	return tokens;
};
