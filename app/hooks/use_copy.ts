import { useCallback, useEffect, useRef, useState } from "react";

type Status = "idle" | "copied" | "failed";

/**
 * Clipboard state for a copy control, shared by the code block and contact.
 * A later attempt supersedes an earlier one, so only the newest result shows.
 */
export function useCopy(reset = 1500) {
	const [status, setStatus] = useState<Status>("idle");
	const timer = useRef<number | undefined>(undefined);
	const attempt = useRef(0);

	useEffect(() => () => window.clearTimeout(timer.current), []);

	const copy = useCallback(
		async (text: string) => {
			const current = ++attempt.current;
			window.clearTimeout(timer.current);
			timer.current = undefined;
			let next: Status;
			try {
				await navigator.clipboard.writeText(text);
				next = "copied";
			} catch {
				next = "failed";
			}
			if (current !== attempt.current) return;
			setStatus(next);
			timer.current = window.setTimeout(() => setStatus("idle"), reset);
		},
		[reset],
	);

	return { copied: status === "copied", failed: status === "failed", copy };
}
