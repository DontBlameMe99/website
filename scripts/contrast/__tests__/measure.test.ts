import { describe, expect, test } from "bun:test";
import { parseColor, requirements } from "../color";
import { measureInk } from "../ink";

describe("parseColor", () => {
	// A scaling or alpha regression here changes measured ratios silently and
	// can flip an AAA verdict, and a null result drops the sample entirely.
	test("reads the serializations Chromium produces, rejects the rest", () => {
		expect(parseColor("rgb(205, 214, 244)")).toEqual({
			r: 205,
			g: 214,
			b: 244,
			a: 1,
		});
		expect(parseColor("rgba(0, 0, 0, 0.5)")).toEqual({
			r: 0,
			g: 0,
			b: 0,
			a: 0.5,
		});
		expect(parseColor("color(srgb 0.5 0.25 0.75 / 0.5)")).toEqual({
			r: 128,
			g: 64,
			b: 191,
			a: 0.5,
		});
		expect(parseColor("oklch(0.7 0.1 200)")).toBeNull();
	});
});

describe("requirements", () => {
	// These boundaries decide the AAA threshold of 7 versus 4.5. An off-by-one
	// here flips CI verdicts without any visible change.
	test("uses the large-text thresholds above 24px or 18.66px bold", () => {
		expect(requirements(16, 400)).toEqual({ aa: 4.5, aaa: 7, large: false });
		expect(requirements(23.9, 400).aa).toBe(4.5);
		expect(requirements(24, 400).aa).toBe(3);
		expect(requirements(18.66, 700).aa).toBe(3);
		expect(requirements(18.66, 400).aa).toBe(4.5);
	});
});

describe("measureInk masks", () => {
	const bitmap = (pixels: [number, number, number][]) => ({
		width: pixels.length,
		height: 1,
		data: new Uint8Array(pixels.flatMap(([r, g, b]) => [r, g, b, 255])),
	});

	// The custom multi-mask logic. Regressing to first-mask-only silently
	// picks the wrong background and can produce a false AAA pass.
	test("a second mask finds ink over a background that matches the first", () => {
		const magenta = { r: 255, g: 0, b: 255 };
		const lime = { r: 0, g: 255, b: 0 };
		const hidden = bitmap([
			[255, 0, 255],
			[255, 0, 255],
			[0, 0, 0],
		]);
		const maskA = bitmap([
			[255, 0, 255],
			[255, 0, 255],
			[255, 0, 255],
		]);
		const maskB = bitmap([
			[0, 255, 0],
			[0, 255, 0],
			[0, 255, 0],
		]);
		const sample = measureInk(
			[
				{ image: maskA, color: magenta },
				{ image: maskB, color: lime },
			],
			hidden,
			{ x: 0, y: 0, w: 3, h: 1 },
			{ r: 255, g: 255, b: 255 },
			1,
		);
		expect(sample).not.toBeNull();
		expect(sample?.bg).toEqual(magenta);
		expect(sample?.contrast).toBeLessThan(4.5);
	});
});
