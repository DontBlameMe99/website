import { describe, expect, test } from "bun:test";
import { absoluteUrl, seo } from "../lib/seo";
import { SITE } from "../lib/site";

type Tag = { [key: string]: string };

const tags = (args: Parameters<typeof seo>[0]): Tag[] =>
	seo(args) as unknown as Tag[];

const byProperty = (list: Tag[], property: string) =>
	list.find((tag) => tag.property === property);

describe("seo", () => {
	test("defaults stay as they were, with nothing extra emitted", () => {
		const list = tags({ title: "Writing" });
		expect(list[0]).toEqual({ title: `Writing | ${SITE.name}` });
		expect(byProperty(list, "og:description")?.content).toBe(SITE.description);
		expect(byProperty(list, "og:image")?.content).toBe(
			`${SITE.url}/images/avatar-square.png`,
		);
		expect(list.find((tag) => tag.rel === "canonical")).toBeUndefined();
		expect(byProperty(list, "og:url")).toBeUndefined();
		expect(byProperty(list, "article:published_time")).toBeUndefined();
		expect(byProperty(list, "article:modified_time")).toBeUndefined();
		expect(byProperty(list, "og:image:width")).toBeUndefined();
		expect(byProperty(list, "og:image:height")).toBeUndefined();
		expect(byProperty(list, "og:image:alt")).toBeUndefined();
	});

	test("a url becomes the canonical link and og:url", () => {
		const list = tags({ title: "Writing", url: "/blog" });
		expect(list.find((tag) => tag.rel === "canonical")).toEqual({
			tagName: "link",
			rel: "canonical",
			href: `${SITE.url}/blog`,
		});
		expect(byProperty(list, "og:url")?.content).toBe(`${SITE.url}/blog`);
	});

	test("article times and image details land on their og properties", () => {
		const list = tags({
			title: "A post",
			type: "article",
			description: "About the post.",
			image: "/images/posts/a.png",
			publishedTime: "2026-01-02T12:00:00Z",
			modifiedTime: "2026-02-03T12:00:00Z",
			imageWidth: 1200,
			imageHeight: 630,
			imageAlt: "The post image",
		});
		expect(byProperty(list, "og:image")?.content).toBe(
			`${SITE.url}/images/posts/a.png`,
		);
		expect(byProperty(list, "article:published_time")?.content).toBe(
			"2026-01-02T12:00:00Z",
		);
		expect(byProperty(list, "article:modified_time")?.content).toBe(
			"2026-02-03T12:00:00Z",
		);
		expect(byProperty(list, "og:image:width")?.content).toBe("1200");
		expect(byProperty(list, "og:image:height")?.content).toBe("630");
		expect(byProperty(list, "og:image:alt")?.content).toBe("The post image");
		expect(list.find((tag) => tag.name === "description")?.content).toBe(
			"About the post.",
		);
	});

	test("absoluteUrl resolves site paths and leaves absolute URLs alone", () => {
		expect(absoluteUrl("/blog")).toBe(`${SITE.url}/blog`);
		expect(absoluteUrl("blog")).toBe(`${SITE.url}/blog`);
		expect(absoluteUrl("https://example.com/a?b=1")).toBe(
			"https://example.com/a?b=1",
		);
	});
});
