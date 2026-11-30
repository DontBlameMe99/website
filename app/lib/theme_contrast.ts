/**
 * Colour math for a custom palette: relative luminance, the WCAG contrast
 * ratio, and the report the editor shows for the pairs the site's own audit
 * checks.
 */
import type { CustomPalette } from "~/lib/custom_theme_state";
import { PALETTE_LABELS } from "~/lib/theme_labels";
import { ACCENT_HUES, isHex, type PaletteToken } from "~/lib/themes";

const toLinear = (channel: number) => {
	const value = channel / 255;
	return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

export const luminance = (hex: string): number => {
	const value = Number.parseInt(hex.slice(1), 16);
	return (
		0.2126 * toLinear((value >> 16) & 255) +
		0.7152 * toLinear((value >> 8) & 255) +
		0.0722 * toLinear(value & 255)
	);
};

export const contrastRatio = (a: string, b: string): number => {
	const first = luminance(a);
	const second = luminance(b);
	const lighter = Math.max(first, second);
	const darker = Math.min(first, second);
	return (lighter + 0.05) / (darker + 0.05);
};

/** The floor the built-in catalogs have to clear, in both modes and both states. */
export const AAA = 7;

/** The ink ramp, in the order the palette lists it. */
const INK_TOKENS: PaletteToken[] = [
	"text",
	"subtext1-base",
	"subtext0-base",
	"overlay2-base",
	"overlay1-base",
	"overlay0",
	"ink",
];

/** Every ink token is read against each surface that carries text. */
const SURFACE_TOKENS: PaletteToken[] = ["base", "mantle", "crust", "surface0"];

export type ContrastFailure = {
	ink: string;
	surface: string;
	ratio: number;
};

/**
 * The pairs the site's own audit checks: the ink ramp on each surface it
 * renders on, and the fill text on every accent. A custom palette is not
 * audited, so the editor reports the same pairs instead.
 */
export const contrastFailures = (palette: CustomPalette): ContrastFailure[] => {
	const failures: ContrastFailure[] = [];
	const pair = (ink: PaletteToken, surface: PaletteToken) => {
		const foreground = palette[ink];
		const background = palette[surface];
		if (!isHex(foreground) || !isHex(background)) return;
		const ratio = contrastRatio(foreground, background);
		if (ratio >= AAA) return;
		failures.push({
			ink: PALETTE_LABELS[ink].label,
			surface: PALETTE_LABELS[surface].label,
			ratio,
		});
	};

	for (const ink of INK_TOKENS)
		for (const surface of SURFACE_TOKENS) pair(ink, surface);
	for (const hue of ACCENT_HUES) pair("on-accent", hue);

	return failures.sort((a, b) => a.ratio - b.ratio);
};
