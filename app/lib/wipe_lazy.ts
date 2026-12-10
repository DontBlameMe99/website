/**
 * The liquid wipe runs only inside a click handler, so its chunk stays out of
 * every page's initial JS. Hover or focus warms it ahead of the click.
 */
let pending: Promise<typeof import("~/lib/theme_wipe")> | null = null;

const load = () =>
	(pending ??= import("~/lib/theme_wipe").catch((error: unknown) => {
		pending = null;
		throw error;
	}));

export function preloadWipe() {
	void load().catch(() => undefined);
}

export function wipeFrom(element: HTMLElement, apply: () => void) {
	void load().then(
		(module) => module.wipeFrom(element, apply),
		// A failed chunk load must not swallow the click: apply without the wipe.
		() => apply(),
	);
}
