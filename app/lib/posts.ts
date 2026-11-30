import { postEntries } from "~/content/posts";
import { type PostSlug, postSlugs } from "~/content/posts/slugs";
import type { PostMeta } from "./post_types";

export type Post = PostMeta & {
	slug: PostSlug;
	order: number;
};

export const posts: Post[] = postSlugs
	.map((slug) => {
		const meta = postEntries[slug];
		return {
			...meta,
			slug,
			order: Date.parse(meta.date) || 0,
		};
	})
	.sort((a, b) => b.order - a.order);

const bySlug = new Map(posts.map((post) => [post.slug, post]));

export function getPost(slug: PostSlug): Post | undefined {
	return bySlug.get(slug);
}

export type Neighbours = { previous?: Post; next?: Post };

// posts runs newest first, so the neighbour after a post in that list is the
// older one and the neighbour before it is the newer one.
const neighboursBySlug = new Map<PostSlug, Neighbours>(
	posts.map((post, index): [PostSlug, Neighbours] => [
		post.slug,
		{ previous: posts[index + 1], next: posts[index - 1] },
	]),
);

export function neighbours(slug: PostSlug): Neighbours {
	return neighboursBySlug.get(slug) ?? {};
}

export const allTags = Array.from(
	new Set(posts.flatMap((post) => post.tags)),
).sort();

const dateFormats = new Map<string, string>();

export function formatDate(date: string): string {
	if (!date) return "";
	const cached = dateFormats.get(date);
	if (cached) return cached;
	const formatted = new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
	dateFormats.set(date, formatted);
	return formatted;
}
