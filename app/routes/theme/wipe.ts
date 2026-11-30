import { startLiquidWipe } from "~/lib/theme_wipe";

/**
 * A theme change paints from the middle of the element that was clicked, so the
 * wipe looks like it spills out of the card.
 */
export function wipeFrom(element: HTMLElement, apply: () => void) {
	const rect = element.getBoundingClientRect();
	startLiquidWipe(
		rect.left + rect.width / 2,
		rect.top + rect.height / 2,
		apply,
	);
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
) {
	if (selected) return;
	if (otherBrightness) {
		apply();
		return;
	}
	wipeFrom(event.currentTarget, apply);
}
