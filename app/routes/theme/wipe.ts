import { ensureSchemeCss, schemeCssReady } from "~/lib/style_css";
import type { SchemeChoice } from "~/lib/themes";
import { wipeFrom } from "~/lib/wipe_lazy";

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
	const go = () => wipeFrom(event.currentTarget, apply);
	if (!scheme || schemeCssReady(scheme)) go();
	else void ensureSchemeCss(scheme).then(go);
}
