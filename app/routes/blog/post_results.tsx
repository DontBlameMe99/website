import { Clock } from "lucide-react";
import { Link } from "react-router";
import { formatDate, type Post } from "~/lib/posts";

/** The posts the filter kept, or the way back out of an empty filter. */
export function PostResults({
	posts,
	onReset,
}: {
	posts: Post[];
	onReset: () => void;
}) {
	if (!posts.length)
		return (
			<div className="mt-12 nb-panel p-8">
				<p className="text-sm text-subtext0">Nothing matches that filter.</p>
				<button
					type="button"
					onClick={onReset}
					className="nb-button nb-accent mt-4"
				>
					Reset it
				</button>
			</div>
		);
	return (
		// The grid display drops the list semantics Safari keeps for a plain
		// list, so the role puts the item count back.
		// biome-ignore lint/a11y/noRedundantRoles: Safari drops the list role on a grid
		<ul role="list" className="relative mt-10 grid gap-6 sm:grid-cols-2">
			{posts.map((post) => (
				<li
					key={post.slug}
					className="list-in flex"
					data-title={post.title}
					data-tags={post.tags.join(" ")}
					data-order={post.order}
				>
					{/* The article is the card; every style hangs its chrome on the
					    link's first row, so the link keeps its own children. */}
					<article className="flex h-full w-full">
						<Link
							to={`/blog/${post.slug}`}
							prefetch="intent"
							className="nb-panel nb-lift group flex h-full w-full flex-col p-6"
						>
							<div className="flex flex-col items-start gap-2 sm:flex-row sm:items-start sm:gap-4">
								<h2 className="text-xl font-bold leading-[1.1] tracking-[-0.02em] text-text transition-colors group-hover:text-accent">
									{post.title}
								</h2>
								<span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-label text-subtext0">
									<Clock aria-hidden="true" className="size-3" />
									{post.minutes} min
								</span>
							</div>
							<div className="mt-auto flex items-baseline justify-between gap-4 nb-line-t pt-3 text-meta">
								<time
									dateTime={post.date}
									className="shrink-0 whitespace-nowrap"
								>
									{formatDate(post.date)}
								</time>
								<span className="text-right">
									{post.tags.map((value) => `#${value}`).join(" ")}
								</span>
							</div>
						</Link>
					</article>
				</li>
			))}
		</ul>
	);
}
