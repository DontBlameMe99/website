import { Waypoints } from "lucide-react";
import { useInViewOnce } from "~/hooks/use_inview_once";
import { useState } from "react";
import { Chip, Panel } from "~/components/post/kit";

/* --------------------------------------------------------------- graph ---- */

type Edge = [number, number];

const NODES: [number, number][] = [
	[160, 114],
	[92, 58],
	[54, 128],
	[86, 190],
	[150, 208],
	[214, 190],
	[264, 146],
	[258, 76],
	[204, 38],
	[134, 42],
	[34, 74],
	[26, 168],
	[206, 112],
	[118, 152],
	[242, 152],
	[188, 158],
];

const BASE_EDGES: Edge[] = [
	[0, 1],
	[0, 9],
	[0, 13],
	[0, 12],
	[1, 2],
	[2, 3],
	[3, 4],
	[4, 5],
	[5, 6],
	[6, 7],
	[7, 8],
	[8, 9],
	[10, 1],
	[10, 2],
	[10, 11],
	[11, 3],
	[12, 6],
	[12, 14],
	[15, 5],
	[15, 13],
];

const hexId = (index: number) =>
	`#${(0x3f0 + index * 0x47).toString(16).padStart(4, "0")}`;
const edgeKey = ([a, b]: Edge) => `${a}-${b}`;

export function NoteGraphFigure() {
	const { ref: graphRef, inView } = useInViewOnce<SVGSVGElement>();
	const [active, setActive] = useState<number | null>(null);

	const neighbours = new Set<number>();
	if (active !== null) {
		for (const [a, b] of BASE_EDGES) {
			if (a === active) neighbours.add(b);
			if (b === active) neighbours.add(a);
		}
	}

	const lit = (a: number, b: number) =>
		active === null || a === active || b === active;

	return (
		<Panel
			title="note graph"
			icon={<Waypoints className="size-3.5" />}
			footer="Hover or focus a note to light its links."
		>
			<svg
				ref={graphRef}
				viewBox="0 0 320 230"
				className="block w-full select-none"
				role="group"
				aria-label="A toy note graph: sixteen notes and the links between them"
			>
				{BASE_EDGES.map((edge, index) => {
					const [a, b] = edge;
					const key = edgeKey(edge);
					const touched = active !== null && (a === active || b === active);
					return (
						<line
							key={key}
							x1={NODES[a][0]}
							y1={NODES[a][1]}
							x2={NODES[b][0]}
							y2={NODES[b][1]}
							stroke={touched ? "var(--mauve)" : "var(--overlay0)"}
							strokeLinecap="round"
							opacity={lit(a, b) ? 0.85 : 0.16}
							strokeWidth={touched ? 1.6 : 1}
							pathLength={1}
							style={{
								strokeDasharray: 1,
								strokeDashoffset: inView ? 0 : 1,
								transition: `stroke-dashoffset 350ms ease-out ${index * 30}ms, opacity 150ms ease-out, stroke-width 150ms ease-out`,
							}}
						/>
					);
				})}
				{NODES.map(([x, y], index) => {
					const isActive = index === active;
					const isNeighbour = neighbours.has(index);
					const dim = active !== null && !isActive && !isNeighbour;
					return (
						<g
							key={hexId(index)}
							role="button"
							tabIndex={0}
							aria-label={`Note ${hexId(index)}, ${BASE_EDGES.filter(([a, b]) => a === index || b === index).length} links`}
							onFocus={() => setActive(index)}
							onBlur={() => setActive(null)}
							onKeyDown={(event) => {
								if (event.key === "Enter" || event.key === " ") {
									event.preventDefault();
									setActive(index);
								}
							}}
							onPointerEnter={() => setActive(index)}
							data-note={index}
							onPointerLeave={(event) => {
								const focused =
									event.currentTarget.ownerSVGElement?.querySelector(
										"[data-note]:focus",
									);
								setActive(
									focused ? Number(focused.getAttribute("data-note")) : null,
								);
							}}
							style={{
								opacity: dim ? 0.35 : 1,
								transition: "opacity 150ms ease-out",
							}}
						>
							<circle cx={x} cy={y} r={12} fill="transparent" />
							<circle
								cx={x}
								cy={y}
								r={isActive ? 7 : 4.5}
								fill={
									isActive
										? "var(--mauve)"
										: isNeighbour
											? "var(--lavender)"
											: "var(--overlay2)"
								}
								stroke="var(--base)"
								strokeWidth={1.5}
								style={{ transition: "r 200ms ease-out" }}
							/>
							{isActive ? (
								<text
									x={x + 10}
									y={y - 8}
									fill="var(--mauve)"
									fontSize={8}
									fontFamily="var(--font-sans)"
									className="animate-[enter_200ms_ease-out_both]"
								>
									{hexId(index)}
								</text>
							) : null}
						</g>
					);
				})}
			</svg>
			<div
				aria-live="polite"
				className="mt-2 flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1  text-[11px] text-overlay1"
			>
				<span
					key={active ?? "idle"}
					className="inline-flex items-center gap-2 animate-[enter_140ms_ease-out_both] [--anim-from:translateY(4px)]"
				>
					{active === null ? (
						<span className="text-overlay1">hover or focus a note</span>
					) : (
						<>
							<Chip>{hexId(active)}</Chip>
							<span className="text-subtext0">
								note {String(active + 1).padStart(2, "0")}
							</span>
							<span className="text-overlay1">links {neighbours.size}</span>
						</>
					)}
				</span>
				<span className="ml-auto tabular-nums text-overlay1">
					{BASE_EDGES.length} edges
				</span>
			</div>
		</Panel>
	);
}
