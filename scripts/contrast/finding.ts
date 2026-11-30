export type State = "base" | "hover";

export type Finding = {
	combo: string;
	page: string;
	state: State;
	element: string;
	text: string;
	at: { x: number; y: number };
	fg: string;
	bg: string;
	ratio: number;
	aa: number;
	aaa: number;
	large: boolean;
	note?: string;
};

export type Coverage = Record<string, { pages: number; runs: number }>;

export type Result = {
	findings: Finding[];
	errors: string[];
	notes: string[];
	runs: number;
	coverage: Coverage;
};

export type Progress = { done: number; total: number };

/**
 * One colour pair as the gate counts it: the same text renders in several
 * places per scope and state, and they all fail for the same reason.
 */
export function findingPairKey(finding: Finding): string {
	return [finding.combo, finding.state, finding.fg, finding.bg].join("\u0000");
}

/** Identity of a single reportable finding, used to drop duplicates. */
export function findingKey(finding: Finding): string {
	return [
		finding.combo,
		finding.page,
		finding.state,
		finding.element,
		finding.text,
		finding.fg,
		finding.bg,
	].join("\u0000");
}
