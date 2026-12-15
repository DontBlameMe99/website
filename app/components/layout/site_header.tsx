import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { ThemeToggle } from "~/components/layout/theme_toggle";
import { GlassMarker } from "~/components/ui/glass_marker";
import { ScrollProgress } from "~/components/ui/scroll_progress";
import { useGlassMarker } from "~/hooks/use_glass_marker";
import { NAV, SITE } from "~/lib/site";
import { useTheme } from "~/lib/theme_context";
import { cn } from "~/lib/utils";

const NAV_ITEMS = NAV.filter((item) => item.to !== "/");

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
	cn(
		"nav-link inline-flex items-center px-0.5 py-2 text-[10px] uppercase tracking-[0.04em] transition-colors hover:text-accent sm:px-1.5 sm:text-meta sm:tracking-[0.12em]",
		isActive
			? "text-text underline decoration-2 underline-offset-[6px]"
			: "text-subtext0",
	);

function isActiveNav(pathname: string, to: string) {
	const current = pathname.toLowerCase();
	const target = to.toLowerCase();
	return current === target || current.startsWith(`${target}/`);
}

type PillBox = { x: number; width: number };

/** The active link's box, in the nav's own coordinates. */
function pillFor(nav: HTMLElement, href: string): PillBox | null {
	const link = nav.querySelector<HTMLAnchorElement>(`a[href="${href}"]`);
	if (!link) return null;
	const navBox = nav.getBoundingClientRect();
	const linkBox = link.getBoundingClientRect();
	return { x: linkBox.left - navBox.left, width: linkBox.width };
}

export function SiteHeader() {
	const { style } = useTheme();
	const material = style === "material";
	const glass = style === "glassmorphism";
	const location = useLocation();
	const pathname = location.pathname;
	const navRef = useRef<HTMLElement>(null);
	const activeNav = useRef<HTMLAnchorElement>(null);
	const [pill, setPill] = useState<PillBox>({ x: 0, width: 0 });
	const scopeRef = useGlassMarker<HTMLElement>(activeNav, glass, pathname);
	const headerRef = useRef<HTMLElement>(null);

	// Sticky content below the header reads this instead of hardcoding heights.
	useLayoutEffect(() => {
		const header = headerRef.current;
		if (!header) return;
		const measure = () => {
			document.documentElement.style.setProperty(
				"--site-header-h",
				`${header.offsetHeight + (parseFloat(getComputedStyle(header).marginTop) || 0)}px`,
			);
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(header);
		return () => observer.disconnect();
	}, []);

	const activeHref =
		NAV_ITEMS.find((item) => isActiveNav(pathname, item.to))?.to ?? null;

	useLayoutEffect(() => {
		if (!material) return;

		const nav = navRef.current;
		if (!nav) return;
		const measure = () => {
			const box = activeHref ? pillFor(nav, activeHref) : null;
			if (box) setPill(box);
		};

		measure();
		// The pill follows the link's box, which the webfont swap and a label
		// change can both move without a window resize.
		const observer = new ResizeObserver(measure);
		observer.observe(nav);
		let live = true;
		void document.fonts.ready.then(() => {
			if (live) measure();
		});
		return () => {
			live = false;
			observer.disconnect();
		};
	}, [activeHref, material]);

	/* The glass marker follows whichever link React Router marked as current. */
	const trackActiveNav = (node: HTMLAnchorElement | null) => {
		if (node?.getAttribute("aria-current") === "page") activeNav.current = node;
		else if (!node || activeNav.current === node) activeNav.current = null;
	};

	return (
		<header
			ref={headerRef}
			className="site-header sticky top-0 z-40 nb-page nb-chrome"
		>
			<div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 sm:h-16 sm:flex-nowrap sm:gap-10 sm:px-5 sm:py-0">
				<NavLink
					to="/"
					end
					aria-label={`${SITE.name}, home`}
					className="flex min-w-0 items-center gap-2 text-[11px] font-extrabold uppercase tracking-[-0.01em] text-text transition-colors hover:text-accent sm:text-[13px]"
				>
					<img
						src="/images/logo.svg"
						alt=""
						width={28}
						height={28}
						className="size-6 shrink-0 nb-line nb-fill object-contain p-px sm:size-7"
					/>
					<span>{SITE.name}</span>
				</NavLink>

				<span className="order-2 ml-auto sm:order-3 sm:ml-0">
					<ThemeToggle />
				</span>

				<nav
					ref={(node) => {
						navRef.current = node;
						scopeRef.current = node;
					}}
					aria-label="Primary"
					className="order-3 flex w-full items-center gap-0.5 sm:order-3 sm:ml-auto sm:w-auto sm:gap-7"
				>
					{material ? (
						<span
							aria-hidden="true"
							className="nav-pill"
							style={{
								transform: `translateX(${pill.x}px)`,
								width: pill.width,
								opacity: activeHref ? 1 : 0,
							}}
						/>
					) : null}
					<GlassMarker visible={glass} />
					{NAV_ITEMS.map((item) => (
						<NavLink
							key={item.to}
							to={item.to}
							prefetch="intent"
							className={navLinkClass}
							ref={trackActiveNav}
						>
							{item.label}
						</NavLink>
					))}
				</nav>
			</div>
			{/* The reading bar is the header's bottom rule: accent behind you,
			    edge ahead. It moves with the two-row mobile header instead of
			    crossing it. */}
			<div className="relative h-[var(--bw)] bg-[var(--edge)]">
				<ScrollProgress className="pointer-events-none absolute inset-0 bg-accent" />
			</div>
		</header>
	);
}
