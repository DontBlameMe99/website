export type Rect = { x: number; y: number; w: number; h: number };

/** The CSS viewport every page is rendered at. */
export const VIEWPORT = { width: 1280, height: 1600 };

/**
 * Backgrounds are smooth, so they survive a smaller raster. Text color comes
 * from computed style, not from the glyph pixels, so the sample only needs to
 * locate ink and read the surface behind it.
 */
export const SCALE = 0.5;

export const IMAGE = {
	width: Math.round(VIEWPORT.width * SCALE),
	height: Math.round(VIEWPORT.height * SCALE),
};

/** Shortest scroll step, for pages whose header eats most of the viewport. */
const MIN_TILE_STEP = 120;

/**
 * Scroll offsets that cover the whole page one viewport at a time. The sticky
 * header stays on screen, so each tile starts below it.
 */
export function scrollPositions(height: number, header: number): number[] {
	const step = Math.max(MIN_TILE_STEP, VIEWPORT.height - header);
	const max = Math.max(0, height - VIEWPORT.height);
	if (max === 0) return [0];
	const positions: number[] = [];
	for (let y = 0; y < max; y += step) positions.push(y);
	positions.push(max);
	return positions;
}

/** The sample window of a run, rounded inward so a neighbour cannot leak in. */
export function toImage(rect: Rect): Rect {
	// Round inward, so a sub-pixel of a neighbouring inline box's background
	// cannot leak into the sample at the edge of a run.
	const x = Math.ceil(rect.x * SCALE);
	const y = Math.ceil(rect.y * SCALE);
	const right = Math.floor((rect.x + rect.w) * SCALE);
	const bottom = Math.floor((rect.y + rect.h) * SCALE);
	return {
		x,
		y,
		w: Math.max(0, right - x),
		h: Math.max(0, bottom - y),
	};
}

/** The claimed window of a run, rounded outward so no ink pixel is orphaned. */
export function toImageOuter(rect: Rect): Rect {
	const x = Math.floor(rect.x * SCALE);
	const y = Math.floor(rect.y * SCALE);
	const right = Math.ceil((rect.x + rect.w) * SCALE);
	const bottom = Math.ceil((rect.y + rect.h) * SCALE);
	return {
		x,
		y,
		w: Math.max(1, right - x),
		h: Math.max(1, bottom - y),
	};
}

/** Clips a rect to the raster, or null when nothing is left of it. */
export function clampRect(
	rect: Rect,
	width: number,
	height: number,
): Rect | null {
	const x = Math.max(0, rect.x);
	const y = Math.max(0, rect.y);
	const right = Math.min(width, rect.x + rect.w);
	const bottom = Math.min(height, rect.y + rect.h);
	if (right - x < 1 || bottom - y < 1) return null;
	return { x, y, w: right - x, h: bottom - y };
}

/** Marks every pixel a run owns, so leftover ink can be detected. */
export function claim(
	mask: Uint8Array,
	width: number,
	height: number,
	rect: Rect,
	pad: number,
): void {
	const x0 = Math.max(0, Math.floor(rect.x - pad));
	const y0 = Math.max(0, Math.floor(rect.y - pad));
	const x1 = Math.min(width, Math.ceil(rect.x + rect.w + pad));
	const y1 = Math.min(height, Math.ceil(rect.y + rect.h + pad));
	for (let y = y0; y < y1; y++) mask.fill(1, y * width + x0, y * width + x1);
}
