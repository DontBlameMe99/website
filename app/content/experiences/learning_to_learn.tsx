import { useInViewOnce } from "~/hooks/use_inview_once";
import { Chip, Panel, WindowDots } from "~/components/post/kit";
import { cn } from "~/lib/utils";

/* The figures avoid document state, so the post still prerenders. Aggressive
   motion steps aside for reduced-motion readers. */

/* --- one hour a day ------------------------------------------------------ */

const HOURS_PER_YEAR = 365;

export function HourAccumulator() {
	const minutes = 60;
	const { ref: dotsRef, inView } = useInViewOnce<HTMLDivElement>();
	const hours = Math.round((minutes * HOURS_PER_YEAR) / 60);
	const filled = hours;

	return (
		<Panel title="hours.app" icon={<WindowDots />} footer="one dot per hour">
			<div className="space-y-4">
				<div className="flex flex-wrap items-end justify-between gap-2">
					<div>
						<div className="flex items-baseline gap-1.5">
							<span
								key={hours}
								className="inline-block text-3xl leading-none tabular-nums text-accent animate-[enter_300ms_ease-out_both] [--anim-from:scale(0.86)]"
							>
								{hours}
							</span>
							<span className="text-[11px] text-overlay1">hours / year</span>
						</div>
						<div className="mt-1  text-[11px] text-overlay1">
							{minutes} min a day, every day
						</div>
					</div>
					<Chip accent="var(--teal)">1 h a day, 365 h a year</Chip>
				</div>

				<div
					ref={dotsRef}
					style={{
						clipPath: inView ? "inset(0% 0% 0% 0%)" : "inset(0% 100% 0% 0%)",
						transition: "clip-path 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
					}}
					className="flex flex-wrap gap-[2px] sm:gap-[3px]"
					aria-hidden="true"
				>
					{Array.from({ length: HOURS_PER_YEAR }, (_, index) => (
						<span
							key={index}
							className={cn(
								"size-[5px] transition-colors duration-500 motion-reduce:transition-none sm:size-[6px]",
								index < filled ? "bg-accent" : "bg-surface0",
							)}
						/>
					))}
				</div>
				<span className="sr-only">
					{minutes} minutes a day fills {filled} of {HOURS_PER_YEAR} hours.
				</span>
			</div>
		</Panel>
	);
}
