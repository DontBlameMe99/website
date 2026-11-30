import { readFileSync } from "node:fs";
import { ACCENT_HUES } from "../../app/lib/themes";
import { cssBlocks } from "./plan-css";
import { changedFiles, changedLines } from "./plan-diff";
import {
	ALL_COMBOS,
	ALL_ROUTES,
	ALL_SCHEMES,
	ALL_STYLES,
	fullPlan,
	skipPlan,
	visualFiles,
} from "./plan-matrix";
import { routesFor } from "./plan-routes";
import type { Plan, PlanCombo } from "./plan-types";

export { fullPlan } from "./plan-matrix";
export type { Plan, PlanCombo } from "./plan-types";

/**
 * Maps the changed files to the color axes and routes they can affect. A post
 * edit audits its own route in every theme. A palette edit audits that palette
 * on every route. A docs or workflow edit audits nothing. Anything shared, or
 * anything the mapper does not recognize, falls back to the full matrix.
 */
export function planFor({
	base,
	fullRun,
}: {
	base?: string;
	fullRun?: boolean;
}): Plan {
	if (fullRun) return fullPlan("a push to the default branch");
	if (!base) return fullPlan("no base commit was provided");

	const files = changedFiles(base);
	if (files === null)
		return fullPlan(
			"the base commit could not be read, so every surface is audited",
		);
	if (files.length === 0) return skipPlan("No files changed.");

	const visual = visualFiles(files);
	if (visual.length === 0) return skipPlan("No rendered files changed.");

	const combos = new Set<string>();
	const accents = new Set<string>();
	const routes = new Set<string>();
	let everyCombo = false;
	let everyRoute = false;
	let everyAccent = false;
	let css = false;
	let palette = false;

	const add = (scheme: string, style: string) => {
		combos.add(`${scheme}/${style}`);
	};
	const addScheme = (scheme: string) => {
		for (const style of ALL_STYLES) add(scheme, style);
	};
	const addStyle = (style: string) => {
		for (const scheme of ALL_SCHEMES) add(scheme, style);
	};

	for (const file of visual) {
		if (file === "app/app.css") {
			css = true;
			const changed = changedLines(base, file);
			if (!changed || changed.lines.length === 0 || changed.deletion) {
				everyCombo = everyAccent = true;
				continue;
			}
			const blocks = cssBlocks(readFileSync(file, "utf8"));
			for (const line of changed.lines) {
				const block = blocks.find(
					(item) => line >= item.start && line <= item.end,
				);
				if (!block || block.global) {
					everyCombo = everyAccent = true;
					continue;
				}
				for (const id of block.schemes) {
					addScheme(id);
					palette = true;
				}
				for (const id of block.styles) {
					addStyle(id);
					palette = true;
				}
				for (const id of block.accents) {
					// An accent is used as text and as a fill across every
					// combination, so its theme page is the surface to check.
					everyCombo = true;
					accents.add(id);
					routes.add("/theme");
				}
			}
			continue;
		}

		if (file === "app/lib/themes.ts") {
			everyCombo = everyRoute = everyAccent = true;
			continue;
		}

		const chosen = routesFor(file);
		if (chosen === "all") {
			everyRoute = true;
			everyCombo = everyAccent = true;
		} else {
			for (const route of chosen) routes.add(route);
			// A page renders in every theme, so its change reaches every combo.
			everyCombo = true;
			if (chosen.includes("/theme")) everyAccent = true;
		}
	}

	if (css) {
		everyRoute = true;
		if (palette) everyAccent = true;
	}
	if (!combos.size && !everyCombo) everyCombo = true;
	if (!routes.size) everyRoute = true;

	const resolvedCombos: PlanCombo[] = everyCombo
		? ALL_COMBOS
		: [...combos].map((key) => {
				const [scheme, style] = key.split("/");
				return { scheme, style };
			});
	const resolvedRoutes = everyRoute ? ALL_ROUTES : [...routes];
	const resolvedAccents = everyAccent ? [...ACCENT_HUES] : [...accents];
	const schemes = new Set(resolvedCombos.map((combo) => combo.scheme));
	const styles = new Set(resolvedCombos.map((combo) => combo.style));

	const isFull =
		resolvedCombos.length === ALL_COMBOS.length &&
		resolvedRoutes.length === ALL_ROUTES.length &&
		resolvedAccents.length === ACCENT_HUES.length;

	return {
		skipped: false,
		full: isFull,
		reason: "",
		summary: [
			`${schemes.size}/${ALL_SCHEMES.length} schemes`,
			`${styles.size}/${ALL_STYLES.length} styles`,
			`${resolvedRoutes.length}/${ALL_ROUTES.length} routes`,
			resolvedAccents.length
				? `${resolvedAccents.length} accent${resolvedAccents.length === 1 ? "" : "s"} on /theme`
				: "no accent sweep",
		].join(", "),
		combos: resolvedCombos,
		routes: resolvedRoutes,
		accents: resolvedAccents,
	};
}
