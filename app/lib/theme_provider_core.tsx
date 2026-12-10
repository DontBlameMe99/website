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
	const owedFor = useRef<ThemeState | null>(null);
	const pendingCommits = useRef<Set<ThemeState>>(new Set());

	/**
	 * The one gate every theme change passes: paint only once the style and
	 * scheme sheets are in. A click owes a storage write; an adoption from
	 * storage or the OS clears or keeps that debt instead of erasing a
	 * pending selection, and the newest completion applies the newest state.
	 * A failed click reverts to the state it started from and stores nothing.
	 */
	const applyWhenReady = useCallback(
		(
			next: ThemeState,
			opts: { owed: "set" | "clear" | "keep"; revertTo?: ThemeState },
		) => {
			latest.current = next;
			latest.current = next;
			if (opts.owed === "set") {
				owedFor.current = next;
				pendingCommits.current.add(next);
			}
			if (opts.owed === "clear") {
				owedFor.current = null;
				pendingCommits.current.clear();
			}
			const applyLatest = () => {
				const current = latest.current;
				applyTheme(current);
				if (owedFor.current) {
					writeState(current);
					owedFor.current = null;
				}
				setState(current);
			};
			if (themeCssReady(next)) {
				applyLatest();
				pendingCommits.current.delete(next);
				return;
			}
			void ensureThemeCss(next).then((ok) => {
				pendingCommits.current.delete(next);
				if (!ok) {
					if (opts.revertTo) {
						if (latest.current === next) {
							latest.current = opts.revertTo;
							// The failed click no longer owes a write. An earlier
							// click still in flight keeps its debt.
							owedFor.current = pendingCommits.current.has(opts.revertTo)
								? opts.revertTo
								: null;
						}
					} else {
						applyLatest();
					}
					return;
				}
				// Superseded completions stay quiet: the newer change's own
				// completion applies the newest state and persists if owed.
				if (latest.current === next) applyLatest();
			});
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
			// The boot script already inserted the saved style's sheet.
			void ensureThemeCss(next);
		} else {
			applyWhenReady(next, { owed: "clear" });
		}
	}, [applyWhenReady]);

	useEffect(() => {
		// Two things change the theme from outside a click: the OS flipping its
		// preference, and another tab saving a choice. Adopt either, and save
		// nothing back, so a pinned brightness stays pinned.
		const adoptStored = () => {
			const next = storedState();
			applyWhenReady(next, { owed: "clear" });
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
			applyWhenReady(next, { owed: "keep" });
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
		(update: ThemeUpdate) => {
			submit(
				jobFor(
					update,
					() => latest.current,
					(next) => {
						// A rejected or unchanged update must not repaint or write storage.
						if (next === latest.current) return;
						const previous = latest.current;
						applyWhenReady(next, { owed: "set", revertTo: previous });
					},
				),
				() => active.current,
			);
		},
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
