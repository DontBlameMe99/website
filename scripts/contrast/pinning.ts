/**
 * Sticky sidebars are pinned to the viewport while scrolling, which would put
 * their text somewhere the tile pass does not look. Their contrast comes from
 * their own surface, not from the scroll position, so flatten them. The header
 * stays pinned: its translucency is exactly what the tile pass must measure.
 *
 * Self-contained: injected with `Function.prototype.toString`.
 */
export function unpinSticky(): number {
	const store = window as unknown as {
		__wcagUnpinned?: [HTMLElement, string][];
	};
	const list: [HTMLElement, string][] = [];
	for (const el of Array.from(document.querySelectorAll<HTMLElement>("*"))) {
		if (el.closest("header")) continue;
		const position = getComputedStyle(el).position;
		if (position !== "sticky" && position !== "fixed") continue;
		list.push([el, el.style.position]);
		el.style.position = "static";
	}
	store.__wcagUnpinned = list;
	return list.length;
}

/** Restores whatever `unpinSticky` flattened, between jobs. */
export function restorePinned(): number {
	const store = window as unknown as {
		__wcagUnpinned?: [HTMLElement, string][];
	};
	const list = store.__wcagUnpinned ?? [];
	for (const [el, position] of list) el.style.position = position;
	store.__wcagUnpinned = [];
	return list.length;
}
