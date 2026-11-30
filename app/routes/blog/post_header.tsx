import { Clock, Type } from "lucide-react";
import { Link } from "react-router";
import { formatDate, type Post } from "~/lib/posts";

/** The masthead of one post: when it went up, its title, and its counts. */
export function PostHeader({ post }: { post: Post }) {
	return (
		<header className="nb-line-t pt-4 page-window">
			<div className="flex items-baseline justify-between gap-6">
				<span className="nb-chip nb-accent uppercase tracking-[0.1em]">
					Post
				</span>
				<span className="flex items-center gap-3">
					<time
						dateTime={post.date}
						className="text-meta uppercase tracking-[0.12em]"
					>
						{formatDate(post.date)}
					</time>
				</span>
			</div>

			<h1 className="mt-12 max-w-[24ch] text-page-title text-text">
				{post.title}
			</h1>

			<div className="mt-7 flex flex-wrap items-center gap-2">
				<span className="nb-chip text-subtext0">
					<Clock aria-hidden="true" className="size-3" />
					{post.minutes} min read
				</span>
				<span className="nb-chip text-subtext0">
					<Type aria-hidden="true" className="size-3" />
					{post.words.toLocaleString("en-US")} words
				</span>
				{post.tags.map((tag) => (
					<Link
						key={tag}
						to={`/blog?tag=${encodeURIComponent(tag)}`}
						prefetch="intent"
						className="nb-chip text-subtext0 transition-colors hover:bg-accent hover:text-on-accent"
					>
						#{tag}
					</Link>
				))}
			</div>
		</header>
	);
}
