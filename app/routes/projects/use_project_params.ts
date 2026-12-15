import { useSearchParams } from "react-router";
import { PROJECTS } from "~/lib/site";

/**
 * The open projects live in the URL as a comma list, so several projects
 * can be open at once and shared or reloaded in that state. Toggling
 * pushes history.
 */
export function useOpenProjects() {
	const [params, setParams] = useSearchParams();
	const openSlugs = (params.get("project") ?? "")
		.split(",")
		.filter((slug) => PROJECTS.some((project) => project.slug === slug));

	const toggle = (slug: string) => {
		const next = openSlugs.includes(slug)
			? openSlugs.filter((entry) => entry !== slug)
			: [...openSlugs, slug];
		const nextParams = new URLSearchParams(params);
		if (next.length > 0) nextParams.set("project", next.join(","));
		else nextParams.delete("project");
		setParams(nextParams, { preventScrollReset: true });
	};

	return { openSlugs, toggle };
}
