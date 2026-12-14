import type { Config } from "@react-router/dev/config";
import { posts } from "./app/lib/posts";
import { PAGES } from "./app/lib/site";

export default {
	ssr: false,
	prerender: {
		paths() {
			return [
				...PAGES,
				"/404",
				"/rss.xml",
				"/atom.xml",
				"/sitemap.xml",
				...posts.map((post) => `/blog/${post.slug}`),
			];
		},
		concurrency: 4,
	},
} satisfies Config;
