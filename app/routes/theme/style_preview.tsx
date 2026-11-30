import type { ChoiceScope } from "./preview_scope";

/**
 * The style preview a card shows: the chosen style gets the panel, chip, button
 * and body text sample, an unselected one a strip of swatches.
 */
export function StylePreview({
	selected,
	scope,
	style,
	dataStyle,
	dataScheme,
}: {
	selected: boolean;
	scope: ChoiceScope;
	style?: React.CSSProperties;
	dataStyle: string;
	dataScheme?: string;
}) {
	return (
		<span
			{...scope}
			data-style={dataStyle}
			data-scheme={dataScheme}
			style={style ?? scope.style}
			aria-hidden="true"
			className={
				selected
					? "nb-well flex h-28 flex-col justify-between gap-2 p-3"
					: "nb-well flex h-28 items-center p-3"
			}
		>
			{selected ? (
				<>
					<span className="nb-panel flex items-center justify-between gap-2 p-2">
						<span className="text-[11px] font-bold text-text">Panel</span>
						<span className="nb-chip nb-accent">Chip</span>
					</span>
					<span className="flex items-center gap-2">
						<span className="nb-button px-2 py-1 text-[11px]">Button</span>
						<span className="text-[11px] text-subtext0">Body text</span>
					</span>
				</>
			) : (
				<span className="theme-swatches nb-line w-full" />
			)}
		</span>
	);
}
