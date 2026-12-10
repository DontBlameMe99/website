import { describe, expect, test } from "bun:test";
import { atom, rss, sitemap } from "../lib/feeds";
import { posts } from "../lib/posts";
import { PAGES } from "../lib/site";

// The build prerenders both feeds without validating them, so an unescaped
// title or tag would ship invalid XML that feed readers reject.
const noRawAmpersands = (xml: string) =>
	expect(xml).not.toMatch(/&(?!(amp|lt|gt|quot|apos);)/);

describe("feeds", () => {
	test("rss and atom are well-formed enough for feed readers", () => {
		const rssXml = rss();
		expect(rssXml).toStartWith('<?xml version="1.0" encoding="UTF-8"?>');
		expect(rssXml).toContain('<rss version="2.0"');
		expect(rssXml.match(/<item>/g)?.length).toBe(posts.length);
		noRawAmpersands(rssXml);

		const atomXml = atom();
		expect(atomXml).toStartWith('<?xml version="1.0" encoding="UTF-8"?>');
		expect(atomXml.match(/<entry>/g)?.length).toBe(posts.length);
		noRawAmpersands(atomXml);

		const sitemapXml = sitemap();
		expect(sitemapXml.match(/<url>/g)?.length).toBe(
			PAGES.length + posts.length,
		);
	});
});
