import { describe, expect, test } from "bun:test";
import {
	EMPTY_CUSTOM,
	resolveCustomTheme,
	resolveSelection,
	type ThemeState,
} from "../lib/custom_theme_state";
import { createThemeCommands } from "../lib/theme_commands";
import { contrastFailures, contrastWarning } from "../lib/theme_contrast";
import { readThemeFile, themeFile } from "../lib/theme_file";
import { expandStyleRefs } from "../lib/theme_seeds";
import { DEFAULT_PREFS, PALETTE_TOKENS } from "../lib/themes";

/** A palette that clears AAA, so a test only has to break the pair it names. */
const complete = (overrides: Record<string, string> = {}) => {
	const palette: Record<string, string> = {};
	for (const token of PALETTE_TOKENS) palette[token] = "#101010";
	return Object.assign(
		palette,
		{
			base: "#ffffff",
			mantle: "#f4f4f4",
			crust: "#e8e8e8",
			surface0: "#dcdcdc",
			"on-accent": "#ffffff",
		},
		overrides,
	);
};

describe("resolveCustomTheme", () => {
	// Storage and imported files are user-editable. A partial palette must be
	// rejected whole rather than painted with colors borrowed from another
	// scheme, and style values must not be able to start a second declaration.
	test("normalizes valid input and rejects junk whole", () => {
		const theme = resolveCustomTheme({
			dark: complete({ text: "#AABBCC", base: "#FFF" }),
			light: null,
			style: null,
		});
		expect(theme.dark?.base).toBe("#ffffff");
		expect(theme.dark?.text).toBe("#aabbcc");
		expect(Object.keys(theme.dark ?? {}).sort()).toEqual(
			[...PALETTE_TOKENS].sort(),
		);
		expect(theme.light).toBeNull();
		expect(theme.style).toBeNull();

		expect(resolveCustomTheme({ dark: { text: "#ffffff" } }).dark).toBeNull();
		expect(
			resolveCustomTheme({ dark: complete({ text: "white" }) }).dark,
		).toBeNull();
		expect(resolveCustomTheme({ dark: "mocha" }).dark).toBeNull();
		expect(resolveCustomTheme(null)).toEqual({
			dark: null,
			light: null,
			style: null,
		});

		const styled = resolveCustomTheme({
			style: {
				bw: " 3px ",
				"not-a-token": "1px",
				edge: "red; background: black",
				radius: "<script>",
			},
		});
		expect(styled.style).toEqual({ bw: "3px" });
		// An emptied style is still a style. Null would fall back to a built-in
		// instead of following the cleared fields.
		expect(resolveCustomTheme({ style: {} }).style).toEqual({});
		expect(resolveCustomTheme({ style: "flat" }).style).toBeNull();
	});
});

describe("expandStyleRefs", () => {
	const declarations = {
		"aurora-mauve": "light-dark(var(--mauve) 3%, var(--crust))",
		"page-gradient": "radial-gradient(var(--aurora-mauve), transparent)",
		radius: "0px",
		"control-radius": "var(--radius)",
		"accent-surface": "var(--mauve)",
	};

	// Copying a style breaks silently if private refs are not flattened, and
	// breaks differently if live token refs get frozen to the source values.
	test("fills private declarations all the way down, leaves token refs live", () => {
		expect(expandStyleRefs("var(--page-gradient)", declarations)).toBe(
			"radial-gradient(light-dark(var(--mauve) 3%, var(--crust)), transparent)",
		);
		expect(expandStyleRefs("var(--control-radius)", declarations)).toBe(
			"var(--control-radius)",
		);
		expect(
			expandStyleRefs(
				"color-mix(in srgb, var(--accent-surface) 20%, transparent)",
				declarations,
			),
		).toBe("color-mix(in srgb, var(--accent-surface) 20%, transparent)");
	});
});

