import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { useCopy } from "~/hooks/use_copy";

export { useCopy };

/**
 * The icon half of a copy control. Both glyphs share one grid cell, so the
 * label beside them never moves while they swap. The swap itself is a class,
 * which keeps the motion runtime off pages that only copy text.
 */
export function CopyStateIcon({ copied }: { copied: boolean }) {
	return (
		<span
			aria-hidden="true"
			data-copied={copied}
			className="copy-state relative inline-grid size-3 place-items-center"
		>
			<span className="copy-icon copy-icon-idle col-start-1 row-start-1 size-full">
				<Copy className="size-full" />
			</span>
			<span className="copy-icon copy-icon-done col-start-1 row-start-1 size-full">
				<Check className="size-full" />
			</span>
		</span>
	);
}

type CopyControlProps = {
	value: string;
	className: string;
	copiedMessage: string;
	failedMessage: string;
	/** What gets copied, when the page holds more than one copy button. */
	name?: string;
	reset?: number;
	dataCopied?: boolean;
};

/** What the visible label says for each state of a copy attempt. */
function copyLabel(copied: boolean, failed: boolean): string {
	if (copied) return "Copied";
	if (failed) return "Copy failed";
	return "Copy";
}

/** The sentence a screen reader hears, which only exists after an attempt. */
function copyAnnouncement(
	copied: boolean,
	failed: boolean,
	copiedMessage: string,
	failedMessage: string,
): string {
	if (copied) return copiedMessage;
	if (failed) return failedMessage;
	return "";
}

/* One page-wide record: VoiceOver drops a repeat of the last thing it said,
   even after the region was emptied in between. */
let lastAnnouncement = "";

/** A button and its live region: one copy action, two ways of reporting it. */
export function CopyControl({
	value,
	className,
	copiedMessage,
	failedMessage,
	name,
	reset = 1500,
	dataCopied = false,
}: CopyControlProps) {
	const { copied, failed, copy } = useCopy(reset);
	const message = copyAnnouncement(
		copied,
		failed,
		copiedMessage,
		failedMessage,
	);
	const [announcement, setAnnouncement] = useState(message);

	useEffect(() => {
		if (!message) {
			setAnnouncement("");
			return;
		}
		// A no-break space makes a repeated sentence different without being read.
		setAnnouncement(
			message === lastAnnouncement ? `${message}\u00a0` : message,
		);
		lastAnnouncement = message;
	}, [message]);

	return (
		<>
			<button
				type="button"
				className={className}
				data-copied={dataCopied && copied ? "" : undefined}
				// The label starts with the visible word, and names what it copies
				// when the page holds more than one copy button.
				aria-label={name ? `${copyLabel(copied, failed)} ${name}` : undefined}
				onClick={() => copy(value)}
			>
				<CopyStateIcon copied={copied} />
				{copyLabel(copied, failed)}
			</button>
			<span role="status" className="sr-only">
				{announcement}
			</span>
		</>
	);
}
