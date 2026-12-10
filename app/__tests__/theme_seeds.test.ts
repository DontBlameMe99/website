import { describe, expect, test } from "bun:test";
import { SCHEME_TOKENS } from "../lib/theme_catalog";
import { seedPalette } from "../lib/theme_seeds";
import { PALETTE_TOKENS } from "../lib/themes";

describe("seeded custom tokens", () => {
	test("a palette seed reads every color from its catalog map", () => {
		const tokens = SCHEME_TOKENS.mocha;
		const palette = seedPalette("mocha");
		for (const token of PALETTE_TOKENS) {
			expect(palette?.[token]).toBe(
				tokens[`--${token}`].replace(/^var\(--(.+)\)$/, (_, target: string) =>
					String(tokens[`--${target}`]),
				),
			);
		}
	});
});
