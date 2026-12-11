import { useTheme } from "~/lib/theme_context";
import { ChoiceCard } from "./choice_card";
import { accentScope, customPreview } from "./preview_scope";
import { StylePreview } from "./style_preview";
import { wipeFrom } from "~/lib/wipe_lazy";
import { nextStylePick } from "./wipe";

/** The same preview the built-ins get, painted from the style in storage. */
export function CustomStyleCard({ selected }: { selected: boolean }) {
	const { custom, mode, accent, darkScheme, lightScheme, setStyle } =
		useTheme();
	const scope = accentScope(accent);
	const lives = (mode === "dark" ? darkScheme : lightScheme) === "custom";

	return (
		<ChoiceCard
			selected={selected}
			onClick={(event) => {
				nextStylePick();
				if (selected) return;
				wipeFrom(event.currentTarget, () => setStyle("custom"));
			}}
			preview={
				<StylePreview
					selected={selected}
					scope={scope}
					style={{ ...customPreview(mode, custom, lives), ...scope.style }}
					dataStyle="custom"
				/>
			}
			label="Custom"
			blurb={
				custom.style
					? "Your own shape and material."
					: "Build a look the catalog does not have."
			}
		/>
	);
}
