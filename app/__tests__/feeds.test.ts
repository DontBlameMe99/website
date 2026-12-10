import { describe, expect, test } from "bun:test";
import { atom, rss, sitemap } from "../lib/feeds";
import { posts } from "../lib/posts";
import { PAGES } from "../lib/site";
import { loader } from "../routes/feeds";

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

	// One loader serves all three paths, so a swapped mapping would ship
	// through a green prerender. The build also asks for the .data variant.
	test("the feed loader serves each path its own body and type", async () => {
		const load = (path: string) =>
			loader({ request: new Request(`https://dontblameme.dev${path}`) });
		const rssRes = load("/rss.xml");
		expect(rssRes.headers.get("Content-Type")).toContain("rss+xml");
		expect(await rssRes.text()).toContain('<rss version="2.0"');
		const atomRes = load("/atom.xml.data");
		expect(atomRes.headers.get("Content-Type")).toContain("atom+xml");
		expect(await atomRes.text()).toContain("<feed");
		const sitemapRes = load("/sitemap.xml");
		expect(sitemapRes.headers.get("Content-Type")).toContain("application/xml");
		expect(await sitemapRes.text()).toContain("<urlset");
		expect(load("/nope.xml").status).toBe(404);
	});
});
