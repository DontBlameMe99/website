import { ArrowRight, Mail } from "lucide-react";
import { Link } from "react-router";
import { seo } from "~/lib/seo";
import { CONTACT, SITE } from "~/lib/site";
import { ProjectsRail } from "./projects_rail";
import { WritingList } from "./writing_list";

export const meta = () => seo({ title: SITE.name });

export default function HomePage() {
	return (
		<div>
			<header className="nb-line-t pt-4 page-window">
				<div className="flex items-baseline justify-between gap-6">
					<span className="nb-chip nb-accent hero-step hero-step-1 uppercase tracking-[0.1em]">
						01<span className="mx-1">/</span>Index
					</span>
				</div>

				<div className="mt-12">
					<h1 className="text-display hero-step hero-step-2 text-text">
						{SITE.name}
					</h1>
					<p className="mt-7 max-w-[52ch] hero-step hero-step-3 text-lead">
						Self-taught developer. I write about privacy, Linux, note taking and
						the tools I keep rebuilding.
					</p>
					<div className="mt-9 flex hero-step hero-step-4 flex-wrap items-center gap-3">
						<Link to="/blog" prefetch="intent" className="nb-button nb-accent">
							Read the writing
							<ArrowRight className="icon-nudge size-4" />
						</Link>
						<Link to="/projects" prefetch="intent" className="nb-button">
							Projects
						</Link>
						<a href={`mailto:${CONTACT.email}`} className="nb-button">
							<Mail aria-hidden="true" className="icon-tilt size-4" />
							Email
						</a>
					</div>
				</div>
			</header>

			<div className="mt-20 grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-14">
				<WritingList />
				<div className="flex flex-col gap-6">
					<ProjectsRail />
				</div>
			</div>
		</div>
	);
}
