import { describe, expect, test } from "bun:test";
import config from "../../react-router.config";
import { type PostMeta, postEntries } from "../content/posts";
import { getPublishedPosts, posts } from "../lib/posts";

const meta = (date: string): PostMeta => ({
	title: "Post",
	description: "Description",
	date,
	tags: [],
	minutes: 1,
	words: 1,
});

const fixedNow = new Date("2026-12-14T12:00:00Z");

describe("published posts", () => {
	// A fixed injected date keeps this independent of when the test runs. A
	// post dated after that day must stay out of every list built from
	// getPublishedPosts (index pages, feeds, sitemap, prerender paths).
	test("a future-dated entry is excluded and a post dated today is included", () => {
		const entries: Record<string, PostMeta> = {
			"a-future-date": meta("2026-12-15"),
			"today-post": meta("2026-12-14"),
			"older-post": meta("2025-01-01"),
			"yesterday-post": meta("2026-12-13"),
		};
		const published = getPublishedPosts(fixedNow, entries);
		expect(published.map((post) => post.slug)).toEqual([
			"today-post",
			"yesterday-post",
			"older-post",
		]);
	});

	test("ordering of past posts is unchanged", () => {
		const expected = Object.entries(postEntries)
			.sort(([, a], [, b]) => b.date.localeCompare(a.date))
			.map(([slug]) => slug);
		const published = getPublishedPosts(new Date("2999-01-01T12:00:00Z"));
		expect(published.map((post) => post.slug)).toEqual(expected);
	});
	// The config builds prerender paths from posts, not the raw registry. If
	// it went back to postSlugs, a future post would prerender while every
	// filter test above stayed green.
	test("prerender blog paths follow the published posts", () => {
		const prerender = config.prerender as {
			paths: string[] | (() => string[]);
		};
		const paths =
			typeof prerender.paths === "function"
				? prerender.paths()
				: prerender.paths;
		const blogPaths = paths.filter((path) => path.startsWith("/blog/"));
		expect(blogPaths).toEqual(posts.map((post) => `/blog/${post.slug}`));
		const today = new Date().toISOString().slice(0, 10);
		expect(posts.every((post) => post.date <= today)).toBe(true);
	});
});
