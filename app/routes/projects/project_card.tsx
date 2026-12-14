import { ArrowUpRight } from "lucide-react";
import { projectIcon } from "~/components/shared/icons";
import type { PROJECTS } from "~/lib/site";
import { useSpotlight } from "./use_spotlight";

const KIND = {
	app: "Application",
	android: "Android app",
	plugin: "Minecraft plugin",
	tool: "CLI tool",
	noctalia: "Noctalia plugin",
	config: "Dotfiles",
} as const;

type Project = (typeof PROJECTS)[number];

/** One project: icon, name, kind, blurb, and the address it lives at. */
export function ProjectCard({ project }: { project: Project }) {
	const KindIcon = projectIcon(project.kind);
	const spotlight = useSpotlight();

	return (
		<li className="flex min-w-0">
			<a
				{...spotlight}
				href={project.href}
				target="_blank"
				rel="noopener noreferrer"
				className="nb-panel nb-lift nb-spot group flex h-full w-full min-w-0 flex-col p-6"
			>
				<div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
					<div className="flex min-w-0 items-center gap-3">
						<span className="block size-10 shrink-0 overflow-hidden nb-line nb-fill nb-tile">
							<img
								src={project.icon}
								alt=""
								width={40}
								height={40}
								loading="lazy"
								decoding="async"
								className="size-full object-cover transition-transform duration-[var(--motion-base)] ease-out group-hover:scale-[1.06]"
							/>
						</span>
						<h2 className="min-w-0 break-words text-2xl font-extrabold leading-tight tracking-[-0.03em] text-text transition-colors group-hover:text-accent">
							{project.name}
						</h2>
					</div>
					<span className="nb-chip ml-auto shrink-0 text-subtext0">
						<KindIcon className="size-3" />
						{KIND[project.kind]}
					</span>
				</div>

				<p className="mt-3 text-[13px] leading-relaxed text-subtext0">
					{project.blurb}
				</p>

				<span className="mt-auto flex items-center justify-between gap-4 nb-line-t pt-3 text-meta">
					<span className="min-w-0 break-all sm:truncate">
						{project.href.replace(/^https?:\/\//, "").replace(/\/$/, "")}
					</span>
					<ArrowUpRight className="icon-nudge-up size-4 shrink-0 text-subtext0 group-hover:text-accent" />
				</span>
			</a>
		</li>
	);
}
