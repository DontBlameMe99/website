/**
 * Geometry for the theme switch. The new palette enters as one wobbling blob
 * that swells from the toggle. Its edge is a polygon whose vertices interpolate
 * between frames, so the shape stays smooth while it moves.
 */

const VERTICES = 72;
const STEPS = 22;
const OVERSCAN = 1.02;

/* Edge wobble as a fraction of the radius: lobes, size, drift. */
const WAVES = [
	{ lobes: 3, size: 0.14, drift: 2.1 },
	{ lobes: 5, size: 0.08, drift: -3.4 },
	{ lobes: 9, size: 0.04, drift: 4.7 },
] as const;

type Point = { x: number; y: number };

/** Distance, in px, from (x, y) to the farthest viewport corner, plus margin. */
function coverRadius(
	x: number,
	y: number,
	width: number,
	height: number,
): number {
	return (
		OVERSCAN *
		Math.max(
			Math.hypot(x, y),
			Math.hypot(width - x, y),
			Math.hypot(x, height - y),
			Math.hypot(width - x, height - y),
		)
	);
}

/** One decimal is all a clip-path keeps anyway; shorter strings, same shape. */
function round(value: number): number {
	return Math.round(value * 10) / 10;
}

/** How far the edge bulges at this angle: every wave, summed. */
function edgeOffset(angle: number, phase: number): number {
	let edge = 0;
	for (const wave of WAVES) {
		edge += wave.size * Math.sin(wave.lobes * angle + wave.drift * phase);
	}
	return edge;
}

/** The blob's point on the ring at this angle. */
function pointAt(center: Point, angle: number, reach: number): Point {
	return {
		x: center.x + Math.cos(angle) * reach,
		y: center.y + Math.sin(angle) * reach,
	};
}

/** A closed polygon of VERTICES points around (x, y). */
function blob(
	x: number,
	y: number,
	radius: number,
	wobble: number,
	phase: number,
): string {
	const center = { x, y };
	const points: string[] = [];
	for (let vertex = 0; vertex < VERTICES; vertex += 1) {
		const angle = (vertex / VERTICES) * Math.PI * 2;
		const reach = radius * (1 + wobble * edgeOffset(angle, phase));
		const point = pointAt(center, angle, reach);
		points.push(`${round(point.x)}px ${round(point.y)}px`);
	}
	return `polygon(${points.join(", ")})`;
}

/** Eases out, so the blob slows as it lands. */
function spreadAt(phase: number): number {
	return 1 - (1 - phase) ** 3;
}

/** The wobble dies with the spread, so the last frame is a still cover. */
function wobbleAt(spread: number): number {
	return (1 - spread) ** 0.9;
}

/** Clip-path keyframes for the reveal. */
export function liquidWipeFrames(
	x: number,
	y: number,
	width: number,
	height: number,
): string[] {
	const reach = coverRadius(x, y, width, height);
	const frames: string[] = [];
	for (let step = 0; step <= STEPS; step += 1) {
		const phase = step / STEPS;
		const spread = spreadAt(phase);
		frames.push(blob(x, y, reach * spread, wobbleAt(spread), phase));
	}
	return frames;
}
