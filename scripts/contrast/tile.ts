import type { Chrome } from "./chrome";
import { hex, requirements } from "./color";
import type { Finding, State } from "./finding";
import {
	claim,
	clampRect,
	IMAGE,
	type Rect,
	SCALE,
	scrollPositions,
	toImageOuter,
	VIEWPORT,
} from "./geometry";
import { callInPage, FRAME_WAIT, runInPage } from "./inject";
import { findUnattributed, UNATTRIBUTED_MIN_PIXELS } from "./ink";
import type { Combo } from "./jobs";
import { createSampler, MASK_A, MASK_B, type Measured } from "./sampler";
import { finishAnimations } from "./animations";
import type { Scan } from "./scan-types";
import { setTextHidden, setTextMask } from "./text-mask";

/** A run visible by less than half a CSS pixel paints nothing worth sampling. */
const MIN_VISIBLE_OVERLAP = 0.5;

/** A lazy image that has not settled within this window is an error, not a wait. */
const TILE_IMAGE_TIMEOUT_MS = 5000;

/**
 * Underlines hang below the line box and disappear with the text fill, so a
 * run claims a skirt as well as its own pixels.
 */
const UNDERLINE_SKIRT = { left: 3, top: 4, right: 3, bottom: 10 };

/** A generated box is only approximated, so claim a little around it too. */
const PSEUDO_CLAIM_PAD = 2;

type ViewportItem = { rect: Rect; pinned: boolean; clipped: boolean };

type ViewportRect = { rect: Rect; complete: boolean };

/**
 * Walks one state of one page (base or hover) tile by tile and records every
 * run whose measured contrast is below the requirement for its size.
 */
