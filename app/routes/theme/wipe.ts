import { ensureSchemeCss, schemeCssReady } from "~/lib/style_css";
import type { Mode, SchemeChoice } from "~/lib/themes";
import { wipeFrom } from "~/lib/wipe_lazy";

const palettePickSeqs: Record<Mode, number> = { dark: 0, light: 0 };
let stylePickSeq = 0;

/** Registers a style choice. Every style card click advances this, Custom
 * included, so a delayed callback from an older choice can tell it is stale. */
export function nextStylePick(): number {
	return ++stylePickSeq;
}

export function isCurrentStylePick(seq: number): boolean {
	return seq === stylePickSeq;
}

/**
 * Picking the palette of the other brightness only saves it for later, so there
 * is nothing on screen to wipe in and the change applies at once.
 */
export function pickPalette(
	event: React.MouseEvent<HTMLButtonElement>,
	selected: boolean,
	otherBrightness: boolean,
	apply: () => void,
	scheme?: SchemeChoice,
	slot: Mode = "dark",
	origin?: HTMLElement | null,
) {
	const seq = ++palettePickSeqs[slot];
	if (selected) return;
	if (otherBrightness) {
		apply();
		return;
	}
	// Capture now: currentTarget is cleared once the handler returns.
	const card = origin ?? event.currentTarget;
	const go = () => wipeFrom(card, apply);
	if (!scheme || schemeCssReady(scheme)) go();
	else
		void ensureSchemeCss(scheme).then((ok) => {
			if (ok && seq === palettePickSeqs[slot]) go();
		});
}
