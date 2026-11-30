import { ArrowLeft } from "lucide-react";
import { type ReactElement, useMemo, useRef } from "react";
import { Link } from "react-router";
import type { PostSlug } from "~/content/posts/slugs";
import { useActiveHeading } from "~/hooks/use_active_heading";
import type { Section } from "~/lib/post_types";
import { getPost, neighbours } from "~/lib/posts";
import { seo } from "~/lib/seo";
import { NotFound } from "~/routes/__404/not_found";
import { PostAside } from "./post_aside";
import { PostHeader } from "./post_header";
import { PostNav } from "./post_nav";
import { Toc } from "./toc";

/** Route meta for one post. Called by the post's own route module. */
export function postMeta(slug: PostSlug) {
	const post = getPost(slug);
	const tags = seo({
		title: post?.title ?? "Not found",
		type: post ? "article" : "website",
	});
	return () => tags;
}

/** One post: its header, its body, the rail, and the way to its neighbours. */
export function PostPage({
	slug,
	sections,
	Body,
}: {
	slug: PostSlug;
	sections: Section[];
	Body: () => ReactElement;
}) {
	const post = getPost(slug);
	const ids = useMemo(() => sections.map((section) => section.id), [sections]);
	const active = useActiveHeading(ids);
	const body = useMemo(() => <Body />, [Body]);
	const contentsRef = useRef<HTMLDetailsElement>(null);

	if (!post) return <NotFound status={404} />;

	const { previous, next } = neighbours(post.slug);
	return (
		<article>
			<div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-14">
				<div className="min-w-0 max-w-[70ch]">
					<PostHeader post={post} />

					<details ref={contentsRef} className="nb-panel mt-12 p-5 lg:hidden">
						<summary className="list-item min-h-6 cursor-pointer py-1 text-label text-text">
							Contents
						</summary>
						<Toc
							sections={sections}
							active={active}
							className="mt-3 max-h-64 overflow-y-auto pl-1 -ml-1"
							onNavigate={() => contentsRef.current?.removeAttribute("open")}
						/>
					</details>

					<div className="mt-14">{body}</div>

					<PostNav previous={previous} next={next} />

					<Link to="/blog" prefetch="intent" className="nb-button mt-10">
						<ArrowLeft className="icon-nudge-left size-4" />
						All writing
					</Link>
				</div>

				<PostAside post={post} sections={sections} active={active} />
			</div>
		</article>
	);
}
