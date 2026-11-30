/** Every built-in palette block, dark ones first, then the light ones. */
import type { SchemeId } from "../themes";
import { DARK_SCHEME_TOKENS } from "./schemes_dark";
import { LIGHT_SCHEME_TOKENS } from "./schemes_light";
import type { TokenDeclarations } from "./types";

export const SCHEME_TOKENS: Record<SchemeId, TokenDeclarations> = {
	...DARK_SCHEME_TOKENS,
	...LIGHT_SCHEME_TOKENS,
};
