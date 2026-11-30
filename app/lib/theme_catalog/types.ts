/** One block of custom properties: the declarations under a single selector. */
export type TokenDeclarations = Record<string, string>;

export type ThemeTokenBlock = {
	selector: string;
	declarations: TokenDeclarations;
};
