import { ensureSchemeCss, schemeCssReady } from "~/lib/style_css";
import type { SchemeChoice } from "~/lib/themes";
import { wipeFrom } from "~/lib/wipe_lazy";

let palettePickSeq = 0;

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
) {
	if (selected) return;
	if (otherBrightness) {
		apply();
		return;
	}
	// Capture now: currentTarget is cleared once the handler returns.
	const card = event.currentTarget;
	const go = () => wipeFrom(card, apply);
	const seq = ++palettePickSeq;
	if (!scheme || schemeCssReady(scheme)) go();
	else
		void ensureSchemeCss(scheme).then((ok) => {
			if (ok && seq === palettePickSeq) go();
		});
}
