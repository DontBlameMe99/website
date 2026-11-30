import { cn } from "~/lib/utils";
import { DEFAULT_ACCENT } from "./accent";

type ChipProps = {
	children: React.ReactNode;
	accent?: string;
	className?: string;
};

/** A small filled pill for labels, tags and inline status. */
export function Chip({
	children,
	accent = DEFAULT_ACCENT,
	className,
}: ChipProps) {
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 nb-line px-2 py-1 text-[11px] font-bold leading-relaxed text-on-accent nb-shadow-sm",
				className,
			)}
			style={{ background: accent }}
		>
			{children}
		</span>
	);
}

type StatProps = {
	label: string;
	value: React.ReactNode;
	hint?: string;
};

/** One figure with its label above and an optional hint below. */
export function Stat({ label, value, hint }: StatProps) {
	return (
		<div className="not-prose nb-line nb-shadow-sm nb-fill px-3 py-2">
			<div className="text-[11px] uppercase tracking-[0.12em] text-overlay1">
				{label}
			</div>
			<div className="mt-0.5  text-sm text-text">{value}</div>
			{hint ? (
				<div className="mt-0.5 text-[11px] text-overlay1">{hint}</div>
			) : null}
		</div>
	);
}
