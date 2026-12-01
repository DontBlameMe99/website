import { useId } from "react";
import { DEFAULT_ACCENT } from "./accent";

type RangeProps = {
	value: number;
	onChange: (value: number) => void;
	min?: number;
	max?: number;
	step?: number;
	label?: string;
	valueText?: string;
	accent?: string;
};

/** Share of the track already filled, as the gradient wants it. */
function fillPercent(value: number, min: number, max: number): number {
	return ((value - min) / (max - min)) * 100;
}

/** A slider whose filled part and readout follow the same value. */
export function Range({
	value,
	onChange,
	min = 0,
	max = 100,
	step = 1,
	label,
	valueText,
	accent = DEFAULT_ACCENT,
}: RangeProps) {
	const percent = fillPercent(value, min, max);
	const id = useId();
	return (
		<div className="not-prose block space-y-2">
			{label ? (
				<span className="flex items-baseline justify-between  text-[11px] text-subtext0">
					<label htmlFor={id}>{label}</label>
					{/* The slider's own value text carries this for assistive tech. */}
					<span aria-hidden="true" className="tabular-nums text-overlay1">
						{value}
					</span>
				</span>
			) : null}
			<input
				id={id}
				type="range"
				min={min}
				max={max}
				step={step}
				value={value}
				aria-valuetext={valueText}
				onChange={(event) => onChange(Number(event.target.value))}
				className="h-6 w-full cursor-pointer appearance-none nb-line outline-offset-4"
				style={{
					background: `linear-gradient(to right, ${accent} ${percent}%, var(--surface0) ${percent}%)`,
				}}
			/>
		</div>
	);
}
