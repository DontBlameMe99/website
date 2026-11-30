export type Rgb = { r: number; g: number; b: number };
export type Color = Rgb & { a: number };

const LINEAR = new Float64Array(256);
for (let i = 0; i < 256; i++) {
	const c = i / 255;
	LINEAR[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance({ r, g, b }: Rgb): number {
	return (
		0.2126 * LINEAR[r & 255] +
		0.7152 * LINEAR[g & 255] +
		0.0722 * LINEAR[b & 255]
	);
}

export function contrastRatio(a: Rgb, b: Rgb): number {
	const la = luminance(a);
	const lb = luminance(b);
	return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function composite(fg: Rgb, bg: Rgb, alpha: number): Rgb {
	if (alpha >= 1) return fg;
	if (alpha <= 0) return bg;
	return {
		r: Math.round(fg.r * alpha + bg.r * (1 - alpha)),
		g: Math.round(fg.g * alpha + bg.g * (1 - alpha)),
		b: Math.round(fg.b * alpha + bg.b * (1 - alpha)),
	};
}

export function hex({ r, g, b }: Rgb): string {
	const part = (n: number) =>
		Math.max(0, Math.min(255, Math.round(n)))
			.toString(16)
			.padStart(2, "0");
	return `#${part(r)}${part(g)}${part(b)}`;
}

// WCAG 2.1 large text: 18pt (24px), or 14pt (18.66px) at bold. Pixels, not
// points, because the computed style is in pixels.
const LARGE_TEXT_PX = 24;
const LARGE_BOLD_TEXT_PX = 18.66;
const BOLD_WEIGHT = 700;

// The gate is AAA: 7:1, or 4.5:1 for large text. AA is recorded alongside each
// finding so the report can show both thresholds.
const AAA_NORMAL = 7;
const AAA_LARGE = 4.5;
const AA_NORMAL = 4.5;
const AA_LARGE = 3;

/** What a run at this size and weight has to reach. */
export function requirements(
	fontSize: number,
	fontWeight: number,
): { aa: number; aaa: number; large: boolean } {
	const large =
		fontSize >= LARGE_TEXT_PX ||
		(fontSize >= LARGE_BOLD_TEXT_PX && fontWeight >= BOLD_WEIGHT);
	return large
		? { aa: AA_LARGE, aaa: AAA_LARGE, large }
		: { aa: AA_NORMAL, aaa: AAA_NORMAL, large };
}

function cssNumber(value: string, scale: number): number {
	const trimmed = value.trim();
	if (trimmed.endsWith("%")) {
		return (Number.parseFloat(trimmed) / 100) * scale;
	}
	return Number.parseFloat(trimmed);
}

/**
 * Chromium hands back `rgb()`/`rgba()` for plain colors and `color(srgb ...)`
 * for anything resolved through color-mix. Both appear in this stylesheet.
 */
export function parseColor(input: string): Color | null {
	const value = input.trim().toLowerCase();

	if (value === "transparent") return { r: 0, g: 0, b: 0, a: 0 };

	const srgb = value.match(/^color\(\s*srgb\s+([^)]+)\)$/);
	if (srgb) {
		const parts = srgb[1].split(/[\s/]+/).filter(Boolean);
		if (parts.length < 3) return null;
		return {
			r: Math.round(cssNumber(parts[0], 1) * 255),
			g: Math.round(cssNumber(parts[1], 1) * 255),
			b: Math.round(cssNumber(parts[2], 1) * 255),
			a: parts[3] === undefined ? 1 : cssNumber(parts[3], 1),
		};
	}

	const rgb = value.match(/^rgba?\(([^)]+)\)$/);
	if (rgb) {
		const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
		if (parts.length < 3) return null;
		return {
			r: Math.round(cssNumber(parts[0], 255)),
			g: Math.round(cssNumber(parts[1], 255)),
			b: Math.round(cssNumber(parts[2], 255)),
			a: parts[3] === undefined ? 1 : cssNumber(parts[3], 1),
		};
	}

	return null;
}

/** Truncated, not rounded, so a failing ratio never reads as passing. */
export function formatRatio(ratio: number): string {
	return `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`;
}
