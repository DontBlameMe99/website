import { describe, expect, test } from "bun:test";
import {
	DEFAULT_PREFS,
	inkOn,
	isSchemeForMode,
	resolvePrefs,
	SCHEMES,
	STYLES,
	withScheme,
} from "../lib/themes";

describe("theme catalog", () => {
	// The id unions prove a default names a real entry, and satisfies proves
	// the mode slots exist. Neither proves the dark default is a dark scheme,
	// and a duplicated id from a copy-pasted meta row passes typecheck while
	// SCHEME_TOKENS keying silently drops one of them.
	test("ids are unique and defaults match their brightness", () => {
		const schemes = SCHEMES.map((scheme) => scheme.id);
		const styles = STYLES.map((style) => style.id);
		expect(new Set(schemes).size).toBe(schemes.length);
		expect(new Set(styles).size).toBe(styles.length);
		expect(isSchemeForMode(DEFAULT_PREFS.darkScheme, "dark")).toBe(true);
		expect(isSchemeForMode(DEFAULT_PREFS.lightScheme, "light")).toBe(true);
		expect(STYLES.some((style) => style.id === DEFAULT_PREFS.style)).toBe(true);
	});
});

describe("withScheme", () => {
	test("saves a scheme without touching the brightness in use", () => {
		const page = {
			...DEFAULT_PREFS,
			mode: "dark" as const,
			lightScheme: "latte" as const,
		};
		const saved = withScheme(page, "latte");
		expect(saved.mode).toBe("dark");
		expect(saved.lightScheme).toBe("latte");
		expect(saved.darkScheme).toBe(page.darkScheme);
	});
});

describe("resolvePrefs", () => {
	// Storage is user-editable and survives upgrades, so junk must fall back
	// rather than paint a palette for the wrong brightness.
	test("keeps valid stored values and falls back for junk", () => {
		expect(
			resolvePrefs({
				mode: "light",
				style: "flat",
				darkScheme: "frappe",
				lightScheme: "latte",
				accent: "sky",
			}),
		).toEqual({
			mode: "light",
			style: "flat",
			darkScheme: "frappe",
			lightScheme: "latte",
			accent: { kind: "hue", hue: "sky" },
		});
		expect(
			resolvePrefs({
				mode: "sepia",
				style: "claymorphism",
				darkScheme: "latte",
				lightScheme: null,
			}),
		).toEqual(DEFAULT_PREFS);
		const crossed = resolvePrefs({
			darkScheme: "frappe",
			lightScheme: "mocha",
		});
		expect(crossed.darkScheme).toBe("frappe");
		expect(crossed.lightScheme).toBe(DEFAULT_PREFS.lightScheme);
		expect(resolvePrefs({ mode: "sepia" }, "light").mode).toBe("light");
	});
});

describe("accent", () => {
	// A custom accent is an arbitrary visitor hex, outside the built-in
	// matrix the contrast audit checks, so the ink choice needs its own guard.
	test("a custom fill gets an ink it can carry", () => {
		expect(inkOn("#f9e2af")).toBe("#11111b");
		expect(inkOn("#767676")).toBe("#ffffff");
		expect(inkOn("#3d2f6b")).toBe("#ffffff");
	});
});
