import type { Progress, Result } from "./finding";
import type { Job } from "./jobs";
import { aggregate, worker } from "./run";

export type { Coverage, Finding, Progress, Result, State } from "./finding";
export { VIEWPORT } from "./geometry";

/**
 * Fans the jobs out over `workers` browsers, round robin: each worker takes
 * every nth job, so one slow style is spread over all of them instead of
 * leaving the others idle at the end.
 */
export async function runAudit(
	baseUrl: string,
	jobs: Job[],
	workers: number,
): Promise<Result> {
	const progress: Progress = { done: 0, total: jobs.length };
	const results = await Promise.all(
		Array.from({ length: workers }, (_, index) =>
			worker(
				baseUrl,
				jobs.filter((_, jobIndex) => jobIndex % workers === index),
				progress,
			),
		),
	);
	return aggregate(results);
}
