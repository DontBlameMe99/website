import { composite, contrastRatio, type Rgb } from "./color";

/** A decoded screenshot, or anything shaped like one. */
export type BitmapLike = { width: number; height: number; data: Uint8Array };

export type Sample = { bg: Rgb; contrast: number };

export type Masked = { image: BitmapLike; color: Rgb };

/** A glyph pixel is one the mask painted at least this much over. */
const GLYPH_CORE_COVERAGE = 0.5;

/** Screen distance under which a mask cannot tell its color from the surface. */
const MIN_MASK_DISTANCE_SQ = 16;

/** Channel difference that is antialiasing noise rather than ink or a surface. */
export const ANTIALIAS_TOLERANCE = 3;

/** Runs this small can sit wholly inside the outermost pixel ring. */
const SMALL_RUN_PX = 4;

/**
 * A tile's first pixel rows sit against the clipped sticky-header edge, where
 * antialiased slivers belong to the previous tile's overlap.
 */
const HEADER_EDGE_ROWS = 2;

/** A handful of stray pixels is raster noise; a glyph cluster is more. */
export const UNATTRIBUTED_MIN_PIXELS = 10;

/** Colour distance between the hidden frame and one mask frame. */
function maxChannelDiff(
	visible: BitmapLike,
	hidden: BitmapLike,
	index: number,
): number {
	const i = index * 4;
	return Math.max(
		Math.abs(visible.data[i] - hidden.data[i]),
		Math.abs(visible.data[i + 1] - hidden.data[i + 1]),
		Math.abs(visible.data[i + 2] - hidden.data[i + 2]),
	);
}

/**
 * Finds the text ink in a pair of screenshots and returns the least contrast
 * between that ink and the background actually painted underneath it.
 *
 * `hidden` is the frame with the text fill made transparent, the masks the same
 * frame with every glyph painted in `masked.color`. Pixels that differ are ink.
 * Pixels at least half covered are glyph cores, which keeps antialiased edges
 * and box borders out of the measurement. When the foreground is translucent,
 * its rendered color is read off the densest ink pixel instead of from the
 * computed style.
 */
export function measureInk(
	masks: Masked[],
	hidden: BitmapLike,
	rect: { x: number; y: number; w: number; h: number },
	fg: Rgb,
	alpha: number,
	ignore?: Uint8Array,
): Sample | null {
	const x0 = Math.max(0, Math.floor(rect.x));
	const y0 = Math.max(0, Math.floor(rect.y));
	const x1 = Math.min(hidden.width, Math.ceil(rect.x + rect.w));
	const y1 = Math.min(hidden.height, Math.ceil(rect.y + rect.h));
	if (x1 <= x0 || y1 <= y0) return null;

	const h = hidden.data;
	const width = hidden.width;

	let peakDist = -1;
	let peakBg: Rgb | null = null;
	let worst: number | null = null;
	let worstBg: Rgb | null = null;
	let innerWorst: number | null = null;
	let innerBg: Rgb | null = null;
	const counts = new Map<number, number>();

	for (let y = y0; y < y1; y++) {
		let i = (y * width + x0) * 4;
		let index = y * width + x0;
		for (let x = x0; x < x1; x++, i += 4, index++) {
			if (ignore?.[index]) continue;
			const hb = h[i + 2];
			const bg = { r: h[i], g: h[i + 1], b: hb };
			let bestDist = 0;
			let bestCoverage = 0;
			for (const masked of masks) {
				const m = masked.image.data;
				const mi = i;
				const dist = Math.max(
					Math.abs(m[mi] - bg.r),
					Math.abs(m[mi + 1] - bg.g),
					Math.abs(m[mi + 2] - bg.b),
				);
				if (dist > bestDist) bestDist = dist;
				// The two mask colors catch a background that matches either
				// one. Coverage is one for a fully covered glyph pixel.
				const dr = masked.color.r - bg.r;
				const dg = masked.color.g - bg.g;
				const db = masked.color.b - bg.b;
				const denominator = dr * dr + dg * dg + db * db;
				if (denominator < MIN_MASK_DISTANCE_SQ) continue;
				const coverage =
					((m[mi] - bg.r) * dr +
						(m[mi + 1] - bg.g) * dg +
						(m[mi + 2] - bg.b) * db) /
					denominator;
				if (coverage > bestCoverage) bestCoverage = coverage;
			}
			if (bestDist <= ANTIALIAS_TOLERANCE) continue;

			if (x1 - x0 <= SMALL_RUN_PX || y1 - y0 <= SMALL_RUN_PX) {
				const key = (bg.r << 16) | (bg.g << 8) | bg.b;
				counts.set(key, (counts.get(key) ?? 0) + 1);
			}
			if (bestDist > peakDist) {
				peakDist = bestDist;
				peakBg = bg;
			}
			if (bestCoverage < GLYPH_CORE_COVERAGE) continue;

			const ink = composite(fg, bg, alpha);
			const ratio = contrastRatio(ink, bg);
			if (worst === null || ratio < worst) {
				worst = ratio;
				worstBg = bg;
			}
			// The outermost pixel row can sit on a neighbouring inline box's
			// background. Prefer the interior when the glyphs reach it.
			if (x > x0 && x < x1 - 1 && y > y0 && y < y1 - 1) {
				if (innerWorst === null || ratio < innerWorst) {
					innerWorst = ratio;
					innerBg = bg;
				}
			}
		}
	}
	if (innerWorst !== null) {
		return { bg: innerBg as Rgb, contrast: innerWorst };
	}
	// A very small run can sit wholly inside the outermost pixels, where a
	// neighbouring inline box paints its own background. Trust the tone most
	// of the glyphs actually sit on.
	if (counts.size > 0) {
		let bestKey = 0;
		let best = 0;
		for (const [key, count] of counts) {
			if (count > best) {
				best = count;
				bestKey = key;
			}
		}
		const bg = {
			r: (bestKey >> 16) & 255,
			g: (bestKey >> 8) & 255,
			b: bestKey & 255,
		};
		return {
			bg,
			contrast: contrastRatio(composite(fg, bg, alpha), bg),
		};
	}

	if (worst === null) {
		// No core pixels: either the glyphs are too thin to reach half coverage
		// or the text is not painted at all. Fall back to the densest pixel.
		if (peakBg === null) return null;
		return {
			bg: peakBg,
			contrast: contrastRatio(composite(fg, peakBg, alpha), peakBg),
		};
	}

	return { bg: worstBg as Rgb, contrast: worst };
}

