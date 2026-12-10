import { useState } from "react";
import { STYLE_FIELDS } from "~/lib/theme_labels";
import { useTheme } from "~/lib/theme_context";
import { STYLES, type StyleId } from "~/lib/themes";
import { CopyFromSource, EditorPanel, FieldGroups, ValueField } from "./fields";

/** Every shape token one style can override. A blank field follows the default. */
export function CustomStyleEditor() {
	const { custom, style, copyStyle, setStyleToken } = useTheme();
	const source = style === "custom" ? STYLES[0].id : style;
	const [from, setFrom] = useState<StyleId>(source);
	const tokens = custom.style;

	if (!tokens) return null;

	return (
		<EditorPanel
			title="Custom interface style"
			blurb="Your own shape, type, edges, and fills. Keep it empty to follow the default."
			blurbClass="max-w-[52ch]"
			action={
				<CopyFromSource
					label="Start from"
					value={from}
					options={STYLES}
					onChange={setFrom}
					button="Copy values"
					confirm="Replace these values with a copy?"
					onCopy={copyStyle}
				/>
			}
		>
			<FieldGroups
				groups={STYLE_FIELDS}
				gridClass="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
				renderField={(field) => (
					<ValueField
						key={field.token}
						label={field.label}
						token={field.token}
						value={tokens[field.token] ?? ""}
						onChange={(value) => setStyleToken(field.token, value)}
					/>
				)}
			/>
		</EditorPanel>
	);
}
