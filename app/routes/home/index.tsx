import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { seo } from "~/lib/seo";
import { SITE } from "~/lib/site";

export const meta = () => seo({ title: SITE.name });

export default function HomePage() {
	return (
		<div className="pb-6">
			<header className="nb-line-t pt-4 page-window">
				<h1 className="mt-12 text-display hero-step hero-step-1 text-text">
					{SITE.name}
				</h1>
				<div className="mt-9 flex hero-step hero-step-2 flex-wrap items-center gap-3">
					<Link to="/blog" prefetch="intent" className="nb-button nb-accent">
						Read the blog
						<ArrowRight className="icon-nudge size-4" />
					</Link>
					<Link to="/projects" prefetch="intent" className="nb-button">
						Projects
					</Link>
					<Link to="/about" prefetch="intent" className="nb-button">
						About
					</Link>
				</div>
			</header>
		</div>
	);
}
