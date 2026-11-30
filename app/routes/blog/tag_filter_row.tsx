import { useRef } from "react";
import { GlassMarker } from "~/components/ui/glass_marker";
import { useGlassMarker } from "~/hooks/use_glass_marker";
import { allTags } from "~/lib/posts";
import { cn } from "~/lib/utils";
import { useFilterPill } from "./use_filter_pill";

/**
 * One tag filter chip. The pressed state owns selection. Material and glass
 * move a shared pill behind the selected label.
 */
function TagChip({
	label,
	selected,
	onClick,
	activeRef,
}: {
	label: string;
	selected: boolean;
	onClick: () => void;
	activeRef?: React.Ref<HTMLButtonElement>;
}) {
	return (
		<button
			type="button"
			data-filter={label}
			onClick={onClick}
			aria-pressed={selected}
			ref={activeRef}
			className={cn(
				"nb-chip filter-chip transition-colors",
				selected
					? "nb-accent"
					: "text-subtext0 hover:bg-surface0 hover:text-text",
			)}
		>
			{label}
		</button>
	);
}

/** Every tag as a chip, with the material pill and the glass marker behind it. */
export function TagFilterRow({
	tag,
	material,
	glass,
	onClear,
	onToggle,
}: {
	tag: string | null;
	material: boolean;
	glass: boolean;
	onClear: () => void;
	onToggle: (value: string) => void;
}) {
	const activeChip = useRef<HTMLButtonElement>(null);
	const { rowRef, pill } = useFilterPill(material, tag ?? "All");
	const selectedTag =
		tag === null || allTags.includes(tag) ? (tag ?? "all") : "none";
	const scopeRef = useGlassMarker<HTMLDivElement>(
		activeChip,
		glass,
		selectedTag === "none" ? null : selectedTag,
	);

	return (
		<div
			ref={(node) => {
				rowRef.current = node;
				scopeRef.current = node;
			}}
			className={cn(
				"relative flex flex-wrap gap-2",
				glass && "glass-marker-scope",
			)}
		>
			{material ? (
				<span
					aria-hidden="true"
					className="filter-pill"
					style={{
						transform: `translate(${pill.x}px, ${pill.y}px)`,
						width: pill.width,
						height: pill.height,
					}}
				/>
			) : null}
			<GlassMarker visible={glass} />
			<TagChip
				label="All"
				selected={tag === null}
				activeRef={tag === null ? activeChip : undefined}
				onClick={onClear}
			/>
			{allTags.map((value) => (
				<TagChip
					key={value}
					label={value}
					selected={tag === value}
					activeRef={tag === value ? activeChip : undefined}
					onClick={() => onToggle(value)}
				/>
			))}
		</div>
	);
}
