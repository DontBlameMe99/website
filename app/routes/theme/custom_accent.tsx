import { useEffect, useState } from "react";
import { useColorDraft } from "~/components/theme/custom_editors/fields";
import { useTheme } from "~/lib/theme_context";
import { cn } from "~/lib/utils";

/** The color picker needs a hex to open on, so it starts at the accent in use. */
const FALLBACK_HEX = "#cba6f7";

/** The last swatch in the accent group: any color the visitor wants. */
export function CustomAccent() {
	const { accent, setAccent } = useTheme();
	const [seed, setSeed] = useState(
		accent.kind === "custom" ? accent.hex : FALLBACK_HEX,
	);
	const committed = accent.kind === "custom" ? accent.hex : null;
	const { input, draft, onInput, onBlur } = useColorDraft(
		committed,
		committed,
		(hex) => setAccent({ kind: "custom", hex }),
	);

	useEffect(() => {
		if (accent.kind === "custom") return;
		// A hue only becomes a hex in the browser, so the picker opens on the
		// color the page is already painting.
		const painted = getComputedStyle(document.documentElement)
			.getPropertyValue("--accent-surface")
			.trim();
		if (/^#[0-9a-f]{6}$/i.test(painted)) setSeed(painted);
	}, [accent]);

	return (
		<label className="flex cursor-pointer flex-col items-stretch gap-2">
			<input
				ref={input}
				type="color"
				aria-label="Custom accent color"
				value={draft ?? seed}
				onInput={onInput}
				onBlur={onBlur}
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
