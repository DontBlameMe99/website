// Relative import: react-router.config.ts loads this file without the ~ alias.
import { type PostMeta, type PostSlug, postEntries } from "../content/posts";

export type Post = PostMeta & {
	slug: PostSlug;
	order: number;
};

export function getPublishedPosts(
	now: Date = new Date(),
	entries: Record<string, PostMeta> = postEntries,
): Post[] {
	const today = now.toISOString().slice(0, 10);
	return Object.keys(entries)
		.map((slug) => {
			const meta = entries[slug];
			return {
				...meta,
				slug: slug as PostSlug,
				order: Date.parse(meta.date) || 0,
			};
		})
		.filter((post) => post.date <= today)
		.sort((a, b) => b.order - a.order);
}

export const posts: Post[] = getPublishedPosts();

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
