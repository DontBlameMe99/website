import { describe, expect, test } from "bun:test";
import { SCHEME_TOKENS } from "../lib/theme_catalog";
import { PALETTE_TOKENS, SCHEMES } from "../lib/themes";

const HEX = /^#[0-9a-f]{6}$/i;
const VAR_ONLY = /^var\(\s*--([a-z0-9-]+)\s*\)$/i;

/** Every palette token in the catalog, with its value untouched. */
const declarations = new Map(
	SCHEMES.map((scheme) => [
		scheme.id,
		Object.fromEntries(
			Object.entries(SCHEME_TOKENS[scheme.id])
				.filter(([name]) => name.startsWith("--"))
				.map(([name, value]) => [name.slice(2), value]),
		),
	]),
);

describe("scheme palettes", () => {
	// Key presence is proven by Record<PaletteToken, string>, but SCHEME tokens
	// are assembled with satisfies rather than exhaustively. A var(--txt) typo
	// or a non-hex value passes typecheck and makes seedPalette return null,
	// so a visitor picking Custom silently gets nothing.
	test("every scheme declares every palette token with a usable value", () => {
		const broken = SCHEMES.flatMap((scheme) => {
			const declared = declarations.get(scheme.id) ?? {};
			return PALETTE_TOKENS.flatMap((token) => {
				const value = declared[token];
				if (value === undefined) return [`${scheme.id}/${token}: missing`];
				if (HEX.test(value)) return [];
				const ref = VAR_ONLY.exec(value);
				if (ref && HEX.test(declared[ref[1]] ?? "")) return [];
				return [`${scheme.id}/${token}: ${value}`];
			});
		});
		expect(broken).toEqual([]);
	});
});
