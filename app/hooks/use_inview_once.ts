import { useEffect, useRef, useState } from "react";

/**
 * Reports true once the element has entered the viewport, and stays true.
 * Reduced-motion visitors and browsers without IntersectionObserver get true
 * on mount, so content never waits on an animation they asked to skip.
 */
export function useInViewOnce<T extends Element>(threshold = 0.15) {
	const ref = useRef<T>(null);
	const [inView, setInView] = useState(false);
	useEffect(() => {
		if (inView) return;
		if (
			typeof IntersectionObserver === "undefined" ||
			window.matchMedia("(prefers-reduced-motion: reduce)").matches
		) {
			setInView(true);
			return;
		}
		const el = ref.current;
		if (!el) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setInView(true);
					observer.disconnect();
				}
			},
			{ threshold },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, [inView, threshold]);
	return { ref, inView };
}
