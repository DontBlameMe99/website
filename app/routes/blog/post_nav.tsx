import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router";

/** The two posts either side of this one in the reading order. */
export function PostNav({
	previous,
	next,
}: {
	previous?: { slug: string; title: string };
	next?: { slug: string; title: string };
}) {
	return (
		<nav aria-label="More posts" className="mt-20 grid gap-6 sm:grid-cols-2">
			{previous ? (
				<Link
					to={`/blog/${previous.slug}`}
					prefetch="intent"
					className="nb-panel nb-lift group flex flex-col gap-3 p-5"
				>
					<span className="inline-flex items-center gap-2 text-label text-subtext0">
						<ArrowLeft className="icon-nudge-left size-3" />
						Older
					</span>
					<span className="text-sm font-bold leading-snug text-text group-hover:text-accent">
						{previous.title}
					</span>
				</Link>
			) : (
				<span className="hidden sm:block" />
			)}
			{next ? (
				<Link
					to={`/blog/${next.slug}`}
					prefetch="intent"
					className="nb-panel nb-lift group flex flex-col items-end gap-3 p-5 text-right"
				>
					<span className="inline-flex items-center gap-2 text-label text-subtext0">
						Newer
						<ArrowRight className="icon-nudge size-3" />
					</span>
					<span className="text-sm font-bold leading-snug text-text group-hover:text-accent">
						{next.title}
					</span>
				</Link>
			) : null}
		</nav>
	);
}
