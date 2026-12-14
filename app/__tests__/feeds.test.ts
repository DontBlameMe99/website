import { describe, expect, test } from "bun:test";
import { atom, rss, sitemap } from "../lib/feeds";
import { posts } from "../lib/posts";
import { absoluteUrl } from "../lib/seo";
import { PAGES, SITE } from "../lib/site";
import { loader } from "../routes/feeds";

// The build prerenders both feeds without validating them, so an unescaped
// title or tag would ship invalid XML that feed readers reject.
const noRawAmpersands = (xml: string) =>
	expect(xml).not.toMatch(/&(?!(amp|lt|gt|quot|apos);)/);

describe("feeds", () => {
	test("rss and atom are well-formed enough for feed readers", () => {
		const rssXml = rss();
		expect(rssXml.match(/<item>/g)?.length).toBe(posts.length);
		noRawAmpersands(rssXml);

		const atomXml = atom();
		expect(atomXml.match(/<entry>/g)?.length).toBe(posts.length);
		noRawAmpersands(atomXml);

		const sitemapXml = sitemap();
		expect(sitemapXml.match(/<url>/g)?.length).toBe(
			PAGES.length + posts.length,
		);
		expect(sitemapXml).toContain("<loc>https://dontblameme.dev/about</loc>");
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

	test("every item carries its description and dates, and the sitemap stamps lastmod", () => {
		const escaped = (value: string) =>
			value
				.replace(/&/g, "&amp;")
				.replace(/</g, "&lt;")
				.replace(/>/g, "&gt;")
				.replace(/"/g, "&quot;")
				.replace(/'/g, "&apos;");

		const rssXml = rss();
		const atomXml = atom();
		const sitemapXml = sitemap();
		expect(sitemapXml).toContain(
			'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"',
		);

		for (const post of posts) {
			const text = post.description ?? SITE.description;
			expect(rssXml).toContain(`<description>${escaped(text)}</description>`);
			expect(atomXml).toContain(`<summary>${escaped(text)}</summary>`);
			expect(atomXml).toContain(
				`<published>${post.date}T12:00:00Z</published>`,
			);
			expect(sitemapXml).toContain(
				`<loc>${SITE.url}/blog/${post.slug}</loc><lastmod>${post.updated ?? post.date}</lastmod>`,
			);
			if (post.image) {
				expect(sitemapXml).toContain(
					`<image:loc>${escaped(absoluteUrl(post.image))}</image:loc>`,
				);
			}
		}

		const newest = posts.reduce(
			(latest, post) =>
				(post.updated ?? post.date) > latest
					? (post.updated ?? post.date)
					: latest,
			"1970-01-01",
		);
		expect(sitemapXml).toContain(
			`<loc>${SITE.url}</loc><lastmod>${newest}</lastmod>`,
		);
		expect(sitemapXml).toContain(
			`<loc>${SITE.url}/blog</loc><lastmod>${newest}</lastmod>`,
		);
	});
});
