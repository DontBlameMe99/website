import { ArrowDownWideNarrow, Search, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { cn } from "~/lib/utils";

/**
 * Holds the count announcement back until typing pauses: a live region that
 * fires on every keystroke queues a sentence per character.
 */
function useSettledAnnouncement(message: string): string {
	const [settled, setSettled] = useState(message);

	useEffect(() => {
		const timer = window.setTimeout(() => setSettled(message), 500);
		return () => window.clearTimeout(timer);
	}, [message]);

	return settled;
}

/** The search field, the count of what it kept, and the sort toggle. */
export function BlogToolbar({
	query,
	count,
	total,
	newestFirst,
	onQuery,
	onClearQuery,
	onToggleSort,
}: {
	query: string;
	count: number;
	total: number;
	newestFirst: boolean;
	onQuery: (value: string) => void;
	onClearQuery: () => void;
	onToggleSort: () => void;
}) {
	const fieldId = useId();
	const announcement = useSettledAnnouncement(
		`Showing ${count} of ${total} posts`,
	);

	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div className="search-field nb-input flex w-full items-center gap-2 sm:max-w-sm">
				<Search aria-hidden="true" className="size-4 shrink-0 text-subtext0" />
				<label htmlFor={fieldId} className="sr-only">
					Filter posts by title or tag
				</label>
				<input
					id={fieldId}
					type="search"
					value={query}
					onChange={(event) => onQuery(event.target.value)}
					placeholder="Filter by title or tag"
					className="min-h-6 w-full bg-transparent"
				/>
				<button
					type="button"
					onClick={onClearQuery}
					aria-label="Clear filter"
					disabled={!query}
					tabIndex={query ? 0 : -1}
					className={cn(
						"grid size-6 shrink-0 place-items-center text-subtext0 transition hover:rotate-90 hover:text-text",
						!query && "pointer-events-none opacity-0",
					)}
				>
					<X aria-hidden="true" className="size-3.5" />
				</button>
			</div>

			<div className="flex items-center gap-4">
				<span className="min-w-14 text-right text-meta tabular-nums">
					<span className="sr-only">Showing </span>
					<span key={count} className="count-in inline-block">
						{count}
					</span>
					<span aria-hidden="true"> / {total}</span>
					<span className="sr-only"> of {total} posts</span>
				</span>
				<span role="status" className="sr-only">
					{announcement}
				</span>
				<button
					type="button"
					onClick={onToggleSort}
					aria-label={newestFirst ? "Newest first" : "Oldest first"}
					className="inline-flex items-center gap-1.5 whitespace-nowrap"
				>
					<ArrowDownWideNarrow
						className={cn(
							"size-3.5 transition-transform duration-[var(--motion-hover)]",
							!newestFirst && "rotate-180",
						)}
					/>
					{newestFirst ? "Newest" : "Oldest"}
				</button>
			</div>
		</div>
	);
}
