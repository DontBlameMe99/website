import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import { cn } from "~/lib/utils";
import { DEFAULT_ACCENT } from "./accent";

type Tab = { id: string; label: string; content: React.ReactNode };

type TabsProps = {
	tabs: Tab[];
	label?: string;
	accent?: string;
};

/** Tabs with arrow-key roving focus and one animated active pill. */
export function Tabs({
	tabs,
	label = "Tabs",
	accent = DEFAULT_ACCENT,
}: TabsProps) {
	const reduced = useReducedMotion();
	const [active, setActive] = useState(tabs[0]?.id);
	const id = useId();
	const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

	const select = (index: number) => {
		const tab = tabs[(index + tabs.length) % tabs.length];
		if (!tab) return;
		setActive(tab.id);
		document.getElementById(`${id}-${tab.id}`)?.focus();
	};

	const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
		const index = tabs.findIndex((tab) => tab.id === current?.id);
		if (event.key === "ArrowRight") {
			event.preventDefault();
			select(index + 1);
		} else if (event.key === "ArrowLeft") {
			event.preventDefault();
			select(index - 1);
		} else if (event.key === "Home") {
			event.preventDefault();
			select(0);
		} else if (event.key === "End") {
			event.preventDefault();
			select(tabs.length - 1);
		}
	};

	return (
		<div className="not-prose my-6 nb-well">
			<div
				role="tablist"
				aria-label={label}
				className="flex flex-wrap gap-1 nb-line-b p-1.5"
			>
				{tabs.map((tab) => (
					<button
						key={tab.id}
						type="button"
						role="tab"
						id={`${id}-${tab.id}`}
						aria-selected={tab.id === current?.id}
						aria-controls={`${id}-panel`}
						tabIndex={tab.id === current?.id ? 0 : -1}
						onKeyDown={onKeyDown}
						onClick={() => setActive(tab.id)}
						className={cn(
							"relative isolate px-2.5 py-1.5 text-[11px] transition-colors",
							tab.id === current?.id
								? "text-on-accent"
								: "text-overlay1 hover:bg-surface0/45 hover:text-text",
						)}
					>
						{tab.id === current?.id ? (
							<motion.span
								layoutId={`${id}-tab`}
								className="absolute inset-0 -z-10 nb-line"
								style={{ background: accent }}
								transition={
									reduced
										? { duration: 0 }
										: { type: "spring", stiffness: 380, damping: 30 }
								}
							/>
						) : null}
						{tab.label}
					</button>
				))}
			</div>
			<div
				id={`${id}-panel`}
				role="tabpanel"
				// biome-ignore lint/a11y/noNoninteractiveTabindex: text-only panel needs a keyboard stop
				tabIndex={0}
				aria-labelledby={`${id}-${current?.id}`}
				className="p-3 text-xs text-subtext0 sm:p-4"
			>
				<AnimatePresence mode="wait" initial={false}>
					<motion.div
						key={current?.id}
						initial={reduced ? false : { opacity: 0, y: 6 }}
						animate={{ opacity: 1, y: 0 }}
						exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
						transition={{ duration: reduced ? 0 : 0.18 }}
					>
						{current?.content}
					</motion.div>
				</AnimatePresence>
			</div>
		</div>
	);
}
