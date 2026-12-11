import { SectionLabel } from "~/components/layout/page_header";
import { CustomPaletteEditor } from "~/components/theme/custom_editors/palette_editor";
import { useTheme } from "~/lib/theme_context";
import type { ColorScheme, Mode, SchemeChoice } from "~/lib/themes";
import { ChoiceCard } from "./choice_card";
import { CustomPaletteCard } from "./custom_palette_card";
import { ensureSchemeCss } from "~/lib/style_css";
import { accentScope, tokenStyle } from "./preview_scope";
import { pickPalette } from "./wipe";

function PaletteOption({
	option,
	selected,
}: {
	option: ColorScheme;
	selected: boolean;
}) {
	const { style, mode, accent, custom, setScheme } = useTheme();
	const scope = accentScope(accent);

	return (
		<ChoiceCard
			selected={selected}
			scope={scope}
			style={{
				...tokenStyle(style === "custom" ? custom.style : null),
				...scope.style,
			}}
			onIntent={() => void ensureSchemeCss(option.id)}
			onClick={(event) =>
				pickPalette(
					event,
					selected,
					option.mode !== mode,
					() => setScheme(option.id),
					option.id,
					option.mode,
				)
			}
			dataScheme={option.id}
			dataStyle={style}
			preview={<span aria-hidden="true" className="theme-swatches nb-line" />}
			label={option.label}
			blurb={option.blurb}
		/>
	);
}

/** One brightness of the catalog: its cards and, when chosen, its editor. */
export function PaletteGroup({
	label,
	mode,
	options,
	selected,
}: {
	label: string;
	mode: Mode;
	options: readonly ColorScheme[];
	selected: SchemeChoice;
}) {
	const { mode: active } = useTheme();
	const live = active === mode;

	return (
		<section>
			<SectionLabel as="h2">
				{label}
				{live ? " (in use)" : null}
			</SectionLabel>

			<div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{options.map((option) => (
					<PaletteOption
						key={option.id}
						option={option}
						selected={selected === option.id}
					/>
				))}
				<CustomPaletteCard mode={mode} selected={selected === "custom"} />
			</div>

			{selected === "custom" ? (
				<div className="mt-6">
					<CustomPaletteEditor mode={mode} />
				</div>
			) : null}
		</section>
	);
}
