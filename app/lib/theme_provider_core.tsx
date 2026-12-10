import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EMPTY_CUSTOM, type ThemeState } from "~/lib/custom_theme_state";
import { createThemeCommands } from "~/lib/theme_commands";
import { ThemeContext, type ThemeContextValue } from "~/lib/theme_context";
import {
	applyTheme,
	paintedByBootScript,
	syncChromeColor,
} from "~/lib/theme_dom";
import { ensureThemeCss, themeCssReady } from "~/lib/style_css";
import {
	discardQueue,
	jobFor,
	submit,
	type ThemeUpdate,
} from "~/lib/theme_seed_queue";
import { storedMode, storedState, writeState } from "~/lib/theme_storage";
import { setMode } from "~/lib/theme_update_core";
import { DEFAULT_PREFS, STORAGE_KEYS, schemeForMode } from "~/lib/themes";

/**
 * The defaults, so the first client render matches the prerendered markup. The
 * boot script has already painted the saved theme; the mount effect adopts it.
 */
const defaultState = (): ThemeState => ({
	prefs: DEFAULT_PREFS,
	custom: EMPTY_CUSTOM,
});

/** The keys another tab writes; anything else is not this provider's business. */
const THEME_KEYS = new Set<string>(Object.values(STORAGE_KEYS));

export function ThemeProvider({ children }: { children: React.ReactNode }) {
	const [state, setState] = useState<ThemeState>(defaultState);
	const latest = useRef(state);
	const active = useRef(true);
	type ThemeJob = {
		next: ThemeState;
		kind: "commit" | "adopt" | "mount";
		revertTo?: ThemeState;
		/** OS-preference jobs recheck the stored-mode pin when they execute. */
		osOnly?: boolean;
		settle?: (applied: boolean) => void;
	};
	const queue = useRef<ThemeJob[]>([]);
	const draining = useRef(false);
	const painted = useRef(state);

	/**
	 * The one gate every theme change passes, serialized through a queue so
	 * completions paint in click order. Commit jobs persist on success and
	 * revert latest to the last painted state on failure. Adoption jobs
	 * (storage, OS preference) never persist; on failure they leave the
	 * painted state alone instead of painting over a failed import. Mount
	 * jobs paint even on failure, because the boot script already painted
	 * that state. The already-ready fast path stays synchronous for view
	 * transitions.
	 */
	const applyWhenReady = useCallback(
		(
			next: ThemeState,
			opts: { kind: ThemeJob["kind"]; revertTo?: ThemeState; osOnly?: boolean },
		): Promise<boolean> => {
			latest.current = next;
			const applyPainted = (job: ThemeJob) => {
				applyTheme(job.next);
				painted.current = job.next;
				if (job.kind === "commit") writeState(job.next);
				setState(job.next);
			};
			if (
				!draining.current &&
				queue.current.length === 0 &&
				themeCssReady(next)
			) {
				applyPainted({ next, kind: opts.kind });
				return Promise.resolve(true);
			}
			let settle!: (applied: boolean) => void;
			const result = new Promise<boolean>((resolve) => {
				settle = resolve;
			});
			queue.current.push({
				next,
				kind: opts.kind,
				revertTo: opts.revertTo,
				osOnly: opts.osOnly,
				settle,
			});
			if (draining.current) return result;
			draining.current = true;
			void (async () => {
				while (queue.current.length) {
					if (!active.current) {
						for (const job of queue.current.splice(0)) job.settle?.(false);
						break;
					}
					const job = queue.current.shift() as ThemeJob;
					if (job.osOnly && storedMode()) {
						job.settle?.(false);
						if (latest.current === job.next && queue.current.length === 0) {
							latest.current = painted.current;
						}
						continue;
					}
					const ok =
						themeCssReady(job.next) || (await ensureThemeCss(job.next));
					if (!active.current) {
						job.settle?.(false);
						for (const rest of queue.current.splice(0)) rest.settle?.(false);
						break;
					}
					if (ok) {
						applyPainted(job);
						job.settle?.(true);
					} else if (job.kind === "mount") {
						applyPainted(job);
						job.settle?.(true);
					} else {
						job.settle?.(false);
						if (latest.current === job.next && queue.current.length === 0) {
							latest.current = painted.current;
						}
					}
				}
				draining.current = false;
			})();
			return result;
		},
		[],
	);

	useEffect(() => {
		// The boot script has already painted the saved theme, so adopting it here
		// must not repaint. Two things can still differ: the browser chrome color,
		// which the script does not write, and the OS preference, if it flipped
		// between that first paint and this effect.
		const next = storedState();
		latest.current = next;
		setState(next);
		if (paintedByBootScript(next)) {
			syncChromeColor();
			painted.current = next;
			// The boot script already inserted the saved style's sheet.
			void ensureThemeCss(next);
		} else {
			applyWhenReady(next, { kind: "mount" });
		}
	}, [applyWhenReady]);

	useEffect(() => {
		// Two things change the theme from outside a click: the OS flipping its
		// preference, and another tab saving a choice. Adopt either, and save
		// nothing back, so a pinned brightness stays pinned.
		const adoptStored = () => {
			const next = storedState();
			applyWhenReady(next, { kind: "adopt" });
		};
		const onStorage = (event: StorageEvent) => {
			if (event.key && !THEME_KEYS.has(event.key)) return;
			adoptStored();
		};
		// The OS only decides brightness, and only while nothing is pinned: a
		// visitor whose storage is blocked keeps the style and palette they
		// picked for this page.
		const onPreference = (event: MediaQueryListEvent) => {
			if (storedMode()) return;
			const next = setMode(latest.current, event.matches ? "light" : "dark");
			applyWhenReady(next, { kind: "adopt", osOnly: true });
		};
		const preference = window.matchMedia("(prefers-color-scheme: light)");
		preference.addEventListener("change", onPreference);
		window.addEventListener("storage", onStorage);
		return () => {
			preference.removeEventListener("change", onPreference);
			window.removeEventListener("storage", onStorage);
		};
	}, [applyWhenReady]);

	useEffect(() => {
		active.current = true;
		return () => {
			active.current = false;
			for (const job of queue.current.splice(0)) job.settle?.(false);
			// The queue is module scope, so a provider that unmounts must take its
			// own pending changes with it.
			discardQueue();
		};
	}, []);

	/**
	 * Applies and persists in one step, so a view transition sees the new paint.
	 * The update reads the newest state, not this render's: the header calls it
	 * from the view transition's async callback.
	 */
	const commit = useCallback(
		(update: ThemeUpdate): Promise<boolean> =>
			submit(
				jobFor(
					update,
					() => latest.current,
					(next) => {
						// A rejected or unchanged update must not repaint or write storage.
						if (next === latest.current) return true;
						const previous = latest.current;
						return applyWhenReady(next, { kind: "commit", revertTo: previous });
					},
				),
				() => active.current,
			),
		[applyWhenReady],
	);

	const value = useMemo<ThemeContextValue>(() => {
		const { prefs, custom } = state;

		return {
			...prefs,
			scheme: schemeForMode(prefs.mode, prefs.darkScheme, prefs.lightScheme),
			custom,
			...createThemeCommands(commit, () => latest.current),
		};
	}, [state, commit]);

	return (
		<ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
	);
}
