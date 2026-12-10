import { cn } from "~/lib/utils";
import type { ChoiceScope } from "./preview_scope";

/** One second rule marks the chosen card in every group on this page. */
const ACTIVE = "outline outline-2 outline-accent";

function Selected() {
	return (
		<span className="chip-in">
			<span className="nb-chip nb-accent">Selected</span>
		</span>
	);
}

/** The card every option in the style and palette groups is built on. */
export function ChoiceCard({
	selected,
	onClick,
	onIntent,
	scope,
	style,
	dataScheme,
	dataStyle,
	preview,
	label,
	blurb,
}: {
	selected: boolean;
	onClick: React.MouseEventHandler<HTMLButtonElement>;
	/** Fired on hover and focus, in time to warm a lazy stylesheet. */
	onIntent?: () => void;
	scope?: ChoiceScope;
	style?: React.CSSProperties;
	dataScheme?: string;
	dataStyle?: string;
	preview: React.ReactNode;
	label: string;
	blurb: string;
}) {
	return (
		<button
			type="button"
			aria-pressed={selected}
			onClick={onClick}
			onMouseEnter={onIntent}
			onFocus={onIntent}
			{...scope}
			data-scheme={dataScheme}
			data-style={dataStyle}
			style={style}
			className={cn(
				"nb-panel nb-lift min-w-0 p-6 text-left",
				selected && ACTIVE,
			)}
		>
			{preview}
			<span className="mt-4 flex min-w-0 flex-wrap items-baseline justify-between gap-2 sm:gap-4">
				<span className="min-w-0 text-lg font-extrabold tracking-[-0.02em] text-text">
					{label}
				</span>
				{selected ? <Selected /> : null}
			</span>
			<span className="mt-2 block text-[13px] leading-relaxed text-subtext0">
				{blurb}
			</span>
		</button>
	);
}
