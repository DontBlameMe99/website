import { cn } from "~/lib/utils";

type PageHeaderProps = {
	title: React.ReactNode;
	className?: string;
};

/**
 * The masthead every page shares: the title.
 */
export function PageHeader({ title, className }: PageHeaderProps) {
	return (
		<header className={cn("nb-line-t pt-4 page-window", className)}>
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
