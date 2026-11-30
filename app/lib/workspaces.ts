import { NAV } from "~/lib/site";

export type Workspace = {
	index: number;
	label: string;
	to: string;
};

export const WORKSPACES: Workspace[] = NAV.map((item, index) => ({
	index: index + 1,
	label: item.label,
	to: item.to,
}));

/** A workspace number and the name its focused tile shows. */
type PathDescription = {
	workspace: number;
	title: string;
};

/** Blog posts and the blog index share one workspace, a tile per slug. */
const BLOG_WORKSPACE = 2;
const BLOG_POST_PREFIX = "/blog/";

/**
 * Exact paths, checked in order. A post under /blog/ is matched after them.
 */
const PATH_WORKSPACES = [
	{ path: "/", workspace: 1, title: "~/whoami" },
	{ path: "/blog", workspace: BLOG_WORKSPACE, title: "~/blog" },
	{ path: "/projects", workspace: 3, title: "~/projects" },
	{ path: "/contact", workspace: 4, title: "~/contact" },
];

/**
 * Which workspace a path belongs to, and what the focused tile is called. Every
 * other path, /theme and /disclosure included, has no workspace of its own.
 */
export function describePath(pathname: string): PathDescription {
	const match = PATH_WORKSPACES.find((entry) => entry.path === pathname);
	if (match) return { workspace: match.workspace, title: match.title };
	if (pathname.startsWith(BLOG_POST_PREFIX)) {
		return { workspace: BLOG_WORKSPACE, title: `~${pathname}` };
	}
	return { workspace: 0, title: "~/404" };
}
