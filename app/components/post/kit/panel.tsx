import { cn } from "~/lib/utils";

type PanelProps = {
	title?: string;
	icon?: React.ReactNode;
	children: React.ReactNode;
	className?: string;
	footer?: React.ReactNode;
};

/** A titled well: optional title bar, a body, and an optional footer note. */
export function Panel({
	title,
	icon,
	children,
	className,
	footer,
}: PanelProps) {
	return (
		<div className={cn("not-prose my-8 overflow-hidden nb-well", className)}>
			{title ? (
				<div className="flex items-center gap-2 nb-line-b kit-titlebar px-3 py-2">
					<span className="text-accent">{icon}</span>
					<span className="text-[11px] uppercase tracking-[0.14em] text-overlay1">
						{title}
					</span>
				</div>
			) : null}
			<div className="p-3 sm:p-4">{children}</div>
			{footer ? (
				<div className="nb-line-t px-3 py-2 text-[11px] text-overlay1">
					{footer}
				</div>
			) : null}
		</div>
	);
}
