import { postSlugs } from "../../app/content/posts/slugs";
import { PAGES } from "../../app/lib/site";
import { ACCENT_HUES, SCHEMES, STYLES } from "../../app/lib/themes";
import type { Plan, PlanCombo } from "./plan-types";

export const ALL_SCHEMES = SCHEMES.map((scheme) => scheme.id);
export const ALL_STYLES = STYLES.map((style) => style.id);
export const ALL_ROUTES = [
	...PAGES,
	"/404",
	...postSlugs.map((slug) => `/blog/${slug}`),
];
export const ALL_COMBOS: PlanCombo[] = ALL_SCHEMES.flatMap((scheme) =>
	ALL_STYLES.map((style) => ({ scheme, style })),
);

const IGNORED = [
	/^\.agents\//u,
	/^\.github\//u,
	/^README\.md$/u,
	/^biome\.json$/u,
	/^flake\./u,
	/^\.gitignore$/u,
	/^\.envrc$/u,
	/^t3\.json$/u,
	/^vercel\.json$/u,
	/^scripts\//u,
	/^app\/__tests__\//u,
	/^public\/fonts\//u,
	/^public\/images\//u,
	/^public\/posts\//u,
];

const VISUAL = [
	/^app\//u,
	/^package\.json$/u,
	/^bun\.lock$/u,
	/^vite\.config\.ts$/u,
	/^react-router\.config\.ts$/u,
	/^tsconfig\.json$/u,
	/^postcss\.config/u,
];

/** The changed files that can move a pixel the audit measures. */
export function visualFiles(files: string[]): string[] {
	return files.filter(
		(file) =>
			VISUAL.some((pattern) => pattern.test(file)) &&
			!IGNORED.some((pattern) => pattern.test(file)),
	);
}

export function fullPlan(reason: string): Plan {
	return {
		skipped: false,
		full: true,
		reason,
		summary: reason,
		combos: ALL_COMBOS,
		routes: ALL_ROUTES,
		accents: [...ACCENT_HUES],
	};
}

export function skipPlan(reason: string): Plan {
	return {
		skipped: true,
		full: false,
		reason,
		summary: reason,
		combos: [],
		routes: [],
		accents: [],
	};
}
