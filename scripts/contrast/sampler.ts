import { composite, contrastRatio, parseColor, type Rgb } from "./color";
import type { State } from "./finding";
import { clampRect, type Rect, toImage } from "./geometry";
import { type BitmapLike, measureInk, medianColor } from "./ink";

/**
 * The mask frame paints every glyph in this color. It is far enough from any
 * page color to detect ink even when the text and its background match.
 */
export const MASK_A: Rgb = { r: 255, g: 0, b: 255 };
export const MASK_B: Rgb = { r: 0, g: 255, b: 0 };

export type Measured = { ratio: number; fg: Rgb; bg: Rgb; note?: string };

export type SampleInput = {
	rect: Rect;
	color: string;
	alpha: number;
	/** Pixels already owned by another run, never sampled as ink. */
	ignore?: Uint8Array;
	/**
	 * Whether a fully visible box may be reported when no glyph pixel was
	 * found. A clipped or overlapped rect can lose its ink to something
	 * painted above it, so only a complete box can prove text is invisible.
	 */
	fallback: boolean;
	background: string | null;
};

export type Sampler = (input: SampleInput) => Measured | null;

/**
 * Measures one tile's text against the surfaces actually painted under it.
 * The three frames are the tile with text hidden, and with every glyph painted
 * in each mask color.
 */
export function createSampler(input: {
	label: string;
	page: string;
	state: State;
	errors: string[];
	hidden: BitmapLike;
	maskA: BitmapLike;
	maskB: BitmapLike;
	width: number;
	height: number;
}): Sampler {
	const { label, page, state, errors, hidden, maskA, maskB, width, height } =
		input;

	return ({ rect, color, alpha, ignore, fallback, background }) => {
		const parsed = parseColor(color);
		if (!parsed) {
			errors.push(`${label} ${page} ${state}: cannot parse color "${color}"`);
			return null;
		}
		const effective = parsed.a * alpha;
		const fg: Rgb = { r: parsed.r, g: parsed.g, b: parsed.b };
		const fill = background ? parseColor(background) : null;
		if (fill && fill.a >= 1) {
			// An opaque own fill is the exact surface behind the text, so the
			// pixel pass is not needed.
			const bg = { r: fill.r, g: fill.g, b: fill.b };
			const ink = effective < 1 ? composite(fg, bg, effective) : fg;
			return { ratio: contrastRatio(ink, bg), fg, bg };
		}
		const local = clampRect(toImage(rect), width, height);
		if (!local) return null;
		const ink = measureInk(
			[
				{ image: maskA, color: MASK_A },
				{ image: maskB, color: MASK_B },
			],
			hidden,
			local,
			fg,
			effective,
			ignore,
		);
		if (ink) return { ratio: ink.contrast, fg, bg: ink.bg };
		if (!fallback) return null;
		const backdrop = medianColor(hidden, local);
		if (!backdrop) return null;
		const rendered = effective < 1 ? composite(fg, backdrop, effective) : fg;
		return {
			ratio: contrastRatio(rendered, backdrop),
			fg: rendered,
			bg: backdrop,
			note: "no text ink painted",
		};
	};
}
