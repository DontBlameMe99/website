import { useLayoutEffect } from "react";
import { PageHeader } from "~/components/layout/page_header";
import { ThemeShare } from "~/components/theme/custom_editors/theme_share";
import { seo } from "~/lib/seo";
import { ensureAllSchemeCss } from "~/lib/style_css";
import { SentenceVariant } from "./variants";

export const meta = () =>
	seo({
		title: "Theme",
		description:
			"Describe the site you want in one sentence, tap a word to change it, or pick from every exact style, colorscheme, and accent.",
	});

export default function ThemePage() {
	// Palette previews paint in every scheme, and all scheme sheets
	// together are about 10KB, so they stay eager. Style sheets load on
	// intent or selection instead: pulling all of them here cost 207KB
	// for previews nobody asked for.
	useLayoutEffect(() => {
		void ensureAllSchemeCss();
	}, []);

	return (
		<div>
			<PageHeader title="Theme" />
			<div className="mt-16">
				<SentenceVariant />
			</div>
			<div className="mt-14">
				<ThemeShare />
			</div>
		</div>
	);
}