/** The tone most of the box sits on, sampled on a 2px grid. */
export function medianColor(
	hidden: BitmapLike,
	rect: { x: number; y: number; w: number; h: number },
): Rgb | null {
	const x0 = Math.max(0, Math.floor(rect.x));
	const y0 = Math.max(0, Math.floor(rect.y));
	const x1 = Math.min(hidden.width, Math.ceil(rect.x + rect.w));
	const y1 = Math.min(hidden.height, Math.ceil(rect.y + rect.h));
	if (x1 <= x0 || y1 <= y0) return null;

	const counts = new Map<number, number>();
	for (let y = y0; y < y1; y += 2) {
		let i = (y * hidden.width + x0) * 4;
		for (let x = x0; x < x1; x += 2, i += 8) {
			const key =
				(hidden.data[i] << 16) | (hidden.data[i + 1] << 8) | hidden.data[i + 2];
			counts.set(key, (counts.get(key) ?? 0) + 1);
		}
	}
	let best = 0;
	let bestKey = 0;
	for (const [key, count] of counts) {
		if (count > best) {
			best = count;
			bestKey = key;
		}
	}
	if (best === 0) return null;
	return {
		r: (bestKey >> 16) & 255,
		g: (bestKey >> 8) & 255,
		b: bestKey & 255,
	};
}

export type Unattributed = {
	total: number;
	first: { x: number; y: number } | null;
	biggest: { size: number; height: number };
};

/**
 * Text pixels left unclaimed mean the scanner missed a surface. Antialiasing
 * at a clip edge throws off a few isolated pixels, while a missed run paints a
 * connected block of glyph ink; the callers only report the latter.
 *
 * `claimed` marks pixels some run or pseudo owns, `loose` is scratch space of
 * the same size and is left cleared.
 */
export function findUnattributed({
	claimed,
	loose,
	masks,
	hidden,
	region,
	scrollY,
	scale,
	width,
	height,
}: {
	claimed: Uint8Array;
	loose: Uint8Array;
	masks: Masked[];
	hidden: BitmapLike;
	region: { top: number; bottom: number };
	scrollY: number;
	scale: number;
	width: number;
	height: number;
}): Unattributed {
	const from = Math.max(
		0,
		Math.ceil((region.top - scrollY) * scale) + HEADER_EDGE_ROWS,
	);
	const to = Math.min(height, Math.ceil((region.bottom - scrollY) * scale));
	let total = 0;
	let first: { x: number; y: number } | null = null;
	for (let y = from; y < to; y++) {
		for (let x = 0; x < width; x++) {
			const index = y * width + x;
			if (claimed[index]) continue;
			let diff = 0;
			for (const masked of masks) {
				diff = Math.max(diff, maxChannelDiff(masked.image, hidden, index));
			}
			if (diff <= ANTIALIAS_TOLERANCE) continue;
			loose[index] = 1;
			total++;
			if (!first) first = { x: x / scale, y: scrollY + y / scale };
		}
	}
	let biggest = { size: 0, height: 0 };
	const stack: number[] = [];
	for (let y = from; y < to; y++) {
		for (let x = 0; x < width; x++) {
			if (!loose[y * width + x]) continue;
			let size = 0;
			let top = y;
			let bottom = y;
			loose[y * width + x] = 0;
			stack.push(y * width + x);
			while (stack.length) {
				const index = stack.pop() as number;
				const cx = index % width;
				const cy = Math.floor(index / width);
				size++;
				top = Math.min(top, cy);
				bottom = Math.max(bottom, cy);
				if (cx > 0 && loose[index - 1]) {
					loose[index - 1] = 0;
					stack.push(index - 1);
				}
				if (cx + 1 < width && loose[index + 1]) {
					loose[index + 1] = 0;
					stack.push(index + 1);
				}
				if (cy > from && loose[index - width]) {
					loose[index - width] = 0;
					stack.push(index - width);
				}
				if (cy + 1 < to && loose[index + width]) {
					loose[index + width] = 0;
					stack.push(index + width);
				}
			}
			const blockHeight = (bottom - top + 1) / scale;
			if (size > biggest.size) biggest = { size, height: blockHeight };
		}
	}
	return { total, first, biggest };
}
