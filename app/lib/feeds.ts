import type { Post } from "./posts";
import { posts } from "./posts";
import { absoluteUrl } from "./seo";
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

const modified = (post: Post) => post.updated ?? post.date;

const newestModified = posts.reduce(
	(newest, post) => (modified(post) > newest ? modified(post) : newest),
	"1970-01-01",
);

const feedUpdated = instant(newestModified);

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
      <description>${escapeXml(post.description ?? SITE.description)}</description>
${rssCategories(post.tags)}
    </item>`;
}

function atomEntry(post: Post): string {
	const url = postUrl(post.slug);
	return `  <entry>
    <title>${escapeXml(post.title)}</title>
    <link href="${url}" />
    <id>${url}</id>
    <updated>${instant(modified(post))}</updated>
    <published>${instant(post.date)}</published>
    <summary>${escapeXml(post.description ?? SITE.description)}</summary>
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
	const pages = PAGES.map((path) => {
		const lastmod =
			path === "/" || path === "/blog"
				? `<lastmod>${newestModified}</lastmod>`
				: "";
		return `  <url><loc>${SITE.url}${path === "/" ? "" : path}</loc>${lastmod}</url>`;
	});
	const articles = posts.map((post) => {
		const image = post.image
			? `<image:image><image:loc>${escapeXml(absoluteUrl(post.image))}</image:loc></image:image>`
			: "";
		return `  <url><loc>${postUrl(post.slug)}</loc><lastmod>${modified(post)}</lastmod>${image}</url>`;
	});

	return `${XML_DECLARATION}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[...pages, ...articles].join("\n")}
</urlset>
`;
}
