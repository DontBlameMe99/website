import { useEffect, useRef } from "react";
import { watchFrames } from "~/hooks/frame_watch";
import { cn } from "~/lib/utils";

function supportsScrollTimeline() {
	return (
		typeof CSS !== "undefined" &&
		CSS.supports("animation-timeline: scroll()") &&
		CSS.supports("animation-range: 0 100%")
	);
}

/** How far down the document the viewport sits, from 0 to 1. */
function readProgress(): number {
	const root = document.documentElement;
	const range = root.scrollHeight - root.clientHeight;
	return range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
}

/**
 * Reading progress: a single hairline. CSS drives it from the root scroll
 * timeline when the browser supports scroll-driven animations. Older browsers
 * get the same values through a rAF-throttled listener.
 */
export function ScrollProgress({ className }: { className?: string }) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element || supportsScrollTimeline()) return;

		return watchFrames(
			() => {
				const progress = readProgress();
				element.style.setProperty("--progress", String(progress));
				element.style.transform = `scaleX(${progress})`;
			},
			{ observe: document.body },
		);
	}, []);

	return (
		<div
			ref={ref}
			aria-hidden="true"
			className={cn("scroll-progress", className)}
		/>
	);
}
