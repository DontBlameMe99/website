import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { postEntries, postSlugs } from "../content/posts";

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
	// Date is a plain string the sort in posts.ts and the feed builder parse,
	// so a malformed one ships silently. The other fields are authored
	// literals a reader would see wrong on the page.
	test("every post has a usable date", () => {
		for (const { meta } of loaded) {
			expect(meta.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
			expect(Number.isNaN(Date.parse(meta.date))).toBe(false);
			expect(new Date(meta.date).toISOString().slice(0, 10)).toBe(meta.date);
			if (meta.updated !== undefined) {
				expect(meta.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
				expect(Number.isNaN(Date.parse(meta.updated))).toBe(false);
				expect(new Date(meta.updated).toISOString().slice(0, 10)).toBe(
					meta.updated,
				);
			}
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

	// image is a plain string path and public/ is copied blindly, so a typo
	// or a missing card ships silently. The generator writes one PNG per
	// slug, so the registry path and the file must agree.
	test("every post has a generated og image on disk", () => {
		for (const { slug, meta } of loaded) {
			expect(meta.image).toBe(`/og/${slug}.png`);
			const file = Bun.file(
				join(import.meta.dir, "../..", "public", "og", `${slug}.png`),
			);
			expect(file.size).toBeGreaterThan(0);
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
		const metaImages = Object.values(postEntries).flatMap((meta) =>
			meta.image && !/^https?:\/\//.test(meta.image) ? [meta.image] : [],
		);
		for (const src of metaImages) {
			const file = Bun.file(
				join(
					import.meta.dir,
					"../..",
					"public",
					decodeURIComponent(src.split(/[?#]/)[0] ?? src),
				),
			);
			expect(file.size).toBeGreaterThan(0);
		}
	});
});
