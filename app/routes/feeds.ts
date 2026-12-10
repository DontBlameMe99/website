import { atom, rss, sitemap } from "~/lib/feeds";

const FEEDS: Record<string, { body: () => string; contentType: string }> = {
	"/rss.xml": { body: rss, contentType: "application/rss+xml; charset=utf-8" },
	"/atom.xml": {
		body: atom,
		contentType: "application/atom+xml; charset=utf-8",
	},
	"/sitemap.xml": {
		body: sitemap,
		contentType: "application/xml; charset=utf-8",
	},
};

/** The three feeds differ only in payload and content type, served by path. */
export function loader({ request }: { request: Request }) {
	const feed = FEEDS[new URL(request.url).pathname.replace(/\.data$/, "")];
	if (!feed) return new Response("Not found", { status: 404 });
	return new Response(feed.body(), {
		headers: { "Content-Type": feed.contentType },
	});
}
