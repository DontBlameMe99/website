import { useState } from "react";
import { DEFAULT_ACCENT } from "./accent";

type SwitchProps = {
	on: string;
	off: string;
	label?: string;
	children: (state: boolean) => React.ReactNode;
	accent?: string;
	initial?: boolean;
};

/** A two-state figure: the header names the state, the body follows it. */
export function Switch({
	on,
	off,
	label,
	children,
	accent = DEFAULT_ACCENT,
	initial = false,
}: SwitchProps) {
	const [state, setState] = useState(initial);
	return (
		<div className="not-prose my-6 overflow-hidden nb-well">
			<div className="flex items-center justify-between gap-3 nb-line-b px-3 py-2">
				<span className="text-[11px] uppercase tracking-[0.14em] text-overlay1">
					{state ? on : off}
				</span>
				<button
					type="button"
					role="switch"
					aria-checked={state}
					aria-label={label ?? on}
					onClick={() => setState(!state)}
					className="relative h-6 w-11 shrink-0 nb-line bg-surface2 transition-colors"
					style={state ? { background: accent } : undefined}
				>
					<span
						className="absolute right-0.5 top-0.5 size-4 nb-line nb-fill transition-transform duration-200 ease-out"
						style={{
							// Anchored to the right inset. Off travels to the left
							// inset: track inner width minus knob and both insets.
							transform: state
								? "translateX(0)"
								: "translateX(calc(-1.5rem + 2 * var(--bw)))",
						}}
					/>
				</button>
			</div>
			<div className="p-3 sm:p-4">{children(state)}</div>
		</div>
	);
}
