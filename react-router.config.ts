import type { Config } from "@react-router/dev/config";
import { postSlugs } from "./app/content/posts";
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
				...postSlugs.map((slug) => `/blog/${slug}`),
			];
		},
		concurrency: 4,
	},
} satisfies Config;
