/**
 * Editor labels for the catalog tokens, grouped by the name each label
 * declares, with the grouped fields the theme editor renders.
 */

import { PALETTE_TOKENS, STYLE_TOKENS } from "./theme_meta";
import type { PaletteToken, StyleToken } from "./themes";

type TokenLabel = {
	label: string;
	group: string;
};

/** A table covers its token union only when no token is left out. */
type Complete<
	Token extends string,
	Table extends readonly (readonly [
		string,
		readonly (readonly [string, string])[],
	])[],
> = Exclude<Token, Table[number][1][number][0]> extends never ? true : never;

const groupedLabels = (
	table: readonly (readonly [string, readonly (readonly [string, string])[]])[],
): Record<string, TokenLabel> =>
	Object.fromEntries(
		table.flatMap(([group, rows]) =>
			rows.map(([token, label]) => [token, { label, group }]),
		),
	);

const PALETTE_TABLE = [
	[
		"Accents",
		[
			["pink", "Pink"],
			["mauve", "Mauve"],
			["red", "Red"],
			["maroon", "Maroon"],
			["peach", "Peach"],
			["yellow", "Yellow"],
			["green", "Green"],
			["teal", "Teal"],
			["sky", "Sky"],
			["sapphire", "Sapphire"],
			["blue", "Blue"],
			["lavender", "Lavender"],
		],
	],
	[
		"Ink",
		[
			["text", "Text"],
			["subtext1-base", "Subtext 1"],
			["subtext0-base", "Subtext 0"],
			["overlay2-base", "Overlay 2"],
			["overlay1-base", "Overlay 1"],
			["overlay0", "Overlay 0"],
			["ink", "Ink"],
		],
	],
	[
		"Surfaces",
		[
			["surface2", "Surface 2"],
			["surface1", "Surface 1"],
			["surface0", "Surface 0"],
			["base", "Base"],
			["mantle", "Mantle"],
			["crust", "Crust"],
		],
	],
	["Fills", [["on-accent", "Text on accent"]]],
] as const;
const paletteComplete: Complete<PaletteToken, typeof PALETTE_TABLE> = true;

export const PALETTE_LABELS: Record<PaletteToken, TokenLabel> = groupedLabels(
	PALETTE_TABLE,
) as Record<PaletteToken, TokenLabel>;

const STYLE_TABLE = [
	[
		"Type",
		[
			["font-sans", "Font stack"],
			["button-weight", "Button weight"],
		],
	],
	[
		"Shape",
		[
			["bw", "Border width"],
			["bw-heavy", "Heavy border"],
			["line-style", "Border style"],
			["radius", "Corner radius"],
			["control-radius", "Control radius"],
			["panel-radius", "Panel radius"],
			["well-radius", "Well radius"],
			["lift", "Hover lift"],
			["press", "Press offset"],
			["backdrop", "Backdrop filter"],
		],
	],
	[
		"Edges",
		[
			["edge", "Edge"],
			["control-edge", "Control edge"],
			["panel-edge", "Panel edge"],
			["panel-top-edge", "Panel top edge"],
			["well-edge", "Well edge"],
			["button-edge", "Button edge"],
			["hover-edge", "Hover edge"],
		],
	],
	[
		"Shadows",
		[
			["shadow-hard", "Shadow"],
			["shadow-hard-lg", "Large shadow"],
			["shadow-hard-sm", "Small shadow"],
			["shadow-well", "Well shadow"],
			["label-shadow", "Label shadow"],
			["input-shadow", "Input shadow"],
			["button-hover-shadow", "Button hover shadow"],
			["button-press-shadow", "Button press shadow"],
			["scrollbar-thumb-shadow", "Scrollbar thumb shadow"],
			["scrollbar-track-shadow", "Scrollbar track shadow"],
		],
	],
	[
		"Fills",
		[
			["page-surface", "Page fill"],
			["panel-surface", "Panel fill"],
			["well-surface", "Well fill"],
			["plain-surface", "Plain fill"],
			["button-surface", "Button fill"],
			["hover-fill", "Hover fill"],
			["press-fill", "Press fill"],
			["card-hover-fill", "Card hover fill"],
			["accent-hover-fill", "Accent hover fill"],
			["accent-press-fill", "Accent press fill"],
		],
	],
	[
		"Images",
		[
			["page-image", "Page image"],
			["panel-image", "Panel image"],
			["well-image", "Well image"],
			["plain-image", "Plain image"],
			["button-image", "Button image"],
			["accent-image", "Accent image"],
			["scrollbar-thumb-image", "Thumb image"],
		],
	],
	[
		"Ink",
		[
			["button-ink", "Button ink"],
			["chip-accent-ink", "Accent chip ink"],
		],
	],
	[
		"Scrollbar",
		[
			["scrollbar-size", "Scrollbar width"],
			["scrollbar-radius", "Scrollbar radius"],
			["scrollbar-thumb", "Thumb fill"],
			["scrollbar-thumb-line", "Thumb line"],
			["scrollbar-track", "Track fill"],
		],
	],
] as const;
const styleComplete: Complete<StyleToken, typeof STYLE_TABLE> = true;

export const STYLE_LABELS: Record<StyleToken, TokenLabel> = groupedLabels(
	STYLE_TABLE,
) as Record<StyleToken, TokenLabel>;

/** One editable token row: the token, the label it shows, its group name. */
export type Field<T extends string> = {
	token: T;
	label: string;
	group: string;
};

/** The fields that share a group name, in token-table order. */
export type FieldGroup<T extends string> = {
	name: string;
	fields: Field<T>[];
};

/** Splits the flat token table into the groups its labels declare. */
function groupFields<T extends string>(
	fields: readonly Field<T>[],
): FieldGroup<T>[] {
	const groups = new Map<string, Field<T>[]>();
	for (const field of fields) {
		const group = groups.get(field.group);
		if (group) group.push(field);
		else groups.set(field.group, [field]);
	}
	return [...groups].map(([name, members]) => ({ name, fields: members }));
}

/** The palette fields grouped for the editor, in palette-token order. */
export const PALETTE_FIELDS = groupFields(
	PALETTE_TOKENS.map((token) => ({ token, ...PALETTE_LABELS[token] })),
);

export const STYLE_FIELDS = groupFields(
	STYLE_TOKENS.map((token) => ({ token, ...STYLE_LABELS[token] })),
);
