import { useState } from "react";
import {
	AAA,
	type CustomPalette,
	contrastFailures,
	PALETTE_GROUPS,
} from "~/lib/custom_theme";
import { useTheme } from "~/lib/theme_provider";
import {
	DARK_SCHEMES,
	LIGHT_SCHEMES,
	type Mode,
	type SchemeId,
} from "~/lib/themes";
import { groupFields } from "./field_groups";
import { ColorField, CopyFromSource, GroupLabel } from "./fields";

const PALETTE_FIELDS = groupFields(PALETTE_GROUPS);

/**
 * The audit's own pairs, reported while the visitor paints. A custom palette is
 * outside the CI audit, so this is the only check it gets.
 */
function ContrastNote({ palette }: { palette: CustomPalette }) {
	const failures = contrastFailures(palette);

	if (!failures.length) {
		return (
			<p className="mt-6 border-t border-rule pt-4 text-[12px] text-subtext0">
				Every text pair clears AAA ({AAA}:1).
			</p>
		);
	}

	const worst = failures.slice(0, 5);

	return (
		<div className="mt-6 border-t border-rule pt-4">
			<p className="text-[12px] font-bold text-red">
				{failures.length} pairs fall below AAA ({AAA}:1).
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
		<section className="nb-panel p-6">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h2 className="text-lg font-extrabold tracking-[-0.02em] text-text">
						Custom {mode} palette
					</h2>
					<p className="mt-1 max-w-[46ch] text-[13px] leading-relaxed text-subtext0">
						Every color in the {mode} color scheme.
					</p>
				</div>

				<CopyFromSource
					label="Start from"
					value={from}
					options={options}
					onChange={setFrom}
					button="Copy colors"
					confirm="Replace this palette with a copy?"
					onCopy={(source) => copyPalette(mode, source)}
				/>
			</div>

			{PALETTE_FIELDS.map((group) => (
				<div key={group.name} className="mt-6">
					<GroupLabel>{group.name}</GroupLabel>
					<div className="mt-3 grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-6 lg:grid-cols-8">
						{group.fields.map((field) => (
							<ColorField
								key={field.token}
								label={field.label}
								value={palette[field.token] ?? "#000000"}
								onChange={(hex) => setPaletteToken(mode, field.token, hex)}
							/>
						))}
					</div>
				</div>
			))}

			<ContrastNote palette={palette} />
		</section>
	);
}
