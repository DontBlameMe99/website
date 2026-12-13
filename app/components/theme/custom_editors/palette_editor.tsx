import { useState } from "react";
import type { CustomPalette } from "~/lib/custom_theme_state";
import { AAA, AAA_LARGE, contrastFailures } from "~/lib/theme_contrast";
import { PALETTE_FIELDS } from "~/lib/theme_labels";
import { useTheme } from "~/lib/theme_context";
import {
	DARK_SCHEMES,
	LIGHT_SCHEMES,
	type Mode,
	type SchemeId,
} from "~/lib/themes";
import { ColorField, CopyFromSource, EditorPanel, FieldGroups } from "./fields";

/**
 * The audit's own pairs, reported while the visitor paints. A custom palette is
 * outside the CI audit, so this is the only check it gets.
 */
function ContrastNote({ palette }: { palette: CustomPalette }) {
	const failures = contrastFailures(palette);

	if (!failures.length) {
		return (
			<div role="status">
				<p className="mt-6 border-t border-rule pt-4 text-[12px] text-subtext0">
					Every text pair clears AAA ({AAA}:1).
				</p>
			</div>
		);
	}

	const worst = failures.slice(0, 5);
	const belowLarge = failures.filter((f) => f.ratio < AAA_LARGE).length;

	return (
		<div role="status" className="mt-6 border-t border-rule pt-4">
			<p className="text-[12px] font-bold text-red">
				{failures.length} pairs fall below AAA ({AAA}:1) for normal text. The
				palette still applies.
			</p>
			<ul className="mt-2 flex flex-col gap-1">
				{worst.map((failure) => (
					<li
						key={`${failure.ink}-${failure.surface}`}
						className="text-[12px] text-subtext0"
					>
						{failure.ink} on {failure.surface}: {failure.ratio.toFixed(1)}:1
					</li>
				))}
			</ul>
			{failures.length > worst.length ? (
				<p className="mt-1 text-[11px] text-overlay0">
					And {failures.length - worst.length} more.
				</p>
			) : null}
			{belowLarge ? (
				<p className="mt-1 text-[11px] text-overlay0">
					{belowLarge} of them also fall below AAA for large text ({AAA_LARGE}
					:1).
				</p>
			) : null}
		</div>
	);
}

/** One palette's colors, in the order and grouping the labels declare. */
export function CustomPaletteEditor({ mode }: { mode: Mode }) {
	const { custom, darkScheme, lightScheme, copyPalette, setPaletteToken } =
		useTheme();
	const options = (mode === "dark" ? DARK_SCHEMES : LIGHT_SCHEMES).map(
		(scheme) => ({ id: scheme.id, label: scheme.label }),
	);
	const active = mode === "dark" ? darkScheme : lightScheme;
	const [from, setFrom] = useState<SchemeId>(
		active === "custom" ? options[0].id : active,
	);
	const palette = custom[mode];

	if (!palette) return null;

	return (
		<EditorPanel
			title={`Custom ${mode} palette`}
			blurb={`Every color in the ${mode} color scheme.`}
			blurbClass="max-w-[46ch]"
			action={
				<CopyFromSource
					label="Start from"
					value={from}
					options={options}
					onChange={setFrom}
					button="Copy colors"
					confirm="Replace this palette with a copy?"
					onCopy={(source) => copyPalette(mode, source)}
				/>
			}
		>
			<FieldGroups
				groups={PALETTE_FIELDS}
				gridClass="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-6 lg:grid-cols-8"
				renderField={(field) => (
					<ColorField
						key={field.token}
						label={field.label}
						value={palette[field.token] ?? "#000000"}
						onChange={(hex) => setPaletteToken(mode, field.token, hex)}
					/>
				)}
			/>
			<ContrastNote palette={palette} />
		</EditorPanel>
	);
}
