import { PageHeader } from "~/components/layout/page_header";
import { seo } from "~/lib/seo";
import { ProjectsList } from "./projects_list";
import { useOpenProjects } from "./use_project_params";
export const meta = () =>
	seo({
		title: "Projects",
		description:
			"Nix dotfiles, Typo, Ranki, Selvage, Minecraft plugins, and the rest of what DontBlameMe builds and keeps running.",
	});

export default function ProjectsPage() {
	const { openSlugs, toggle } = useOpenProjects();
	return (
		<div>
			<PageHeader title="Projects" />

			<ProjectsList openSlugs={openSlugs} onToggle={toggle} />
		</div>
	);
}
