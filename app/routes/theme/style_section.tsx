import { SectionLabel } from "~/components/layout/page_header";
import { CustomStyleEditor } from "~/components/theme/custom_editors/style_editor";
import { useTheme } from "~/lib/theme_context";
import { STYLES, type Style } from "~/lib/themes";
import { ChoiceCard } from "./choice_card";
import { CustomStyleCard } from "./custom_style_card";
import { accentScope } from "./preview_scope";
import { StylePreview } from "./style_preview";
import { wipeFrom } from "~/lib/wipe_lazy";
import { ensureStyleCss, styleCssReady } from "~/lib/style_css";
import { isCurrentStylePick, nextStylePick } from "./wipe";

function StyleOption({ option }: { option: Style }) {
	const { style, scheme, accent, setStyle } = useTheme();
	const active = style === option.id;

	return (
		<ChoiceCard
			selected={active}
			onIntent={() => void ensureStyleCss(option.id)}
			onClick={(event) => {
				const seq = nextStylePick();
				if (active) return;
				// Capture now: currentTarget is cleared once the handler returns,
				// and the delayed path reads this after the sheet loads.
				const card = event.currentTarget;
				const go = () => wipeFrom(card, () => setStyle(option.id));
				if (styleCssReady(option.id)) go();
				else
					void ensureStyleCss(option.id).then((ok) => {
						if (ok && isCurrentStylePick(seq)) go();
					});
			}}
			preview={
				<StylePreview
					selected={active}
					scope={accentScope(accent)}
					dataStyle={option.id}
					dataScheme={scheme}
				/>
			}
			label={option.label}
			blurb={option.blurb}
		/>
	);
}

export function StyleSection() {
	const { style } = useTheme();

	return (
		<section>
			<SectionLabel as="h2">Interface style</SectionLabel>

			<div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{STYLES.map((option) => (
					<StyleOption key={option.id} option={option} />
				))}
				<CustomStyleCard selected={style === "custom"} />
			</div>

			{style === "custom" ? (
				<div className="mt-6">
					<CustomStyleEditor />
				</div>
			) : null}
		</section>
	);
}