describe("resolveSelection", () => {
	const prefs = {
		...DEFAULT_PREFS,
		darkScheme: "custom" as const,
		lightScheme: "custom" as const,
		style: "custom" as const,
	};

	// A stored custom choice whose set is gone must not stay selected, or the
	// page paints data-scheme="custom" with no palette answering it.
	test("falls back per axis when the matching custom set is gone", () => {
		expect(
			resolveSelection(prefs, { dark: null, light: null, style: null }),
		).toEqual({
			...prefs,
			darkScheme: DEFAULT_PREFS.darkScheme,
			lightScheme: DEFAULT_PREFS.lightScheme,
			style: DEFAULT_PREFS.style,
		});
		expect(
			resolveSelection(prefs, { dark: complete(), light: null, style: {} }),
		).toEqual({ ...prefs, lightScheme: DEFAULT_PREFS.lightScheme });
	});
});

describe("contrast", () => {
	// Custom palettes sit outside the contrast audit, so the editor report is
	// the only place a bad custom pair gets named.
	test("reports failing ink and accent pairs, passes a tuned palette", () => {
		expect(contrastFailures(complete())).toEqual([]);

		const inkFailures = contrastFailures(complete({ text: "#e0e0e0" }));
		expect(inkFailures.length).toBeGreaterThan(0);
		expect(inkFailures.some((f) => f.ratio < 4.5)).toBe(true);

		const accentFailures = contrastFailures(complete({ sky: "#ffffff" }));
		expect(accentFailures.length).toBeGreaterThan(0);
	});

	// A failing palette warns on import and in the editor. It never rejects.
	// Rejecting would break the promise that an exported theme imports back.
	test("warns without rejecting a failing palette, stays quiet for a passing one", () => {
		const passing = complete();
		const failing = complete({ text: "#e0e0e0" });
		expect(
			contrastWarning({ dark: passing, light: passing, style: null }),
		).toBeNull();

		const warning = contrastWarning({
			dark: failing,
			light: null,
			style: null,
		});
		expect(warning).toContain("dark palette");
		expect(warning).toContain("below AAA (7:1)");
		expect(warning).toContain(`large-text floor (4.5:1)`);
		expect(warning).toContain("applied anyway");
	});
});

describe("importTheme", () => {
	// The warning must ride the success result, not the error one, and the
	// commit must still receive the imported state.
	test("applies a failing palette and returns the warning, passes a passing one quietly", async () => {
		const current: ThemeState = { prefs: DEFAULT_PREFS, custom: EMPTY_CUSTOM };
		let committed: ThemeState | null = null;
		const commands = createThemeCommands(
			async (update) => {
				committed = update.now(current);
				return true;
			},
			() => current,
		);
		const failing = {
			prefs: { ...DEFAULT_PREFS, darkScheme: "custom" as const },
			custom: { dark: complete({ text: "#e0e0e0" }), light: null, style: null },
		};
		const result = await commands.importTheme(themeFile(failing));
		expect(committed).toEqual(failing);
		expect(result).toEqual({
			warning: expect.stringContaining("below AAA (7:1)"),
		});

		const passing = {
			...failing,
			custom: { dark: complete(), light: null, style: null },
		};
		expect(await commands.importTheme(themeFile(passing))).toEqual({
			warning: null,
		});
		expect(committed).toEqual(passing);
	});
});

describe("theme files", () => {
	const state = {
		prefs: {
			...DEFAULT_PREFS,
			mode: "light" as const,
			style: "custom" as const,
			darkScheme: "custom" as const,
			lightScheme: "custom" as const,
		},
		custom: {
			dark: complete(),
			light: complete({ base: "#fafafa" }),
			style: { bw: "1px", radius: "0px" },
		},
	};

	test("round-trips palettes, style, and choices, including a cleared style", () => {
		expect(readThemeFile(themeFile(state))).toEqual({ state });
		const cleared = {
			prefs: { ...DEFAULT_PREFS, style: "custom" as const },
			custom: { dark: null, light: null, style: {} },
		};
		expect(readThemeFile(themeFile(cleared))).toEqual({ state: cleared });
	});

	test("refuses files that are not usable theme objects", () => {
		expect(
			readThemeFile(JSON.stringify({ darkScheme: "custom" })),
		).toHaveProperty("error");
		expect(readThemeFile("not json")).toHaveProperty("error");
		expect(readThemeFile("[]")).toHaveProperty("error");
	});
});
