import { PageHeader } from "~/components/layout/page_header";
import { CodebergIcon, GitHubIcon } from "~/components/shared/icons";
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
			<PageHeader
				index="03"
				label="Projects"
				title="Projects"
				lead={
					<>
						Things I build. Everything is Open Source. Browse my{" "}
						<a
							href="https://git.dontblameme.dev"
							target="_blank"
							rel="noopener noreferrer"
							className="bg-accent px-1 font-semibold text-on-accent no-underline transition-colors hover:bg-text hover:text-crust"
						>
							<CodebergIcon className="icon-tilt mr-1 inline-block size-3.5 align-[-0.125em]" />
							Codeberg
						</a>{" "}
						or{" "}
						<a
							href="https://github.dontblameme.dev"
							target="_blank"
							rel="noopener noreferrer"
							className="bg-accent px-1 font-semibold text-on-accent no-underline transition-colors hover:bg-text hover:text-crust"
						>
							<GitHubIcon className="icon-tilt mr-1 inline-block size-3.5 align-[-0.125em]" />
							GitHub
						</a>{" "}
						profile for more projects.
					</>
				}
			/>

			<ul className="mt-14 grid gap-6 sm:grid-cols-2">
				{PROJECTS.map((project) => (
					<ProjectCard key={project.name} project={project} />
				))}
			</ul>
		</div>
	);
}
