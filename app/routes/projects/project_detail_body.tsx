import { ArrowUpRight, Check } from "lucide-react";
import { CopyControl } from "~/components/ui/copy_state";
import type { Project, ProjectDetail } from "./project_data";

/**
 * Detail sections shared by the expanded panel: highlights, install,
 * and outbound links.
 */

function ProjectFeatures({ detail }: { detail: ProjectDetail }) {
	if (detail.features.length === 0) return null;
	return (
		<section className="mt-6">
			<h3 className="text-label text-subtext0">Highlights</h3>
			<ul className="mt-3 space-y-2">
				{detail.features.map((feature) => (
					<li key={feature} className="flex gap-2 text-sm leading-relaxed">
						<Check
							aria-hidden="true"
							className="mt-0.5 size-4 shrink-0 text-accent"
						/>
						<span>{feature}</span>
					</li>
				))}
			</ul>
		</section>
	);
}

function ProjectInstall({
	detail,
	projectName,
}: {
	detail: ProjectDetail;
	projectName?: string;
}) {
	if (!detail.install) return null;
	return (
		<section className="mt-6">
			<h3 className="text-label text-subtext0">Get it</h3>
			<div className="nb-well mt-3 p-4">
				<pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed">
					<code>{detail.install}</code>
				</pre>
				<CopyControl
					value={detail.install}
					name={`install command${projectName ? ` for ${projectName}` : ""}`}
					className="nb-button mt-3 inline-flex min-h-11 items-center gap-1.5"
					copiedMessage="Install command copied to the clipboard"
					failedMessage="Could not copy. Select the command instead."
				/>
			</div>
		</section>
	);
}

export function ProjectLinks({
	project,
	detail,
}: {
	project: Project;
	detail: ProjectDetail;
}) {
	const onModrinth = (() => {
		try {
			const host = new URL(project.href).hostname;
			return host === "modrinth.com" || host.endsWith(".modrinth.com");
		} catch {
			return false;
		}
	})();
	const primary =
		detail.primaryLabel ?? (onModrinth ? "View on Modrinth" : "Open project");
	const primaryShort = onModrinth ? "Modrinth" : "Open";
	const linkClass =
		"nb-button min-h-11 min-w-0 justify-center whitespace-nowrap px-3 max-sm:px-2.5 max-sm:text-xs";
	return (
		<div className="grid min-w-0 grid-cols-2 gap-3 [&>*:last-child:nth-child(odd)]:col-span-2 sm:flex sm:flex-wrap [&>*:last-child:nth-child(odd)]:sm:col-span-1">
			<a
				href={project.href}
				target="_blank"
				rel="noopener noreferrer"
				aria-label={`${primary} for ${project.name}, opens in a new tab`}
				className={`${linkClass} nb-accent`}
			>
				<span className="hidden sm:inline">{primary}</span>
				<span className="sm:hidden">{primaryShort}</span>
				<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
			</a>
			{detail.links.map((link) => (
				<a
					key={link.href}
					href={link.href}
					target="_blank"
					rel="noopener noreferrer"
					className={linkClass}
				>
					{link.label === "Documentation" ? (
						<>
							<span className="hidden sm:inline">{link.label}</span>
							<span className="sm:hidden">Docs</span>
						</>
					) : (
						<span className="truncate">{link.label}</span>
					)}
					<span className="sr-only">
						for {project.name}, opens in a new tab
					</span>
					<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
				</a>
			))}
		</div>
	);
}

/** Description, highlights, and install. Links render in the panel itself. */
export function ProjectDetailBody({
	project,
	detail,
}: {
	project: Project;
	detail: ProjectDetail;
}) {
	return (
		<div>
			<p className="text-[15px] leading-relaxed">{detail.description}</p>
			<ProjectFeatures detail={detail} />
			<ProjectInstall detail={detail} projectName={project.name} />
		</div>
	);
}
