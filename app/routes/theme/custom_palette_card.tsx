import { useTheme } from "~/lib/theme_context";
import type { Mode } from "~/lib/themes";
import { cn } from "~/lib/utils";
import { ChoiceCard } from "./choice_card";
import { tokenStyle } from "./preview_scope";
import { pickPalette } from "./wipe";

/** A palette with no built-in preview: these colors come from storage. */
export function CustomPaletteCard({
	mode,
	selected,
}: {
	mode: Mode;
	selected: boolean;
}) {
	const { custom, mode: active, accent, setScheme } = useTheme();
	const palette = custom[mode];

	const accentFill = accent.kind === "hue" ? palette?.[accent.hue] : accent.hex;

	return (
		<ChoiceCard
			selected={selected}
			onClick={(event) =>
				pickPalette(
					event,
					selected,
					mode !== active,
					() => setScheme("custom", mode),
					undefined,
					mode,
				)
			}
			preview={
				<span
					aria-hidden="true"
					className={cn(
						"theme-swatches nb-line",
						!palette && "is-empty border-dashed",
					)}
					style={
						palette
							? ({
									...tokenStyle(palette),
									"--swatch-accent": accentFill,
								} as React.CSSProperties)
							: undefined
					}
				/>
			}
			label="Custom"
			blurb={
				palette
					? "Your own palette. Every color is yours to edit."
					: "Any colorscheme you like, starting from the one in use."
			}
		/>
	);
}
