import { SITE } from "./site";

const DEFAULT_IMAGE = `${SITE.url}/images/avatar-square.png`;

type SeoArgs = {
	title: string;
	description?: string;
	image?: string;
	type?: "website" | "article";
};

/** The document title: the site's own name, or a page name joined with it. */
function documentTitle(title: string): string {
	return title === SITE.name ? title : `${title} | ${SITE.name}`;
}

export function seo({
	title,
	description = SITE.description,
	image = DEFAULT_IMAGE,
	type: openGraphType = "website",
}: SeoArgs) {
	const fullTitle = documentTitle(title);
	return [
		{ title: fullTitle },
		{ name: "description", content: description },
		{ property: "og:title", content: fullTitle },
		{ property: "og:description", content: description },
		{ property: "og:type", content: openGraphType },
		{ property: "og:site_name", content: SITE.name },
		{ property: "og:image", content: image },
		{ name: "twitter:card", content: "summary_large_image" },
		{ name: "twitter:title", content: fullTitle },
		{ name: "twitter:description", content: description },
		{ name: "twitter:image", content: image },
	];
}
