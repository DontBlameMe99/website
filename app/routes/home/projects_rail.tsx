import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { projectIcon } from "~/components/shared/icons";
import { PROJECTS } from "~/lib/site";

/** The narrow rail beside the writing: every project, one line each. */
export function ProjectsRail() {
	return (
		<section className="nb-panel p-5">
			<div className="flex items-baseline justify-between">
				<h2 className="text-label text-subtext0">Projects</h2>
				<Link
					to="/projects"
					prefetch="intent"
					className="inline-flex min-h-6 items-center gap-1 py-1 text-meta uppercase tracking-[0.12em] hover:text-accent"
				>
					All
					<ArrowRight aria-hidden="true" className="size-3" />
				</Link>
			</div>
			<ul className="mt-3">
				{PROJECTS.map((project) => {
					const Icon = projectIcon(project.kind);

					return (
						<li key={project.name}>
							<a
								href={project.href}
								target="_blank"
								rel="noopener noreferrer"
								className="group flex items-center justify-between gap-4 rounded-none border-b border-rule py-2.5 last:border-b-0"
							>
								<span className="flex min-w-0 items-center gap-2">
									<Icon className="icon-tilt size-3.5 shrink-0 text-subtext0" />
									<span className="truncate text-[13px] font-semibold text-text transition-colors group-hover:text-accent">
										{project.name}
									</span>
								</span>
								<ArrowUpRight className="icon-nudge-up size-3.5 shrink-0 text-subtext0" />
							</a>
						</li>
					);
				})}
			</ul>
		</section>
	);
}
