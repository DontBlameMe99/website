import { type ReactNode, useEffect, useLayoutEffect, useState } from "react";
import { cn } from "~/lib/utils";

/**
 * Animates a panel open and closed with the grid-template-rows trick, so
 * content height never needs measuring. The panel stays mounted for
 * aria-controls, gets `hidden` once closed, and is inert while closing so
 * its links leave the tab order before they leave the layout. A timer, not
 * requestAnimationFrame, flips the open state, so the panel still opens in
 * a hidden tab where animation frames are paused.
 */
const OPEN_DELAY_MS = 30;
// Matches the 250ms grid-rows transition below, plus a frame to settle.
const CLOSE_DELAY_MS = 270;

const useIsomorphicLayoutEffect =
	typeof window === "undefined" ? useEffect : useLayoutEffect;

export function usePrefersReducedMotion(): boolean {
	const [reduced, setReduced] = useState(false);
	useIsomorphicLayoutEffect(() => {
		const query = window.matchMedia("(prefers-reduced-motion: reduce)");
		setReduced(query.matches);
		const onChange = () => setReduced(query.matches);
		query.addEventListener("change", onChange);
		return () => query.removeEventListener("change", onChange);
	}, []);
	return reduced;
}

export function ExpandRegion({
	open,
	id,
	labelledBy,
	children,
}: {
	open: boolean;
	id?: string;
	labelledBy?: string;
	children: ReactNode;
}) {
	const [settled, setSettled] = useState(open);
	const [shown, setShown] = useState(open);

	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setSettled(open);
			setShown(open);
			return;
		}
		if (open) {
			setSettled(true);
			const timer = window.setTimeout(() => setShown(true), OPEN_DELAY_MS);
			return () => window.clearTimeout(timer);
		}
		setShown(false);
		const timer = window.setTimeout(() => setSettled(false), CLOSE_DELAY_MS);
		return () => window.clearTimeout(timer);
	}, [open]);

	return (
		<section
			id={id}
			aria-labelledby={labelledBy}
			hidden={!settled}
			className={cn(
				"expand-region grid transition-[grid-template-rows] duration-[250ms] ease-out motion-reduce:transition-none",
				shown ? "[grid-template-rows:1fr]" : "[grid-template-rows:0fr]",
			)}
		>
			<div
				className={cn(
					"min-h-0 overflow-hidden transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
					shown
						? "translate-y-0 opacity-100 [transition-delay:60ms]"
						: "translate-y-1.5 opacity-0",
				)}
				inert={!shown}
			>
				{children}
			</div>
		</section>
	);
}
