import { ArrowLeft } from "lucide-react";
import { type ReactElement, useMemo, useRef } from "react";
import { Link } from "react-router";
import type { PostSlug, Section } from "~/content/posts";
import { useActiveHeading } from "~/hooks/use_active_heading";
import { getPost, neighbours } from "~/lib/posts";
import { absoluteUrl, seo } from "~/lib/seo";
import { SITE } from "~/lib/site";
import { NotFound } from "~/routes/__404/not_found";
import { PostAside } from "./post_aside";
import { PostHeader } from "./post_header";
import { PostNav } from "./post_nav";
import { Toc } from "./toc";

const instant = (date: string) => `${date}T12:00:00Z`;

/** Route meta for one post. Called by the post's own route module. */
export function postMeta(slug: PostSlug) {
	const post = getPost(slug);
	const tags = seo({
		title: post?.title ?? "Not found",
		description: post?.description,
		image: post?.image,
		url: post ? `/blog/${slug}` : undefined,
		type: post ? "article" : "website",
		publishedTime: post ? instant(post.date) : undefined,
		modifiedTime: post?.updated ? instant(post.updated) : undefined,
	});
	if (!post) return () => tags;
	const blogPosting = {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: post.title,
		description: post.description ?? SITE.description,
		datePublished: instant(post.date),
		...(post.updated ? { dateModified: instant(post.updated) } : {}),
		...(post.image ? { image: absoluteUrl(post.image) } : {}),
		author: {
			"@type": "Person",
			name: SITE.name,
			url: SITE.url,
		},
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": `${SITE.url}/blog/${post.slug}`,
		},
	};
	return () => [...tags, { "script:ld+json": blogPosting }];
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
