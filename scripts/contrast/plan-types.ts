export type PlanCombo = { scheme: string; style: string };

export type Plan = {
	skipped: boolean;
	full: boolean;
	reason: string;
	summary: string;
	combos: PlanCombo[];
	routes: string[];
	/** Accent hues to sweep on /theme. The default accent is already a route. */
	accents: string[];
};
