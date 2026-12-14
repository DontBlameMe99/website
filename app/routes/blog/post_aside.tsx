import { Link } from "react-router";
import { SectionLabel } from "~/components/layout/page_header";
import type { Section } from "~/content/posts";
import { formatDate, type Post } from "~/lib/posts";
import { SITE, SOCIALS } from "~/lib/site";
import { Toc } from "./toc";

/** The wide-screen rail: contents, then the counts the header repeats. */
export function PostAside({
	post,
	sections,
	active,
}: {
	post: Post;
	sections: Section[];
	active: string | null;
}) {
	const codebergHref = SOCIALS.find((s) => s.label === "Codeberg")?.href;
	return (
		<aside className="hidden min-w-0 lg:sticky lg:top-24 lg:block lg:self-start">
			<div className="nb-panel flex max-h-[calc(100dvh-8rem)] flex-col p-5">
				<SectionLabel>Contents</SectionLabel>
				<Toc
					sections={sections}
					active={active}
					className="mt-3 min-h-0 overflow-y-auto pl-1 -ml-1 pr-1"
				/>

				<div className="mt-6">
					<SectionLabel>Meta</SectionLabel>
					<dl className="mt-3 text-meta">
						<div className="flex justify-between border-b border-rule py-1.5">
							<dt>Date</dt>
							<dd className="text-subtext1">{formatDate(post.date)}</dd>
						</div>
						<div className="flex justify-between border-b border-rule py-1.5">
							<dt>Words</dt>
							<dd className="text-subtext1">
								{post.words.toLocaleString("en-US")}
							</dd>
						</div>
						<div className="flex justify-between py-1.5">
							<dt>Reading</dt>
							<dd className="text-subtext1">{post.minutes} min</dd>
						</div>
					</dl>
				</div>
				<div className="mt-6">
					<SectionLabel>Author</SectionLabel>
					<p className="mt-3 text-meta text-text">{SITE.name}</p>
					<p className="mt-1 text-meta text-subtext0">
						Self-taught developer. I write about privacy, Linux, note taking and
						the tools I keep rebuilding.
					</p>
					<p className="mt-2 flex gap-3 text-meta">
						<Link to="/contact" prefetch="intent" className="hover:text-accent">
							Contact
						</Link>
						<a
							href={codebergHref}
							target="_blank"
							rel="noreferrer"
							className="hover:text-accent"
						>
							Codeberg
						</a>
					</p>
				</div>
			</div>
		</aside>
	);
}
