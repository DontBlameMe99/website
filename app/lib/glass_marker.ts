/** The custom properties the marker reads, in the order it clears them. */
const MARKER_PROPERTIES = [
	"--marker-left",
	"--marker-top",
	"--marker-width",
	"--marker-height",
	"--marker-opacity",
] as const;

type MarkerProperty = (typeof MARKER_PROPERTIES)[number];

type Rect = { left: number; top: number; width: number; height: number };

type MarkerVars = Record<MarkerProperty, string>;

/** A length in the unit the custom properties declare, px. */
function px(value: number): string {
	return `${value}px`;
}

/** Position the marker in the coordinate space of its scope. */
export function glassMarkerVars(scope: Rect, active: Rect): MarkerVars {
	return {
		"--marker-left": px(active.left - scope.left),
		"--marker-top": px(active.top - scope.top),
		"--marker-width": px(active.width),
		"--marker-height": px(active.height),
		"--marker-opacity": "1",
	};
}

glassMarkerVars.clear = (element: HTMLElement) => {
	for (const name of MARKER_PROPERTIES) element.style.removeProperty(name);
};
