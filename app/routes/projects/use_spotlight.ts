import { useEffect, useRef } from "react";

/**
 * Keeps the pointer position in percent, so a style can paint a sheen under it.
 * One frame at a time, and the last position wins.
 */
export function useSpotlight() {
	const frame = useRef(0);

	useEffect(() => () => cancelAnimationFrame(frame.current), []);

	const onPointerMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
		const element = event.currentTarget;
		const { clientX, clientY } = event;
		if (frame.current) return;
		frame.current = requestAnimationFrame(() => {
			frame.current = 0;
			const rect = element.getBoundingClientRect();
			element.style.setProperty(
				"--spot-x",
				`${((clientX - rect.left) / rect.width) * 100}%`,
			);
			element.style.setProperty(
				"--spot-y",
				`${((clientY - rect.top) / rect.height) * 100}%`,
			);
		});
	};

	return { onPointerMove };
}
