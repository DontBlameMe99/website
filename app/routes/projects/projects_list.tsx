import { ChevronDown } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { PROJECTS } from "~/lib/site";
import { cn } from "~/lib/utils";
import { ExpandRegion, usePrefersReducedMotion } from "./expandable";
import type { Project, ProjectDetail } from "./project_data";
import { detailFor } from "./project_data";
import { ProjectDetailBody, ProjectLinks } from "./project_detail_body";

function isAnimatedImage(src: string): boolean {
	const clean = src.split(/[?#]/)[0].toLowerCase();
	return clean.endsWith(".gif") || clean.endsWith(".apng");
}

/**
 * Single-column expanding rows at every width. Collapsed rows carry a
 * thumbnail, title, and blurb. Opening pins a slim title bar under the
 * site header. Every panel has the same shape: links first, then a
 * bounded image beside the details.
 */
export function ProjectsList({
	openSlugs,
	onToggle,
}: {
	openSlugs: string[];
	onToggle: (slug: string) => void;
}) {
	const scrolledRef = useRef(false);
	// Only a project already open on mount earns the scroll into view. A
	// later toggle must never trigger it.
	const [mountSlug] = useState(
		() => PROJECTS.find((project) => openSlugs.includes(project.slug))?.slug,
	);
	useEffect(() => {
		if (scrolledRef.current || !mountSlug) return;
		const slug = mountSlug;
		const cancel = () => {
			scrolledRef.current = true;
			window.clearTimeout(timer);
		};
		const timer = window.setTimeout(() => {
			scrolledRef.current = true;
			document
				.getElementById(`project-${slug}`)
				?.scrollIntoView({ block: "start" });
		}, 400);
		window.addEventListener("wheel", cancel, { once: true, passive: true });
		window.addEventListener("pointerdown", cancel, { once: true });
		window.addEventListener("keydown", cancel, { once: true });
		return () => {
			window.clearTimeout(timer);
			window.removeEventListener("wheel", cancel);
			window.removeEventListener("pointerdown", cancel);
			window.removeEventListener("keydown", cancel);
		};
	}, [mountSlug]);
	return (
		<ul className="mt-8 space-y-3 sm:space-y-5">
			{PROJECTS.map((project) => (
				<ProjectRow
					key={project.slug}
					project={project}
					open={openSlugs.includes(project.slug)}
					onToggle={onToggle}
				/>
			))}
		</ul>
	);
}

function ProjectRow({
	project,
	open,
	onToggle,
}: {
	project: Project;
	open: boolean;
	onToggle: (slug: string) => void;
}) {
	const detail = detailFor(project);
	const reducedMotion = usePrefersReducedMotion();
	const uid = useId().replace(/:/g, "");
	const buttonId = `${uid}-button`;
	const regionId = `${uid}-region`;
	const buttonRef = useRef<HTMLButtonElement | null>(null);
	const wasOpenRef = useRef(open);
	useLayoutEffect(() => {
		const region = document.getElementById(regionId);
		if (
			wasOpenRef.current &&
			!open &&
			region?.contains(document.activeElement)
		) {
			buttonRef.current?.focus();
		}
		wasOpenRef.current = open;
	}, [open, regionId]);
	// The expanded image mounts only after the row has been opened once, so
	// collapsed panels carry no hidden image load.
	const [seenOpen, setSeenOpen] = useState(open);
	if (open && !seenOpen) setSeenOpen(true);
	const animatedGif = isAnimatedImage(detail.image ?? "");
	const thumbSrc =
		reducedMotion && animatedGif
			? project.icon
			: detail.image
				? `/images/projects/thumbs/${project.slug}.webp`
				: project.icon;
	const thumbContain =
		thumbSrc === project.icon ||
		(detail.imageWidth !== undefined &&
			detail.imageHeight !== undefined &&
			detail.imageWidth / detail.imageHeight >= 0.8);
	const prefetchedRef = useRef(false);
	const prefetchImage = () => {
		if (
			prefetchedRef.current ||
			!detail.image ||
			(reducedMotion && animatedGif)
		)
			return;
		prefetchedRef.current = true;
		const img = new Image();
		img.src = detail.image;
	};
	return (
		<li id={`project-${project.slug}`} className="nb-panel min-w-0">
			<div
				className={cn(
					open &&
						"sticky top-[var(--site-header-h,98px)] z-20 nb-line-b [background:var(--panel-surface)] sm:top-[var(--site-header-h,72px)] nb-shadow-sm",
				)}
			>
				<h2>
					<button
						type="button"
						id={buttonId}
						ref={buttonRef}
						aria-label={project.name}
						aria-expanded={open}
						aria-controls={regionId}
						onClick={() => onToggle(project.slug)}
						onPointerEnter={prefetchImage}
						onPointerDown={prefetchImage}
						onFocus={prefetchImage}
						className={cn(
							"group flex w-full min-w-0 items-center gap-3 p-3 text-left sm:gap-5 sm:p-4",
							!open && "min-h-[68px] sm:min-h-0",
							open && "min-h-11 py-2 sm:py-2",
						)}
					>
						<span
							className={cn(
								"relative block shrink-0 overflow-hidden nb-line nb-fill nb-tile transition-[width,height,opacity] duration-[250ms] ease-out motion-reduce:transition-none",
								open
									? "-mr-3 h-0 w-0 border-0 opacity-0 sm:-mr-5"
									: "h-14 w-20 sm:h-24 sm:w-44",
							)}
						>
							<img
								src={thumbSrc}
								alt=""
								width={192}
								height={112}
								loading="lazy"
								decoding="async"
								className={cn(
									"absolute inset-0 h-full w-full",
									thumbContain ? "object-contain" : "object-cover object-top",
								)}
							/>
						</span>
						<span className="min-w-0 flex-1">
							<span
								className={cn(
									"block break-words text-[1rem] font-extrabold leading-tight tracking-[-0.02em] transition-colors group-hover:text-accent sm:text-2xl",
									open ? "text-accent" : "text-text",
								)}
							>
								{project.name}
							</span>
							<span
								className={cn(
									"grid transition-[grid-template-rows] duration-[250ms] ease-out motion-reduce:transition-none",
									open
										? "[grid-template-rows:0fr]"
										: "[grid-template-rows:1fr]",
								)}
							>
								<span className="min-h-0 overflow-hidden">
									<span
										aria-hidden="true"
										className="mt-1 block min-h-9 line-clamp-2 font-normal text-[13px] leading-snug text-subtext0 sm:min-h-0 sm:text-sm"
									>
										{project.blurb}
									</span>
								</span>
							</span>
						</span>
						<ChevronDown
							aria-hidden="true"
							className={cn(
								"size-5 shrink-0 text-subtext0 transition-transform duration-[250ms] motion-reduce:transition-none",
								open && "rotate-180",
							)}
						/>
					</button>
				</h2>
			</div>
			<ExpandRegion open={open} id={regionId} labelledBy={buttonId}>
				<div className="nb-line-t p-4 sm:p-6">
					<ProjectLinks project={project} detail={detail} />
					<div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
						{seenOpen ? (
							<ExpandedImage
								project={project}
								detail={detail}
								reduceMotion={reducedMotion}
							/>
						) : null}
						<div className="min-w-0 max-w-[68ch]">
							<ProjectDetailBody project={project} detail={detail} />
						</div>
					</div>
				</div>
			</ExpandRegion>
		</li>
	);
}

function ExpandedImage({
	project,
	detail,
	reduceMotion,
}: {
	project: Project;
	detail: ProjectDetail;
	reduceMotion: boolean;
}) {
	const image =
		detail.image && !(reduceMotion && isAnimatedImage(detail.image))
			? detail.image
			: undefined;
	if (!image) {
		return (
			<div className="nb-well flex aspect-video w-full items-center justify-center">
				<img
					src={project.icon}
					alt=""
					width={96}
					height={96}
					loading="lazy"
					decoding="async"
					className="size-24 object-contain"
				/>
			</div>
		);
	}
	if (detail.imageFit === "contain") {
		return (
			<div className="flex w-full justify-center">
				<img
					src={image}
					width={detail.imageWidth}
					height={detail.imageHeight}
					alt={detail.imageAlt ?? `${project.name} screenshot`}
					loading="lazy"
					decoding="async"
					className="h-auto w-auto max-w-full object-contain max-h-[320px] lg:max-h-[520px]"
				/>
			</div>
		);
	}
	return (
		<img
			src={image}
			alt={detail.imageAlt ?? `${project.name} screenshot`}
			loading="lazy"
			decoding="async"
			className="nb-tile nb-line aspect-video w-full object-cover"
		/>
	);
}
