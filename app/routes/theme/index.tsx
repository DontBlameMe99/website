import { useLayoutEffect } from "react";
import { PageHeader } from "~/components/layout/page_header";
import { ThemeShare } from "~/components/theme/custom_editors/theme_share";
import { seo } from "~/lib/seo";
import { useTheme } from "~/lib/theme_context";
import { ensureAllStyleCss } from "~/lib/style_css";
import { DARK_SCHEMES, LIGHT_SCHEMES } from "~/lib/themes";
import { AccentSection } from "./accent_section";
import { PaletteGroup } from "./palette_section";
import { StyleSection } from "./style_section";

export const meta = () =>
	seo({
		title: "Theme",
		description:
			"Pick the interface style, the colorscheme used in dark and light, and the accent color, or build your own palette and style.",
	});

export default function ThemePage() {
	const { darkScheme, lightScheme } = useTheme();
	// Previews paint in every style. On a first load the boot script already
	// inserted all eight sheets. This covers arriving here by client router.
	useLayoutEffect(() => {
		void ensureAllStyleCss();
	}, []);

	return (
		<div>
			<PageHeader
				index="06"
				label="Theme"
				title="Make it yours."
				lead="Pick your preferred design. You decide what you enjoy."
			/>

			<div className="mt-14 flex flex-col gap-12">
				<AccentSection />

				<StyleSection />

				<PaletteGroup
					label="Dark colorscheme"
					mode="dark"
					options={DARK_SCHEMES}
					selected={darkScheme}
				/>

				<PaletteGroup
					label="Light colorscheme"
					mode="light"
					options={LIGHT_SCHEMES}
					selected={lightScheme}
				/>

				<ThemeShare />
			</div>
		</div>
	);
}
