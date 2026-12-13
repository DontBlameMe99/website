import { Chrome } from "./chrome";
import {
	type Coverage,
	type Finding,
	findingKey,
	type Progress,
	type Result,
} from "./finding";
import { SCALE, VIEWPORT } from "./geometry";
import { callInPage, FRAME_WAIT, runInPage } from "./inject";
import type { Job } from "./jobs";
import { prepareJob } from "./prepare";
import { finishAnimations } from "./animations";
import { setHover } from "./hover";
import { restorePinned } from "./pinning";
import { scanPage } from "./scan-page";
import type { Scan } from "./scan-types";
import { auditState } from "./tile";

/** Keeps the progress column readable however many jobs a shard owns. */
const PROGRESS_WIDTH = 3;

/** Runs one browser over its share of the jobs and collects what it saw. */
export async function worker(
	baseUrl: string,
	assigned: Job[],
	progress: Progress,
): Promise<Result> {
	const chrome: Chrome = await Chrome.launch(baseUrl, VIEWPORT, SCALE);
	const findings: Finding[] = [];
	const errors: string[] = [];
	const notes: string[] = [];
	const seen = new Set<string>();
	const coverage: Coverage = {};
	let runs = 0;

	const record = (finding: Finding) => {
		const key = findingKey(finding);
		if (seen.has(key)) return;
		seen.add(key);
		findings.push(finding);
	};

	try {
		try {
			await chrome.goto("/");
		} catch (error) {
			errors.push(
				`initial page: ${error instanceof Error ? error.message : String(error)}`,
			);
		}
		for (const job of assigned) {
			const started = performance.now();
			let failed = false;
			const runJob = async () => {
				await prepareJob(chrome, job.combo, job.page, job.accent);

				const baseScan = await chrome.evaluate<Scan>(callInPage(scanPage));
				await auditState(
					chrome,
					baseScan,
					"base",
					job.page,
					job.combo,
					record,
					errors,
					notes,
				);

				await chrome.evaluate(
					runInPage(
						`window.scrollTo(0, 0); await ${FRAME_WAIT}; ${callInPage(
							setHover,
							true,
						)}; await ${FRAME_WAIT}; ${callInPage(
							finishAnimations,
						)}; await ${FRAME_WAIT}`,
					),
				);
				const hoverScan = await chrome.evaluate<Scan>(callInPage(scanPage));
				await auditState(
					chrome,
					hoverScan,
					"hover",
					job.page,
					job.combo,
					record,
					errors,
					notes,
				);

				const measured = baseScan.runs.length + hoverScan.runs.length;
				runs += measured;
				const entry = coverage[job.combo.label] ?? { pages: 0, runs: 0 };
				entry.pages += 1;
				entry.runs += measured;
				coverage[job.combo.label] = entry;
			};
			// A CDP timeout on a slow render is transient under load, so that job
			// gets one retry on a fresh page. Every other error records at once.
			for (let attempt = 0; attempt < 2; attempt++) {
				const errorCount = errors.length;
				const noteCount = notes.length;
				try {
					await runJob();
					failed = false;
					break;
				} catch (error) {
					failed = true;
					const message =
						error instanceof Error ? error.message : String(error);
					if (attempt === 1 || !message.includes("timed out")) {
						errors.push(`${job.combo.label} ${job.page}: ${message}`);
					} else {
						errors.length = errorCount;
						notes.length = noteCount;
					}
				}
			}
			try {
				await chrome.evaluate(callInPage(setHover, false));
			} catch {
				// the browser may already be gone
			}
			try {
				await chrome.evaluate(callInPage(restorePinned));
			} catch {
				// the browser may already be gone
			}
			progress.done++;
			const seconds = ((performance.now() - started) / 1000).toFixed(1);
			const below = findings.filter(
				(item) =>
					item.page === job.page &&
					item.combo === job.combo.label &&
					item.ratio < item.aaa,
			).length;
			console.log(
				`[${String(progress.done).padStart(PROGRESS_WIDTH)}/${progress.total}] ${job.combo.label} ${job.page} ${seconds}s${below ? ` (${below} below AAA)` : ""}${failed ? " (error)" : ""}`,
			);
		}
	} finally {
		await chrome.close();
	}

	return { findings, errors, notes, runs, coverage };
}

/** Merges what the workers saw into one result. */
export function aggregate(results: Result[]): Result {
	const findings = results.flatMap((result) => result.findings);
	const errors = results.flatMap((result) => result.errors);
	const notes = results.flatMap((result) => result.notes);
	const runs = results.reduce((sum, result) => sum + result.runs, 0);
	const coverage: Coverage = {};
	for (const result of results) {
		for (const [label, value] of Object.entries(result.coverage)) {
			const entry = coverage[label] ?? { pages: 0, runs: 0 };
			entry.pages += value.pages;
			entry.runs += value.runs;
			coverage[label] = entry;
		}
	}
	return { findings, errors, notes, runs, coverage };
}
