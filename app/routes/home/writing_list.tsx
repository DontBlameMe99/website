import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { SectionLabel } from "~/components/layout/page_header";
import { formatDate, posts } from "~/lib/posts";

/** The newest six posts, ruled like a table of contents. */
export function WritingList() {
	return (
		<section>
			<div className="flex items-baseline justify-between">
				<SectionLabel as="h2">Writing</SectionLabel>
				<Link
					to="/blog"
					prefetch="intent"
					className="inline-flex min-h-6 items-center gap-1 py-1 text-meta uppercase tracking-[0.12em] hover:text-accent"
				>
					All {posts.length}
					<ArrowRight aria-hidden="true" className="icon-nudge size-3" />
				</Link>
			</div>

			<ul>
				{posts.slice(0, 6).map((post) => (
					<li key={post.slug} className="nb-line-b">
						<Link
							to={`/blog/${post.slug}`}
							prefetch="intent"
							className="group grid gap-x-4 gap-y-1 py-5 sm:grid-cols-[minmax(0,1fr)_7rem]"
						>
							<span className="min-w-0">
								<span className="-mx-2 -my-0.5 block px-2 py-0.5 text-[1.0625rem] font-bold leading-snug tracking-[-0.02em] text-text transition-colors group-hover:bg-accent group-hover:text-on-accent">
									{post.title}
								</span>
								<span className="mt-1.5 block text-meta">
									{post.tags.map((tag) => `#${tag}`).join("  ")}
								</span>
							</span>
							<time dateTime={post.date} className="text-meta sm:text-right">
								{formatDate(post.date)}
							</time>
						</Link>
					</li>
				))}
			</ul>

			<Link to="/blog" prefetch="intent" className="nb-button mt-8">
				Read all writing
				<ArrowRight className="icon-nudge size-4" />
			</Link>
		</section>
	);
}
