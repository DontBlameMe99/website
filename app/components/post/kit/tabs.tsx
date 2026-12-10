import { useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import { DEFAULT_ACCENT } from "./accent";

type Tab = { id: string; label: string; content: React.ReactNode };

type TabsProps = {
	tabs: Tab[];
	label?: string;
	accent?: string;
};

type Pill = { x: number; y: number; w: number; h: number };

/** Tabs with arrow-key roving focus and one animated active pill. */
export function Tabs({
	tabs,
	label = "Tabs",
	accent = DEFAULT_ACCENT,
}: TabsProps) {
	const [active, setActive] = useState(tabs[0]?.id);
	const id = useId();
	const listRef = useRef<HTMLDivElement>(null);
	const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);
	const [pill, setPill] = useState<Pill | null>(null);
	const current = tabs.find((tab) => tab.id === active) ?? tabs[0];
	const activeIndex = tabs.findIndex((tab) => tab.id === current?.id);

	// The pill follows the active button's box. It is absolutely positioned,
	// so riding its width and position costs no layout in the tab list.
	useLayoutEffect(() => {
		const list = listRef.current;
		const measure = () => {
			const button = buttonsRef.current[activeIndex];
			if (!list || !button) return;
			setPill({
				x: button.offsetLeft,
				y: button.offsetTop,
				w: button.offsetWidth,
				h: button.offsetHeight,
			});
		};
		measure();
		const observer = new ResizeObserver(measure);
		if (list) observer.observe(list);
		for (const button of buttonsRef.current) {
			if (button) observer.observe(button);
		}
		let live = true;
		void document.fonts?.ready.then(() => {
			if (live) measure();
		});
		return () => {
			live = false;
			observer.disconnect();
		};
	}, [activeIndex]);

	const select = (index: number) => {
		const tab = tabs[(index + tabs.length) % tabs.length];
		if (!tab) return;
		setActive(tab.id);
		document.getElementById(`${id}-${tab.id}`)?.focus();
	};

	const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
		const index = activeIndex;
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
				ref={listRef}
				role="tablist"
				aria-label={label}
				className="relative flex flex-nowrap gap-1 overflow-x-auto nb-line-b p-1.5"
			>
				{pill ? (
					<span
						aria-hidden="true"
						className="tab-pill nb-line absolute left-0 top-0 transition-[transform,width,height] duration-200 ease-out"
						style={{
							background: accent,
							height: pill.h,
							transform: `translate(${pill.x}px, ${pill.y}px)`,
							width: pill.w,
						}}
					/>
				) : null}
				{tabs.map((tab, index) => (
					<button
						key={tab.id}
						ref={(node) => {
							buttonsRef.current[index] = node;
						}}
						type="button"
						role="tab"
						id={`${id}-${tab.id}`}
						aria-selected={tab.id === current?.id}
						tabIndex={tab.id === current?.id ? 0 : -1}
						onKeyDown={onKeyDown}
						onClick={() => setActive(tab.id)}
						style={
							tab.id === current?.id && !pill
								? { background: accent }
								: undefined
						}
						className={cn(
							"relative shrink-0 px-2.5 py-1.5 text-[11px] transition-colors",
							tab.id === current?.id
								? "text-on-accent"
								: "text-overlay1 hover:bg-surface0/45 hover:text-text",
						)}
					>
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
				<div
					key={current?.id}
					className="animate-[enter_180ms_ease-out_both] [--anim-from:translateY(6px)]"
				>
					{current?.content}
				</div>
			</div>
		</div>
	);
}