export async function auditState(
	chrome: Chrome,
	scan: Scan,
	state: State,
	page: string,
	combo: Combo,
	record: (finding: Finding) => void,
	errors: string[],
	notes: string[],
): Promise<void> {
	const width = IMAGE.width;
	const height = IMAGE.height;
	const claimed = new Uint8Array(width * height);
	const loose = new Uint8Array(width * height);
	const cssHeight = VIEWPORT.height;
	const results = new Map<number, Measured>();
	const pseudoResults = new Map<number, Measured>();

	for (const position of scrollPositions(scan.height, scan.headerBottom)) {
		const region = {
			top: position > 0 ? position + scan.headerBottom : position,
			bottom: Math.min(position + cssHeight, scan.height),
		};
		const tile = `${combo.label} ${page} ${state} at scroll ${position}`;

		await chrome.evaluate(
			runInPage(
				`window.scrollTo(0, ${position}); await ${FRAME_WAIT}; ${callInPage(
					finishAnimations,
				)}; await ${FRAME_WAIT}`,
			),
		);
		// A lazy image can start loading when this tile scrolls into view. It
		// would paint between the two frames and be mistaken for text ink.
		const imagesReady = await chrome.evaluate<boolean>(`(async () => {
			const pending = () => Array.from(document.images).filter((img) => !img.complete);
			if (!pending().length) return true;
			await Promise.race([
				Promise.all(pending().map((img) => new Promise((resolve) => {
					img.addEventListener("load", resolve, { once: true });
					img.addEventListener("error", resolve, { once: true });
				}))),
				new Promise((resolve) => setTimeout(resolve, ${TILE_IMAGE_TIMEOUT_MS})),
			]);
			return pending().length === 0;
		})()`);
		if (!imagesReady) {
			errors.push(`${tile}: an image did not finish loading`);
			continue;
		}
		const liveHeight = await chrome.evaluate<number>(
			"document.documentElement.scrollHeight",
		);
		if (liveHeight !== scan.height) {
			errors.push(`${tile}: page height changed after the scan`);
			continue;
		}

		await chrome.evaluate(
			runInPage(
				`${callInPage(setTextHidden, true)}; await ${FRAME_WAIT}; ${callInPage(
					finishAnimations,
				)}; await ${FRAME_WAIT}`,
			),
		);
		const hidden = await chrome.screenshot();
		await chrome.evaluate(
			runInPage(
				`${callInPage(setTextHidden, false)}; ${callInPage(
					setTextMask,
					hex(MASK_A),
				)}; await ${FRAME_WAIT}`,
			),
		);
		const maskA = await chrome.screenshot();
		await chrome.evaluate(
			runInPage(`${callInPage(setTextMask, hex(MASK_B))}; await ${FRAME_WAIT}`),
		);
		const maskB = await chrome.screenshot();
		await chrome.evaluate(runInPage(callInPage(setTextMask, null)));

		const bad = [hidden, maskA, maskB].find(
			(shot) => shot.width !== width || shot.height !== height,
		);
		if (bad) {
			errors.push(
				`${combo.label} ${page} ${state}: screenshot is ${bad.width}x${bad.height}, expected ${width}x${height}`,
			);
			continue;
		}

		claimed.fill(0);
		const measure = createSampler({
			label: combo.label,
			page,
			state,
			errors,
			hidden,
			maskA,
			maskB,
			width,
			height,
		});
		const masks = [
			{ image: maskA, color: MASK_A },
			{ image: maskB, color: MASK_B },
		];

		const viewportRect = (item: ViewportItem): ViewportRect | null => {
			if (item.pinned) {
				// The sticky header paints at the same viewport position on every
				// tile, including the translucent backdrop behind it.
				return { rect: item.rect, complete: !item.clipped };
			}
			const top = Math.max(item.rect.y, region.top);
			const bottom = Math.min(item.rect.y + item.rect.h, region.bottom);
			if (bottom - top < MIN_VISIBLE_OVERLAP) return null;
			const rect = {
				x: item.rect.x,
				y: top - position,
				w: item.rect.w,
				h: bottom - top,
			};
			return {
				rect,
				complete:
					!item.clipped &&
					rect.y >= 0 &&
					rect.x >= 0 &&
					rect.y + rect.h <= cssHeight &&
					rect.x + rect.w <= VIEWPORT.width &&
					rect.h >= item.rect.h - MIN_VISIBLE_OVERLAP,
			};
		};

		for (const run of scan.runs) {
			const view = viewportRect(run);
			if (!view) continue;
			const local = clampRect(toImageOuter(view.rect), width, height);
			if (local)
				claim(
					claimed,
					width,
					height,
					{
						x: local.x - UNDERLINE_SKIRT.left,
						y: local.y - UNDERLINE_SKIRT.top,
						w: local.w + UNDERLINE_SKIRT.left + UNDERLINE_SKIRT.right,
						h: local.h + UNDERLINE_SKIRT.top + UNDERLINE_SKIRT.bottom,
					},
					0,
				);
			// The gradient paints the glyphs and there is no foreground color to
			// measure. The claim above keeps those pixels out of the leftover count.
			if (run.gradient) continue;
			const measured = measure({
				rect: view.rect,
				color: run.color,
				alpha: run.alpha,
				fallback: view.complete,
				background: run.background,
			});
			if (process.env.CONTRAST_TRACE === run.text) {
				console.log(
					"TRACE",
					state,
					position,
					JSON.stringify(run.rect),
					JSON.stringify(view.rect),
					view.complete,
					JSON.stringify(measured),
				);
			}
			if (!measured) continue;
			const previous = results.get(run.id);
			if (!previous || measured.ratio < previous.ratio) {
				results.set(run.id, measured);
			}
		}

		for (const pseudo of scan.pseudos) {
			const view = viewportRect(pseudo);
			if (!view) continue;
			const measured = measure({
				rect: view.rect,
				color: pseudo.color,
				alpha: pseudo.alpha,
				ignore: claimed,
				fallback: false,
				background: pseudo.background,
			});
			if (measured) {
				const previous = pseudoResults.get(pseudo.id);
				if (!previous || measured.ratio < previous.ratio) {
					pseudoResults.set(pseudo.id, measured);
				}
			}
			const local = clampRect(toImageOuter(view.rect), width, height);
			if (local) claim(claimed, width, height, local, PSEUDO_CLAIM_PAD);
		}

		const leftover = findUnattributed({
			claimed,
			loose,
			masks,
			hidden,
			region,
			scrollY: position,
			scale: SCALE,
			width,
			height,
		});
		if (leftover.total > UNATTRIBUTED_MIN_PIXELS && leftover.first) {
			const at = leftover.first;
			const near = await chrome.evaluate<string>(`(() => {
				const stack = document.elementsFromPoint(${Math.round(at.x)}, ${Math.round(
					at.y - position,
				)});
				return stack.slice(0, 3).map((el) =>
					el.tagName.toLowerCase() + "." + String(el.getAttribute("class") || "").split(/\\s+/).slice(0, 3).join(".")
				).join(" < ");
			})()`);
			// A glyph cluster is at least a few pixels tall and a few dozen pixels
			// of ink. A strip or a sprinkle of edges is neither. Subpixel jitter
			// along a thick rule can look like a strip, and the two mask captures
			// can disagree on which pixels belong to a glyph, so report these
			// misses as diagnostics. Every measured run still has to pass AAA.
			notes.push(
				`${tile}: ${leftover.total} text pixels were not attributed to any element (first at ${Math.round(
					at.x,
				)},${Math.round(at.y)} in ${near}; largest block ${
					leftover.biggest.size
				}px, ${Math.round(leftover.biggest.height)}px tall)`,
			);
		}
	}

	const report = (
		measured: Measured | undefined,
		size: number,
		weight: number,
		element: string,
		text: string,
		at: { x: number; y: number },
	) => {
		if (!measured) return;
		const { aa, aaa, large } = requirements(size, weight);
		if (measured.ratio >= aaa) return;
		record({
			combo: combo.label,
			page,
			state,
			element,
			text,
			at,
			fg: hex(measured.fg),
			bg: hex(measured.bg),
			ratio: measured.ratio,
			aa,
			aaa,
			large,
			note: measured.note,
		});
	};

	for (const run of scan.runs) {
		report(results.get(run.id), run.size, run.weight, run.element, run.text, {
			x: run.rect.x,
			y: run.rect.y,
		});
	}
	for (const pseudo of scan.pseudos) {
		report(
			pseudoResults.get(pseudo.id),
			pseudo.size,
			pseudo.weight,
			pseudo.element,
			pseudo.label,
			{ x: pseudo.rect.x, y: pseudo.rect.y },
		);
	}
}
