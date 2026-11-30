/**
 * Token blocks the build emits into CSS. The editor's seed helpers import the
 * token maps only when a custom set is first created; first paint gets its
 * colors from the stylesheet.
 *
 * The data lives in theme_catalog/: palettes per brightness, the style blocks,
 * the root defaults, and the list that assembles them into selectors.
 */
export { ACCENT_TOKENS } from "./theme_catalog/accent_tokens";
export {
	ROOT_SCHEME_TOKENS,
	ROOT_STYLE_TOKENS,
} from "./theme_catalog/root_tokens";
export { SCHEME_TOKENS } from "./theme_catalog/scheme_tokens";
export { STYLE_TOKENS_BY_ID } from "./theme_catalog/style_tokens";
export {
	FOCUS_RING_TOKENS,
	themeTokenBlocks,
	XP_DARK_TOKENS,
} from "./theme_catalog/token_blocks";
export type {
	ThemeTokenBlock,
	TokenDeclarations,
} from "./theme_catalog/types";
