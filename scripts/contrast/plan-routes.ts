import { readFileSync } from "node:fs";
import { postSlugs } from "../../app/content/posts/slugs";

const ROUTE_FILES: Record<string, string[]> = {
	"app/routes/home/index.tsx": ["/"],
	"app/routes/blog/index.tsx": ["/", "/blog"],
	"app/routes/blog/post.tsx": [
		"/",
		"/blog",
		...postSlugs.map((slug) => `/blog/${slug}`),
	],
	"app/routes/projects/index.tsx": ["/projects"],
	"app/routes/contact/index.tsx": ["/contact"],
	"app/routes/disclosure/index.tsx": ["/disclosure"],
	"app/routes/theme/index.tsx": ["/theme"],
	"app/routes/__404/index.tsx": ["/404"],
	"app/routes/__404/not_found.tsx": ["/404"],
};

/** The routes one changed file can repaint, or every route when unsure. */
export function routesFor(file: string): string[] | "all" {
	if (file.startsWith("app/content/posts/")) {
		const slug = /^app\/content\/posts\/([^/]+)\.tsx$/u.exec(file)?.[1];
		if (slug && (postSlugs as readonly string[]).includes(slug))
			return ["/", "/blog", `/blog/${slug}`];
		return ["/", "/blog", ...postSlugs.map((value) => `/blog/${value}`)];
	}
	if (file.startsWith("app/content/experiences/")) {
		const name = /^app\/content\/experiences\/([^/]+)\.tsx$/u.exec(file)?.[1];
		if (!name) return "all";
		const importers = postSlugs.filter((slug) => {
			const source = readFileSync(`app/content/posts/${slug}.tsx`, "utf8");
			return source.includes(`experiences/${name}`);
		});
		return importers.length
			? importers.map((slug) => `/blog/${slug}`)
			: ["/blog", ...postSlugs.map((slug) => `/blog/${slug}`)];
	}
	if (file.startsWith("app/content/")) return "all";
	if (file === "app/app.css") return "all";
	if (file === "app/root.tsx") return "all";
	if (file.startsWith("app/components/") || file.startsWith("app/lib/"))
		return "all";
	if (ROUTE_FILES[file]) return ROUTE_FILES[file];
	if (file.startsWith("app/routes/")) return "all";
	return "all";
}
