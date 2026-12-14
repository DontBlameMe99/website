import type { MetaDescriptor } from "react-router";
import { SITE } from "./site";

const DEFAULT_IMAGE = `${SITE.url}/images/avatar-square.png`;

/** Absolute URL for a site path. Absolute URLs pass through unchanged. */
export function absoluteUrl(url: string): string {
	return /^https?:\/\//.test(url)
		? url
		: `${SITE.url}/${url.replace(/^\//, "")}`;
}

type SeoArgs = {
	title: string;
	description?: string;
	image?: string;
	url?: string;
	type?: "website" | "article";
	publishedTime?: string;
	modifiedTime?: string;
	imageWidth?: number;
	imageHeight?: number;
	imageAlt?: string;
};

/** The document title: the site's own name, or a page name joined with it. */
function documentTitle(title: string): string {
	return title === SITE.name ? title : `${title} | ${SITE.name}`;
}

export function seo({
	title,
	description = SITE.description,
	image = DEFAULT_IMAGE,
	url,
	type: openGraphType = "website",
	publishedTime,
	modifiedTime,
	imageWidth,
	imageHeight,
	imageAlt,
}: SeoArgs): MetaDescriptor[] {
	const fullTitle = documentTitle(title);
	const resolvedImage = absoluteUrl(image);
	const canonical = url ? absoluteUrl(url) : undefined;
	return [
		{ title: fullTitle },
		{ name: "description", content: description },
		{ property: "og:title", content: fullTitle },
		{ property: "og:description", content: description },
		{ property: "og:type", content: openGraphType },
		{ property: "og:site_name", content: SITE.name },
		{ property: "og:image", content: resolvedImage },
		...(canonical
			? [
					{ tagName: "link", rel: "canonical", href: canonical },
					{ property: "og:url", content: canonical },
				]
			: []),
		...(publishedTime
			? [{ property: "article:published_time", content: publishedTime }]
			: []),
		...(modifiedTime
			? [{ property: "article:modified_time", content: modifiedTime }]
			: []),
		...(imageWidth !== undefined
			? [{ property: "og:image:width", content: String(imageWidth) }]
			: []),
		...(imageHeight !== undefined
			? [{ property: "og:image:height", content: String(imageHeight) }]
			: []),
		...(imageAlt ? [{ property: "og:image:alt", content: imageAlt }] : []),
		{ name: "twitter:card", content: "summary_large_image" },
		{ name: "twitter:title", content: fullTitle },
		{ name: "twitter:description", content: description },
		{ name: "twitter:image", content: resolvedImage },
	];
}
