import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { type Post, posts } from "~/lib/posts";

/** The search, tag and sort state of the index, plus the list it selects. */
export type BlogFilters = {
	query: string;
	tag: string | null;
	newestFirst: boolean;
	/** The posts that survived the filter, in the chosen order. */
	filtered: Post[];
	setQuery: (value: string) => void;
	clearQuery: () => void;
	clearTag: () => void;
	toggleSort: () => void;
	toggleTag: (value: string) => void;
	reset: () => void;
};

/**
 * The whole filter lives in the URL, so a narrowed index survives a reload and
 * can be linked to.
 */
export function useBlogFilters(): BlogFilters {
	const [params, setParams] = useSearchParams();
	const query = params.get("q") ?? "";
	const tag = params.get("tag");
	const newestFirst = params.get("sort") !== "old";

	const update = (changes: Record<string, string | null>, replace = false) => {
		const next = new URLSearchParams(params);
		for (const [key, value] of Object.entries(changes)) {
			if (value) next.set(key, value);
			else next.delete(key);
		}
		setParams(next, { replace, preventScrollReset: true });
	};

	const filtered = useMemo(() => {
		const needle = query.trim().toLowerCase();
		const list = posts.filter((post) => {
			const matchesTag = !tag || post.tags.includes(tag);
			const matchesQuery =
				!needle ||
				post.title.toLowerCase().includes(needle) ||
				post.tags.some((value) => value.includes(needle));
			return matchesTag && matchesQuery;
		});
		return newestFirst ? list : [...list].reverse();
	}, [query, tag, newestFirst]);

	// The two toggles read the address bar rather than the params above, so a
	// stale render cannot flip the same value twice.
	const toggleSort = () => {
		const current = new URLSearchParams(location.search);
		update({ sort: current.get("sort") === "old" ? null : "old" });
	};

	const toggleTag = (value: string) => {
		const current = new URLSearchParams(location.search);
		update({ tag: current.get("tag") === value ? null : value });
	};

	return {
		query,
		tag,
		newestFirst,
		filtered,
		setQuery: (value) => update({ q: value }, true),
		clearQuery: () => update({ q: null }),
		clearTag: () => update({ tag: null }),
		toggleSort,
		toggleTag,
		reset: () => setParams(new URLSearchParams(), { preventScrollReset: true }),
	};
}
