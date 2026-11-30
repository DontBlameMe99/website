import { useLayoutEffect, useRef, useState } from "react";

/** The box the material style slides behind the selected chip. */
type FilterPill = {
	x: number;
	y: number;
	width: number;
	height: number;
};

const HIDDEN: FilterPill = { x: 0, y: 0, width: 0, height: 0 };

/**
 * The material style paints one pill behind the selected chip, which means the
 * row has to be measured whenever the selection or the viewport changes.
 */
export function useFilterPill(material: boolean, selected: string) {
	const rowRef = useRef<HTMLDivElement>(null);
	const [pill, setPill] = useState<FilterPill>(HIDDEN);

	useLayoutEffect(() => {
		if (!material) return;

		const measure = () => {
			const row = rowRef.current;
			if (!row) return;
			const button = row.querySelector(
				`button[data-filter="${selected}"]`,
			) as HTMLButtonElement | null;
			if (!button) return;
			const rowBox = row.getBoundingClientRect();
			const buttonBox = button.getBoundingClientRect();
			setPill({
				x: buttonBox.left - rowBox.left,
				y: buttonBox.top - rowBox.top,
				width: buttonBox.width,
				height: buttonBox.height,
			});
		};

		measure();
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, [material, selected]);

	return { rowRef, pill };
}
