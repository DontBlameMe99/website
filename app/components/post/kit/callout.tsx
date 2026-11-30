import {
	Bug,
	CircleAlert,
	CircleCheck,
	CircleHelp,
	CircleX,
	Ghost,
	Info,
	Lightbulb,
	Quote,
	StickyNote,
	TriangleAlert,
} from "lucide-react";

const CALLOUT_STYLES = {
	warning: { icon: TriangleAlert, label: "Warning", color: "var(--yellow)" },
	tip: { icon: Lightbulb, label: "Tip", color: "var(--teal)" },
	important: { icon: CircleAlert, label: "Important", color: "var(--mauve)" },
	danger: { icon: Ghost, label: "Danger", color: "var(--red)" },
	info: { icon: Info, label: "Info", color: "var(--blue)" },
	quote: { icon: Quote, label: "Quote", color: "var(--subtext0)" },
	note: { icon: StickyNote, label: "Note", color: "var(--blue)" },
	success: { icon: CircleCheck, label: "Success", color: "var(--green)" },
	question: { icon: CircleHelp, label: "Question", color: "var(--yellow)" },
	failure: { icon: CircleX, label: "Failure", color: "var(--red)" },
	bug: { icon: Bug, label: "Bug", color: "var(--red)" },
} as const;

export type CalloutKind = keyof typeof CALLOUT_STYLES;

type CalloutProps = {
	children: React.ReactNode;
	kind?: CalloutKind;
	title?: string;
};

/** A note, warning, quote and the rest: icon, label and a colored edge. */
export function Callout({ children, kind = "note", title }: CalloutProps) {
	const { icon: Icon, label, color } = CALLOUT_STYLES[kind];
	return (
		<div
			className="not-prose my-6 nb-callout p-3 text-sm leading-relaxed text-text"
			style={{ borderLeftColor: color }}
		>
			<div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em]">
				<Icon className="size-3.5 shrink-0" style={{ color }} aria-hidden />
				<span>{title ?? label}</span>
			</div>
			<div className={kind === "quote" ? "italic" : undefined}>{children}</div>
		</div>
	);
}
