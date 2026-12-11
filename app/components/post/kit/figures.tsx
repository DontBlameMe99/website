import { useInViewOnce } from "~/hooks/use_inview_once";
import { DEFAULT_ACCENT } from "./accent";

/** Share of the tallest bar, as the width CSS wants. */
function barWidth(value: number, ceiling: number): string {
	return `${(value / ceiling) * 100}%`;
}

type BarsProps = {
	data: { label: string; value: number }[];
	accent?: string;
	max?: number;
	format?: (value: number) => string;
};

/** Labeled bars that fill on first view. The tallest sets the scale. */
export function Bars({
	data,
	accent = DEFAULT_ACCENT,
	max,
	format = (value: number) => String(value),
}: BarsProps) {
	const { ref, inView } = useInViewOnce<HTMLDivElement>();
	const ceiling = max ?? Math.max(...data.map((entry) => entry.value), 1);
	return (
		<div ref={ref} className="not-prose space-y-2.5">
			{data.map((entry, index) => (
				<div
					key={entry.label}
					className="grid grid-cols-[minmax(0,6rem)_1fr_auto] items-center gap-2 sm:grid-cols-[7.5rem_1fr_auto] sm:gap-3"
				>
					<span className="truncate text-[11px] text-subtext0">
						{entry.label}
					</span>
					<div className="h-3 overflow-hidden nb-line bg-surface0">
						<div
							className="h-full transition-transform ease-out"
							style={{
								background: accent,
								opacity: 1 - index * 0.1,
								transform: inView ? "scaleX(1)" : "scaleX(0)",
								transformOrigin: "left",
								transitionDelay: `${index * 60}ms`,
								transitionDuration: "800ms",
								width: barWidth(entry.value, ceiling),
							}}
						/>
					</div>
					<span className="text-[11px] tabular-nums text-overlay1">
						{format(entry.value)}
					</span>
				</div>
			))}
		</div>
	);
}

const SPARKLINE_WIDTH = 320;

/** An SVG path through the points, scaled to the box. */
function sparklinePath(points: number[], height: number): string {
	const max = Math.max(...points, 0);
	const min = Math.min(...points, 0);
	const range = max - min || 1;
	return points
		.map((point, index) => {
			const x = (index / Math.max(points.length - 1, 1)) * SPARKLINE_WIDTH;
			const y = height - ((point - min) / range) * (height - 8) - 4;
			return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
		})
		.join(" ");
}

type SparklineProps = {
	points: number[];
	accent?: string;
	height?: number;
	label?: string;
};

/** A single trend line that draws itself on first view. */
export function Sparkline({
	points,
	accent = DEFAULT_ACCENT,
	height = 64,
	label,
}: SparklineProps) {
	const { ref, inView } = useInViewOnce<SVGSVGElement>();

	return (
		<figure className="not-prose my-6 space-y-1.5">
			<svg
				ref={ref}
				viewBox={`0 0 ${SPARKLINE_WIDTH} ${height}`}
				className="w-full"
				role="img"
				aria-label={label ?? "trend"}
				preserveAspectRatio="none"
				style={{ height }}
			>
				<path
					d={sparklinePath(points, height)}
					fill="none"
					stroke={accent}
					strokeWidth={2}
					strokeLinecap="round"
					pathLength={1}
					style={{
						strokeDasharray: 1,
						strokeDashoffset: inView ? 0 : 1,
						transition: "stroke-dashoffset 1200ms ease-out",
					}}
				/>
			</svg>
			{label ? (
				<figcaption className="text-[11px] text-overlay1">{label}</figcaption>
			) : null}
		</figure>
	);
}

/** The traffic-light dots a window chrome figure opens with. */
export function WindowDots() {
	return (
		<span className="flex items-center gap-1">
			{["--traffic-red", "--traffic-yellow", "--traffic-green"].map((token) => (
				<span
					key={token}
					className="size-2 ring-1 ring-black/20"
					style={{ background: `var(${token})` }}
				/>
			))}
		</span>
	);
}
