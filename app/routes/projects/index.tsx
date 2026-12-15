import { PageHeader } from "~/components/layout/page_header";
import { seo } from "~/lib/seo";
import { PROJECTS } from "~/lib/site";
import { ProjectCard } from "./project_card";

export const meta = () =>
	seo({
		title: "Projects",
		description:
			"Nix dotfiles, Typo, Ranki, Selvage, Minecraft plugins, and the rest of what DontBlameMe builds and keeps running.",
	});

export default function ProjectsPage() {
	return (
		<div>
			<PageHeader index="03" label="Projects" title="Projects" />

			<ul className="mt-14 grid gap-6 sm:grid-cols-2">
				{PROJECTS.map((project) => (
					<ProjectCard key={project.name} project={project} />
				))}
			</ul>
		</div>
	);
}
