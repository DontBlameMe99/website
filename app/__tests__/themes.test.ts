import { describe, expect, test } from "bun:test";
import { DEFAULT_PREFS, inkOn, resolvePrefs, withScheme } from "../lib/themes";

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
	});
});
