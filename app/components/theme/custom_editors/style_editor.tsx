import { useState } from "react";
import { STYLE_GROUPS } from "~/lib/custom_theme";
import { useTheme } from "~/lib/theme_provider";
import { STYLES, type StyleId } from "~/lib/themes";
import { groupFields } from "./field_groups";
import { CopyFromSource, GroupLabel, ValueField } from "./fields";

const STYLE_FIELDS = groupFields(STYLE_GROUPS);

/** Every shape token one style can override. A blank field follows the default. */
export function CustomStyleEditor() {
	const { custom, style, copyStyle, setStyleToken } = useTheme();
	const source = style === "custom" ? STYLES[0].id : style;
	const [from, setFrom] = useState<StyleId>(source);
	const tokens = custom.style;

	if (!tokens) return null;

	return (
		<section className="nb-panel p-6">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h2 className="text-lg font-extrabold tracking-[-0.02em] text-text">
						Custom interface style
					</h2>
					<p className="mt-1 max-w-[52ch] text-[13px] leading-relaxed text-subtext0">
						Your own shape, type, edges, and fills. Keep it empty to follow the
						default.
					</p>
				</div>

				<CopyFromSource
					label="Start from"
					value={from}
					options={STYLES}
					onChange={setFrom}
					button="Copy values"
					confirm="Replace these values with a copy?"
					onCopy={copyStyle}
				/>
			</div>

			{STYLE_FIELDS.map((group) => (
				<div key={group.name} className="mt-6">
					<GroupLabel>{group.name}</GroupLabel>
					<div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{group.fields.map((field) => (
							<ValueField
								key={field.token}
								label={field.label}
								token={field.token}
								value={tokens[field.token] ?? ""}
								onChange={(value) => setStyleToken(field.token, value)}
							/>
						))}
					</div>
				</div>
			))}
		</section>
	);
}
