/**
 * Colour math for a custom palette: relative luminance, the WCAG contrast
 * ratio, and the report the editor shows for the pairs the site's own audit
 * checks.
 */
import type { CustomPalette, CustomTheme } from "~/lib/custom_theme_state";
import { PALETTE_LABELS } from "~/lib/theme_labels";
import { ACCENT_HUES, isHex, luminance, type PaletteToken } from "~/lib/themes";

export const contrastRatio = (a: string, b: string): number => {
	const first = luminance(a);
	const second = luminance(b);
	const lighter = Math.max(first, second);
	const darker = Math.min(first, second);
	return (lighter + 0.05) / (darker + 0.05);
};

/**
 * The floors the built-in catalogs have to clear, matching scripts/contrast:
 * 7:1 for normal text and 4.5:1 for large text. The audit picks per rendered
 * run by font size, but a palette pair has no font size and every pair below
 * renders normal text somewhere, so the palette check holds each pair to 7:1
 * and also counts the ones under the 4.5:1 large-text floor.
 */
export const AAA = 7;
export const AAA_LARGE = 4.5;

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
 * The pairs checked, all drawn from PALETTE_TOKENS: the ink ramp (text through
 * ink) on each text surface (base, mantle, crust, surface0), plus the fill
 * text (on-accent) on every accent hue. These are the pairs the site audit
 * checks. A custom palette is not audited, so the editor and import report
 * the same pairs instead. A failure is a warning only. Nothing here rejects
 * a palette.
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

/**
 * The warning import shows after applying a custom theme, or null when every
 * saved palette clears AAA. Import still applies and stores the palettes.
 * The text says so, because a warning that reads like a rejection would push
 * people to fix a palette they were allowed to keep.
 */
export const contrastWarning = (custom: CustomTheme): string | null => {
	const parts: string[] = [];
	for (const mode of ["dark", "light"] as const) {
		const palette = custom[mode];
		if (!palette) continue;
		const failures = contrastFailures(palette);
		if (!failures.length) continue;
		const belowLarge = failures.filter(
			(failure) => failure.ratio < AAA_LARGE,
		).length;
		parts.push(
			`the ${mode} palette has ${failures.length} pair${failures.length === 1 ? "" : "s"} below AAA (${AAA}:1) for normal text${
				belowLarge
					? `, and ${belowLarge} of them below the large-text floor (${AAA_LARGE}:1)`
					: ""
			}`,
		);
	}
	if (!parts.length) return null;
	return `Theme applied and saved anyway. Warning: ${parts.join(", ")}. Open the palette editor to see which pairs fail.`;
};
