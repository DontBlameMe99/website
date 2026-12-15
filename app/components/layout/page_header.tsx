import { cn } from "~/lib/utils";

type PageHeaderProps = {
	index: string;
	label: string;
	meta?: React.ReactNode;
	title: React.ReactNode;
	className?: string;
};

/**
 * The masthead every page shares: a numbered label block and the title.
 */
export function PageHeader({
	index,
	label,
	meta,
	title,
	className,
}: PageHeaderProps) {
	return (
		<header className={cn("nb-line-t pt-4 page-window", className)}>
			<div className="flex items-baseline justify-between gap-6">
				<span className="nb-chip nb-accent uppercase tracking-[0.1em]">
					{index}
					<span className="mx-1">/</span>
					{label}
				</span>
				<span className="flex items-center gap-3">
					{meta ? (
						<span className="text-meta uppercase tracking-[0.12em]">
							{meta}
						</span>
					) : null}
				</span>
			</div>

			<h1 className="mt-12 text-page-title text-text">{title}</h1>
		</header>
	);
}

type SectionLabelProps = {
	children: React.ReactNode;
	className?: string;
	as?: "p" | "h2";
};

/** A left-rail or section label: small, bold, ruled. */
export function SectionLabel({
	children,
	className,
	as: Tag = "p",
}: SectionLabelProps) {
	return (
		<Tag className={cn("nb-line-b pb-2 text-label text-text", className)}>
			{children}
		</Tag>
	);
}
