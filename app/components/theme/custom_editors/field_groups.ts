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
export function groupFields<T extends string>(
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
