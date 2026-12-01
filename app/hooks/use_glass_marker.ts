import { useCallback, useLayoutEffect, useRef } from "react";
import { glassMarkerVars } from "~/lib/glass_marker";

/** Copies the marker's box onto the scope's own custom properties. */
function writeMarker(scope: HTMLElement, target: HTMLElement) {
	const vars = glassMarkerVars(
		scope.getBoundingClientRect(),
		target.getBoundingClientRect(),
	);
	for (const [name, value] of Object.entries(vars)) {
		scope.style.setProperty(name, value);
	}
}

/** Measures the active control and writes the box to the marker's own scope. */
export function useGlassMarker<T extends HTMLElement>(
	active: React.RefObject<HTMLElement | null>,
	enabled: boolean,
	key: string | null,
) {
	const scopeRef = useRef<T>(null);
	const measure = useCallback(() => {
		const scope = scopeRef.current;
		if (!scope) return;
		const target = active.current;
		if (!target) {
			glassMarkerVars.clear(scope);
			return;
		}
		writeMarker(scope, target);
	}, [active]);

	useLayoutEffect(() => {
		const scope = scopeRef.current;
		if (!enabled || key === null) {
			if (scope) glassMarkerVars.clear(scope);
			return;
		}
		measure();
		if (!scope) return;
		// A webfont swap or a label change moves the active control without
		// resizing its scope, so the control is watched as well.
		const observer = new ResizeObserver(measure);
		observer.observe(scope);
		observer.observe(scope.parentElement ?? scope);
		const target = active.current;
		if (target) observer.observe(target);
		window.addEventListener("resize", measure);
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", measure);
		};
	}, [enabled, key, measure, active]);

	return scopeRef;
}
