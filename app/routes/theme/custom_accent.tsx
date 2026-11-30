import { useEffect, useRef, useState } from "react";
import { useTheme } from "~/lib/theme_provider";
import { cn } from "~/lib/utils";

/** The color picker needs a hex to open on, so it starts at the accent in use. */
const FALLBACK_HEX = "#cba6f7";

/** The last swatch in the accent group: any color the visitor wants. */
export function CustomAccent() {
	const { accent, setAccent } = useTheme();
	const [seed, setSeed] = useState(
		accent.kind === "custom" ? accent.hex : FALLBACK_HEX,
	);
	const [draft, setDraft] = useState<string | null>(
		accent.kind === "custom" ? accent.hex : null,
	);
	const input = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (accent.kind === "custom") {
			setDraft(accent.hex);
			return;
		}
		setDraft(null);
		// A hue only becomes a hex in the browser, so the picker opens on the
		// color the page is already painting.
		const value = getComputedStyle(document.documentElement)
			.getPropertyValue("--accent-surface")
			.trim();
		if (/^#[0-9a-f]{6}$/i.test(value)) setSeed(value);
	}, [accent]);

	useEffect(() => {
		const field = input.current;
		if (!field) return;
		// Change lands once the OS picker is done, so dragging a color repaints
		// this swatch and nothing else. Input would commit on every step.
		const done = () => setAccent({ kind: "custom", hex: field.value });
		field.addEventListener("change", done);
		return () => field.removeEventListener("change", done);
	}, [setAccent]);

	return (
		<label className="flex cursor-pointer flex-col items-stretch gap-2">
			<input
				ref={input}
				type="color"
				aria-label="Custom accent color"
				value={draft ?? seed}
				onInput={(event) => setDraft(event.currentTarget.value)}
				onBlur={() => setDraft(accent.kind === "custom" ? accent.hex : null)}
				className="peer sr-only"
			/>
			{/* Empty until picked: an outline, not a color. */}
			<span
				aria-hidden="true"
				className={cn(
					"h-9 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2",
					draft && "nb-line outline outline-2 outline-offset-2",
				)}
				style={
					draft
						? { backgroundColor: draft, outlineColor: draft }
						: {
								borderWidth: "var(--bw)",
								borderStyle: "dashed",
								borderColor: "var(--overlay0)",
							}
				}
			/>
			<span
				className={cn(
					"text-center text-[10px]",
					draft ? "font-bold text-text" : "text-subtext0",
				)}
			>
				Custom
			</span>
		</label>
	);
}
