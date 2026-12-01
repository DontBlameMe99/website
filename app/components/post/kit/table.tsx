/** A table that scrolls sideways stays reachable, and named, from the keyboard. */
export function TableWrap({
	label,
	children,
}: {
	label: string;
	children: React.ReactNode;
}) {
	return (
		// A named section is the region a scroll container should be.
		<section
			className="table-wrap"
			aria-label={label}
			// biome-ignore lint/a11y/noNoninteractiveTabindex: wide tables scroll sideways
			tabIndex={0}
		>
			{children}
		</section>
	);
}
