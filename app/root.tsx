import {
	Component,
	lazy,
	type ReactNode,
	Suspense,
	useEffect,
	useRef,
	useState,
} from "react";
import {
	isRouteErrorResponse,
	Links,
	Meta,
	Outlet,
	Scripts,
	ScrollRestoration,
	useLocation,
} from "react-router";

import "./app.css";
import { SiteFooter } from "~/components/layout/site_footer";
import { SiteHeader } from "~/components/layout/site_header";
import { seo } from "~/lib/seo";
import { SITE } from "~/lib/site";
import { ThemeProvider } from "~/lib/theme_provider_core";
import { fontPreloadScript, themeBootScript } from "~/lib/themes";
import { NotFound } from "~/routes/__404/not_found";

export const meta = () => seo({ title: SITE.name });

// Escaped like React Router's own ld+json rendering, so a stray `<` in the
// site text can never close the script element early.
const websiteJsonLd = JSON.stringify({
	"@context": "https://schema.org",
	"@type": "WebSite",
	name: SITE.name,
	url: SITE.url,
	description: SITE.description,
})
	.replace(/&/g, "\\u0026")
	.replace(/</g, "\\u003c")
	.replace(/>/g, "\\u003e");

export const links = () => [
	{ rel: "icon", href: "/images/logo.svg", type: "image/svg+xml" },
	{ rel: "apple-touch-icon", href: "/images/apple-touch-icon.png" },
	{
		rel: "alternate",
		type: "application/rss+xml",
		title: `${SITE.name} posts`,
		href: "/rss.xml",
	},
	{
		rel: "alternate",
		type: "application/atom+xml",
		title: `${SITE.name} posts`,
		href: "/atom.xml",
	},
];

const Analytics = lazy(() =>
	import("@vercel/analytics/react").then((module) => ({
		default: module.Analytics,
	})),
);
const SpeedInsights = lazy(() =>
	import("@vercel/speed-insights/react").then((module) => ({
		default: module.SpeedInsights,
	})),
);

function DeferredTelemetry() {
	const [ready, setReady] = useState(false);

	useEffect(() => {
		const timer = window.setTimeout(() => setReady(true), 1500);
		return () => window.clearTimeout(timer);
	}, []);

	return (
		<Suspense fallback={null}>
			{ready ? (
				<>
					<SpeedInsights />
					<Analytics />
				</>
			) : null}
		</Suspense>
	);
}
class TelemetryBoundary extends Component<
	{ children: ReactNode },
	{ failed: boolean }
> {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	render() {
		return this.state.failed ? null : this.props.children;
	}
}

export function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html
			lang="en"
			className="dark"
			data-style="neobrutalist"
			data-scheme="mocha"
			data-accent="mauve"
			suppressHydrationWarning
		>
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				{/* Both schemes are painted, dark by default, so the canvas is not
				    white before the stylesheet lands. The boot script then pins the
				    one the visitor actually gets. */}
				<meta name="color-scheme" content="dark light" />
				{/* Browser chrome before hydration: the OS preference picks the
				    default for that brightness. Both are rewritten on mount. */}
				<meta
					name="theme-color"
					media="(prefers-color-scheme: dark)"
					content="#11111b"
				/>
				<meta
					name="theme-color"
					media="(prefers-color-scheme: light)"
					content="#dce0e8"
				/>
				<script dangerouslySetInnerHTML={{ __html: fontPreloadScript }} />
				<Meta />
				<Links />
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: websiteJsonLd }}
				/>
				{/* After the stylesheet link, so the browser starts the CSS request
				    before it parses this script. It still runs before first paint. */}
				<script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
			</head>
			<body className="min-h-dvh text-text antialiased">
				<a
					href="#main-content"
					className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-accent focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-on-accent"
				>
					Skip to content
				</a>
				{children}
				<ScrollRestoration />
				<Scripts />
				<TelemetryBoundary>
					<DeferredTelemetry />
				</TelemetryBoundary>
			</body>
		</html>
	);
}

function Shell({ children }: { children: React.ReactNode }) {
	const location = useLocation();
	const mainRef = useRef<HTMLElement>(null);
	const firstRender = useRef(true);
	// The entrance fade belongs to client-side navigations. On the first
	// load it would hold the page invisible while LCP candidates paint.
	const [enteredPath, setEnteredPath] = useState(location.pathname);
	const [animatePageIn, setAnimatePageIn] = useState(false);
	if (location.pathname !== enteredPath) {
		setEnteredPath(location.pathname);
		setAnimatePageIn(true);
	}

	useEffect(() => {
		if (firstRender.current) {
			firstRender.current = false;
			return;
		}
		mainRef.current?.focus({ preventScroll: true });
	}, [location.pathname]);
	return (
		<ThemeProvider>
			<SiteHeader />
			<main
				id="main-content"
				ref={mainRef}
				tabIndex={-1}
				className="mx-auto w-full max-w-[1240px] px-5 pb-10 pt-10 sm:pt-14"
			>
				<div
					key={location.pathname}
					className={
						animatePageIn ? "animate-[page-in_180ms_ease-out]" : undefined
					}
				>
					{children}
				</div>
			</main>
			<SiteFooter />
		</ThemeProvider>
	);
}

export default function App() {
	return (
		<Shell>
			<Outlet />
		</Shell>
	);
}

export function ErrorBoundary({ error }: { error: unknown }) {
	const status = isRouteErrorResponse(error) ? error.status : 500;
	return (
		<Shell>
			<NotFound status={status} />
		</Shell>
	);
}
