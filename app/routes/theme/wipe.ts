import { wipeFrom } from "~/lib/theme_wipe";

/**
 * Picking the palette of the other brightness only saves it for later, so there
 * is nothing on screen to wipe in and the change applies at once.
 */
export function pickPalette(
	event: React.MouseEvent<HTMLButtonElement>,
	selected: boolean,
	otherBrightness: boolean,
	apply: () => void,
) {
	if (selected) return;
	if (otherBrightness) {
		apply();
		return;
	}
	wipeFrom(event.currentTarget, apply);
}
