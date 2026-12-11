/**
 * The seeded transitions live in their own chunk because they read the
 * built-in token blocks. A change that needs them is queued until that chunk
 * loads; a change that does not still queues behind it, so the paints keep the
 * order the visitor asked for them.
 */
import type { ThemeState } from "~/lib/custom_theme_state";
import type { Mode, SchemeId, StyleId } from "~/lib/themes";

/**
 * The transitions that only exist once theme_update.ts has loaded. That module
 * declares its `seededActions` as this type, so the compiler proves the chunk
 * carries every one of them.
 */
export type SeedActions = {
	setStyle: (state: ThemeState) => ThemeState;
	setScheme: (state: ThemeState, slot?: Mode) => ThemeState;
	copyPalette: (state: ThemeState, mode: Mode, from: SchemeId) => ThemeState;
	copyStyle: (state: ThemeState, from: StyleId) => ThemeState;
};

/**
 * A change to the theme. `now` runs from the current state alone and returns
 * that state unchanged when it cannot finish the change; `seeded` then finishes
 * it with the built-in catalogs. Returning the current state also means the
 * change was rejected, which paints and stores nothing.
 */
export type ThemeUpdate = {
	now: (current: ThemeState) => ThemeState;
	seeded?: (current: ThemeState, seeds: SeedActions) => ThemeState;
};

/** A change only the seeded transitions can finish, such as copying a set. */
export const onlySeeded = (
	seeded: (current: ThemeState, seeds: SeedActions) => ThemeState,
): ThemeUpdate => ({ now: (current) => current, seeded });

/** True when `update` cannot finish without the seeded transitions. */
const needsSeeds = (update: ThemeUpdate, current: ThemeState): boolean =>
	!!update.seeded && update.now(current) === current;

/**
 * Runs `update` from `current`. A set the visitor already has finishes without
 * the seeded transitions, which is why they are passed as possibly absent.
 */
const runUpdate = (
	update: ThemeUpdate,
	current: ThemeState,
	seeds: SeedActions | null,
): ThemeState => {
	const next = update.now(current);
	if (next !== current || !update.seeded) return next;
	return seeds ? update.seeded(current, seeds) : next;
};

/**
 * A change waiting for the seeded transitions. `withoutSeeds` only runs for a
 * job that `needsSeeds` says can finish without them.
 */
export type SeedJob = {
	needsSeeds: () => boolean;
	withSeeds: (seeds: SeedActions) => Promise<boolean>;
	withoutSeeds: () => Promise<boolean>;
	/** Settles when the job runs: true when its change applied, false when dropped or failed. */
	result: Promise<boolean>;
	drop: () => void;
};
/**
 * Wraps a change as a queue job. Every path reads the newest state, because a
 * view transition can run the change after a later one has landed.
 */
export const jobFor = (
	update: ThemeUpdate,
	read: () => ThemeState,
	commit: (next: ThemeState) => boolean | Promise<boolean>,
): SeedJob => {
	let settle!: (applied: boolean) => void;
	const result = new Promise<boolean>((resolve) => {
		settle = resolve;
	});
	const run = (seeds: SeedActions | null) => {
		Promise.resolve(commit(runUpdate(update, read(), seeds))).then(
			(applied) => settle(applied !== false),
			() => settle(false),
		);
		return result;
	};
	return {
		needsSeeds: () => needsSeeds(update, read()),
		withSeeds: (seeds) => run(seeds),
		withoutSeeds: () => run(null),
		result,
		drop: () => settle(false),
	};
};

let seeds: SeedActions | null = null;
let loading: Promise<SeedActions> | null = null;
const queue: SeedJob[] = [];

const flushWithSeeds = (actions: SeedActions) => {
	for (const job of queue.splice(0)) job.withSeeds(actions);
};

/** Runs what never needed the chunk and drops it. A seeded job keeps waiting. */
const flushWithoutSeeds = () => {
	const waiting = queue.splice(0);
	for (const job of waiting) {
		if (job.needsSeeds()) queue.push(job);
		else job.withoutSeeds();
	}
};

/** Drops the queue for a provider that is going away, so its jobs never run. */
export const discardQueue = () => {
	for (const job of queue.splice(0)) job.drop();
};

/** Drops the queue after a failed load, running what never needed the chunk. */
const failQueue = () => {
	for (const job of queue.splice(0)) {
		if (job.needsSeeds()) job.drop();
		else job.withoutSeeds();
	}
};

/** Importing theme_update.ts registers its actions as a side effect. */
const loadSeeds = (): Promise<SeedActions> => {
	if (seeds) return Promise.resolve(seeds);
	if (!loading) {
		loading = import("~/lib/theme_update").then(
			(module) => {
				seeds = module.seededActions;
				loading = null;
				return seeds;
			},
			(error: unknown) => {
				loading = null;
				throw error;
			},
		);
	}
	return loading;
};

/**
 * Runs `job` now, or queues it behind the seeded transitions. `isLive` gates
 * the flush: a chunk that lands after the provider unmounts paints nothing.
 */
export const submit = (
	job: SeedJob,
	isLive: () => boolean,
): Promise<boolean> => {
	if (seeds) {
		if (queue.length) flushWithSeeds(seeds);
		return job.withSeeds(seeds);
	}

	// A change that needs the chunk, and one that arrives while a load is in
	// flight, both wait so nothing overtakes them.
	if (job.needsSeeds() || (queue.length && loading)) {
		queue.push(job);
		void loadSeeds().then(
			(actions) => {
				if (isLive()) flushWithSeeds(actions);
				else job.drop();
			},
			() => {
				if (isLive()) failQueue();
				else job.drop();
			},
		);
		return job.result;
	}

	if (queue.length) flushWithoutSeeds();
	return job.withoutSeeds();
};
