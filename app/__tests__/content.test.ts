import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { postEntries, postSlugs } from "../content/posts";
import { countBodyWords } from "../lib/word_count";

const dir = join(import.meta.dir, "../content/posts");
const routeDir = join(import.meta.dir, "../routes/blog/posts");
const bodyFiles = readdirSync(dir).filter((file) => file.endsWith(".tsx"));

const loaded = await Promise.all(
	postSlugs.map(async (slug) => {
		const body = await import(`../content/posts/${slug}.tsx`);
		return { slug, meta: postEntries[slug], body };
	}),
);

describe("post registry", () => {
	test("every post has usable metadata and sections", () => {
		for (const { meta, body } of loaded) {
			expect(meta.title.length).toBeGreaterThan(0);
			expect(meta.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
			expect(Number.isNaN(Date.parse(meta.date))).toBe(false);
			expect(meta.tags.length).toBeGreaterThan(0);
			expect(meta.minutes).toBeGreaterThanOrEqual(1);
			expect(body.sections.length).toBeGreaterThan(0);
		}
	});

	test("stored word counts match the article bodies", () => {
		for (const { meta, body } of loaded) {
			expect(meta.words).toBe(countBodyWords(body.default));
		}
	});

	test("section ids are unique within a post", () => {
		for (const { body } of loaded) {
			const ids = body.sections.map((section) => section.id);
			expect(new Set(ids).size).toBe(ids.length);
		}
	});

	// A route file copied from another post still typechecks with the wrong
	// slug literal, since every literal is a valid PostSlug. The import of the
	// body beside it would be changed, so body and metadata would disagree.
	test("every route file names its own slug", () => {
		for (const { slug } of loaded) {
			const route = readFileSync(join(routeDir, `${slug}.tsx`), "utf8");
			expect(route).toContain(`postMeta("${slug}")`);
			expect(route).toContain(`~/content/posts/${slug}`);
			expect(route).toContain(`slug="${slug}"`);
		}
	});
});

describe("post sources", () => {
	// The build copies public/ blindly and never resolves these string paths,
	// so a renamed asset ships as a broken image while typecheck passes.
	test("referenced local images exist on disk", () => {
		const sources = bodyFiles.flatMap((file) =>
			[
				...readFileSync(join(dir, file), "utf8").matchAll(
					/src="(\/posts\/[^"]+)"/g,
				),
			].map((m) => m[1]),
		);
		const candidates = bodyFiles.flatMap((file) =>
			[
				...readFileSync(join(dir, file), "utf8").matchAll(
					/avifSrcSet="([^"]+)"/g,
				),
			].flatMap((match) =>
				match[1].split(",").map((entry) => entry.trim().split(/\s+/)[0]),
			),
		);
		expect(sources.length).toBeGreaterThan(0);
		expect(candidates.length).toBeGreaterThan(0);
		for (const src of [...sources, ...candidates]) {
			const file = Bun.file(
				join(import.meta.dir, "../..", "public", decodeURIComponent(src)),
			);
			expect(file.size).toBeGreaterThan(0);
		}
	});
});
