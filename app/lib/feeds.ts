import type { Post } from "./posts";
import { posts } from "./posts";
import { PAGES, SITE } from "./site";

const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>';
const BLOG_URL = `${SITE.url}/blog`;

const escapeXml = (value: string) =>
	value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");

const postUrl = (slug: string) => `${SITE.url}/blog/${slug}`;

/** A post's metadata date as an ISO instant, which every format parses. */
const instant = (date: string) => `${date}T12:00:00Z`;

const feedUpdated = instant(posts[0]?.date ?? "1970-01-01");

function rssCategories(tags: string[]): string {
	return tags
		.map((tag) => `      <category>${escapeXml(tag)}</category>`)
		.join("\n");
}

function atomCategories(tags: string[]): string {
	return tags
		.map((tag) => `    <category term="${escapeXml(tag)}" />`)
		.join("\n");
}

function rssItem(post: Post): string {
	const url = postUrl(post.slug);
	const published = new Date(instant(post.date)).toUTCString();
	return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${published}</pubDate>
${rssCategories(post.tags)}
    </item>`;
}

function atomEntry(post: Post): string {
	const url = postUrl(post.slug);
	return `  <entry>
    <title>${escapeXml(post.title)}</title>
    <link href="${url}" />
    <id>${url}</id>
    <updated>${instant(post.date)}</updated>
${atomCategories(post.tags)}
  </entry>`;
}

export function rss(): string {
	const items = posts.map(rssItem).join("\n");

	return `${XML_DECLARATION}
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE.name)}</title>
    <link>${BLOG_URL}</link>
    <description>${escapeXml(SITE.description)}</description>
    <language>en</language>
    <atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

export function atom(): string {
	const entries = posts.map(atomEntry).join("\n");

	return `${XML_DECLARATION}
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(SITE.name)}</title>
  <subtitle>${escapeXml(SITE.description)}</subtitle>
  <link href="${SITE.url}/atom.xml" rel="self" type="application/atom+xml" />
  <link href="${BLOG_URL}" rel="alternate" type="text/html" />
  <id>${SITE.url}/</id>
  <updated>${feedUpdated}</updated>
  <author>
    <name>${escapeXml(SITE.name)}</name>
    <uri>${SITE.url}</uri>
  </author>
${entries}
</feed>
`;
}

export function sitemap(): string {
	const pages = PAGES.map(
		(path) => `  <url><loc>${SITE.url}${path === "/" ? "" : path}</loc></url>`,
	);
	const articles = posts.map(
		(post) =>
			`  <url><loc>${postUrl(post.slug)}</loc><lastmod>${post.date}</lastmod></url>`,
	);

	return `${XML_DECLARATION}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages, ...articles].join("\n")}
</urlset>
`;
}
