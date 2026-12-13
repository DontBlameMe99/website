import { useState } from "react";
import { useTheme } from "~/lib/theme_context";
import { cn } from "~/lib/utils";

type Notice = { text: string; error?: boolean; warning?: boolean };

/** What to say when the clipboard rejects the write. */
function clipboardBlockedNotice(hasText: boolean): Notice {
	return hasText
		? { text: "Clipboard blocked. Pasted text kept.", error: true }
		: { text: "Copy the text above.", error: true };
}

/**
 * One JSON file carries the whole look, so a theme can move between browsers or
 * people without the site storing anything about them.
 */
export function ThemeShare() {
	const { exportTheme, importTheme, resetCustom } = useTheme();
	const [text, setText] = useState("");
	const [notice, setNotice] = useState<Notice | null>(null);

	const copy = async () => {
		const json = exportTheme();
		const hasText = text.trim().length > 0;
		if (!hasText) setText(json);
		try {
			await navigator.clipboard.writeText(json);
			setNotice({ text: "Copied." });
		} catch {
			setNotice(clipboardBlockedNotice(hasText));
		}
	};

	const apply = async () => {
		if (!text.trim()) {
			setNotice({ text: "Paste a theme file first.", error: true });
			return;
		}
		const result = await importTheme(text);
		setNotice(
			"error" in result
				? { text: result.error, error: true }
				: result.warning
					? { text: result.warning, warning: true }
					: { text: "Theme applied." },
		);
	};

	const reset = () => {
		if (!window.confirm("Discard custom palettes, style and accent?")) return;
		resetCustom();
		setText("");
		setNotice({ text: "Custom theme cleared." });
	};

	return (
		<section className="nb-panel p-6">
			<h2 className="text-lg font-extrabold tracking-[-0.02em] text-text">
				Share or import
			</h2>
			<p className="mt-1 max-w-[56ch] text-[13px] leading-relaxed text-subtext0">
				One JSON with style, accent and brightness.
			</p>
			<textarea
				value={text}
				onChange={(event) => {
					setText(event.currentTarget.value);
					setNotice(null);
				}}
				placeholder="Paste a theme file here."
				spellCheck={false}
				aria-label="Theme file"
				className="nb-input mt-4 h-40 w-full resize-y font-mono text-[11px]"
			/>

			<div className="mt-3 flex flex-wrap gap-2">
				<button
					type="button"
					onClick={() => {
						void copy();
					}}
					className="nb-button"
				>
					Copy my theme
				</button>
				<button type="button" onClick={apply} className="nb-button">
					Import pasted
				</button>
				<button type="button" onClick={reset} className="nb-button">
					Reset custom
				</button>
			</div>

			{notice ? (
				<p
					role="status"
					className={cn(
						"mt-3 text-[12px]",
						notice.error || notice.warning
							? "font-bold text-red"
							: "text-subtext0",
					)}
				>
					{notice.text}
				</p>
			) : null}
		</section>
	);
}
