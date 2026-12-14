import { index, type RouteConfig, route } from "@react-router/dev/routes";
import { postSlugs } from "./content/posts";

export default [
	index("routes/home/index.tsx"),
	route("blog", "routes/blog/index.tsx"),
	// One route per post, in the order the registry lists the slugs.
	...postSlugs.map((slug) =>
		route(`blog/${slug}`, `routes/blog/posts/${slug}.tsx`),
	),
	route("projects", "routes/projects/index.tsx"),
	route("contact", "routes/contact/index.tsx"),
	route("disclosure", "routes/disclosure/index.tsx"),
	route("theme", "routes/theme/index.tsx"),
	route("about", "routes/about/index.tsx"),
	route("rss.xml", "routes/feeds.ts", { id: "rss" }),
	route("atom.xml", "routes/feeds.ts", { id: "atom" }),
	route("sitemap.xml", "routes/feeds.ts", { id: "sitemap" }),
	// Last: the catch-all answers every path the routes above leave over.
	route("*", "routes/__404/index.tsx"),
] satisfies RouteConfig;
