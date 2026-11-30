import { useEffect, useRef } from "react";
import type { Section } from "~/lib/post_types";
import { cn } from "~/lib/utils";

/* One level of nesting, scaled so narrow screens keep room for the label. */
const TOC_INDENT_STEP = "clamp(0.75rem, 2vw, 1.25rem)";

/**
 * The sections of the post being read, one level deep. The rail keeps the
 * current entry in view, but only where the list is a fixed-height panel.
 */
export function Toc({
	sections,
	active,
	className,
	onNavigate,
}: {
	sections: Section[];
	active: string | null;
	className?: string;
	onNavigate?: () => void;
}) {
	const activeRef = useRef<HTMLAnchorElement>(null);
	const navRef = useRef<HTMLElement>(null);

	useEffect(() => {
		const reveal = () => {
			const nav = navRef.current;
			const link = activeRef.current;
			if (!nav || !link || !window.matchMedia("(min-width: 1024px)").matches)
				return;
			const box = nav.getBoundingClientRect();
			const item = link.getBoundingClientRect();
			if (item.top < box.top) nav.scrollTop -= box.top - item.top;
			else if (item.bottom > box.bottom)
				nav.scrollTop += item.bottom - box.bottom;
		};

		reveal();
		window.addEventListener("resize", reveal);
		return () => window.removeEventListener("resize", reveal);
	}, [active]);

	return (
		<nav ref={navRef} aria-label="On this page" className={className}>
			<ul className="[&>li:not(:last-child)]:border-b [&>li:not(:last-child)]:border-b-rule [&>li]:rounded-none">
				{sections.map((section) => (
					<li
						key={section.id}
						className="relative"
						style={{
							paddingLeft: `calc(0.5rem + ${section.level - 2} * ${TOC_INDENT_STEP})`,
						}}
					>
						{active === section.id ? (
							<span
								aria-hidden="true"
								className="toc-marker absolute inset-y-0 left-0 w-0.5 bg-accent"
							/>
						) : null}
						<a
							href={`#${section.id}`}
							aria-current={active === section.id ? "true" : undefined}
							ref={active === section.id ? activeRef : undefined}
							onClick={onNavigate}
							className={cn(
								"block py-2 text-[11px] leading-relaxed transition-colors",
								active === section.id
									? "text-accent underline decoration-2 underline-offset-4"
									: "text-subtext0 hover:text-text",
							)}
						>
							{section.text}
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}
