import { useEffect, useRef, useState } from "react";
import type { Field, FieldGroup } from "~/lib/theme_labels";

/** The small caps heading above a group of fields. */
export function GroupLabel({ children }: { children: React.ReactNode }) {
	return (
		<p className="text-[10px] font-bold uppercase tracking-[0.1em] text-subtext0">
			{children}
		</p>
	);
}

/**
 * Draft state for a native color input. The picker streams input while a
 * color is dragged, so dragging repaints only this swatch. Change lands once
 * it is done, and blur drops the draft back to the committed value.
 */
export function useColorDraft<T>(
	value: T,
	resetValue: T,
	commit: (hex: string) => void,
) {
	const [draft, setDraft] = useState(value);
	const input = useRef<HTMLInputElement>(null);

	useEffect(() => setDraft(value), [value]);

	useEffect(() => {
		const field = input.current;
		if (!field) return;
		const done = () => commit(field.value);
		field.addEventListener("change", done);
		return () => field.removeEventListener("change", done);
	}, [commit]);

	return {
		input,
		draft,
		onInput: (event: React.FormEvent<HTMLInputElement>) =>
			setDraft(event.currentTarget.value as T),
		onBlur: () => setDraft(resetValue),
	};
}

type ColorFieldProps = {
	label: string;
	value: string;
	onChange: (hex: string) => void;
};

/** One color swatch: paints while dragging, commits when the picker closes. */
export function ColorField({ label, value, onChange }: ColorFieldProps) {
	const { input, draft, onInput, onBlur } = useColorDraft(
		value,
		value,
		onChange,
	);
	return (
		<label className="flex cursor-pointer flex-col gap-2">
			<input
				ref={input}
				type="color"
				aria-label={label}
				value={draft}
				onInput={onInput}
				onBlur={onBlur}
				className="nb-line h-9 w-full cursor-pointer bg-transparent p-0"
			/>
			<span className="text-[10px] leading-tight text-subtext0">{label}</span>
		</label>
	);
}

type ValueFieldProps = {
	label: string;
	token: string;
	value: string;
	onChange: (value: string) => void;
};

/** One free-text style token. A blank field follows the default. */
export function ValueField({ label, token, value, onChange }: ValueFieldProps) {
	const [draft, setDraft] = useState(value);

	useEffect(() => setDraft(value), [value]);

	const commit = () => {
		if (draft === value) return;
		onChange(draft);
		setDraft(value);
	};
	return (
		<label className="flex flex-col gap-1">
			<span className="text-[11px] font-semibold text-text">{label}</span>
			<input
				value={draft}
				placeholder="default"
				onChange={(event) => setDraft(event.currentTarget.value)}
				onBlur={commit}
				onKeyDown={(event) => {
					// An IME confirms its candidate with Enter, and Safari reports
					// that confirming keydown as keyCode 229 with isComposing false.
					if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
					if (event.keyCode === 229) return;
					event.currentTarget.blur();
				}}
				spellCheck={false}
				className="nb-input min-w-0 font-mono text-[11px]"
			/>
			<span className="truncate font-mono text-[10px] text-overlay0">
				--{token}
			</span>
		</label>
	);
}

type SourcePickerProps<T extends string> = {
	label: string;
	value: T;
	options: readonly { id: T; label: string }[];
	onChange: (value: T) => void;
};

/** A dropdown naming the palette or style a copy starts from. */
export function SourcePicker<T extends string>({
	label,
	value,
	options,
	onChange,
}: SourcePickerProps<T>) {
	return (
		<label className="flex min-w-0 flex-col gap-1">
			<span className="text-[10px] uppercase tracking-[0.08em] text-subtext0">
				{label}
			</span>
			<select
				value={value}
				onChange={(event) => onChange(event.currentTarget.value as T)}
				className="nb-input min-w-0 py-1 text-[12px]"
			>
				{options.map((option) => (
					<option key={option.id} value={option.id}>
						{option.label}
					</option>
				))}
			</select>
		</label>
	);
}

type CopyFromSourceProps<T extends string> = {
	label: string;
	value: T;
	options: readonly { id: T; label: string }[];
	onChange: (value: T) => void;
	button: string;
	confirm: string;
	onCopy: (value: T) => void;
};

/** Pick a palette or style, then replace the custom one with its copy. */
export function CopyFromSource<T extends string>({
	label,
	value,
	options,
	onChange,
	button,
	confirm,
	onCopy,
}: CopyFromSourceProps<T>) {
	return (
		<div className="flex flex-wrap items-end gap-2">
			<SourcePicker
				label={label}
				value={value}
				options={options}
				onChange={onChange}
			/>
			<button
				type="button"
				onClick={() => {
					if (!window.confirm(confirm)) return;
					onCopy(value);
				}}
				className="nb-button"
			>
				{button}
			</button>
		</div>
	);
}

/** One editor panel: a titled header row over the fields below it. */
export function EditorPanel({
	title,
	blurb,
	blurbClass,
	action,
	children,
}: {
	title: string;
	blurb: React.ReactNode;
	blurbClass: string;
	action?: React.ReactNode;
	children: React.ReactNode;
}) {
	return (
		<section className="nb-panel p-6">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h2 className="text-lg font-extrabold tracking-[-0.02em] text-text">
						{title}
					</h2>
					<p
						className={`mt-1 ${blurbClass} text-[13px] leading-relaxed text-subtext0`}
					>
						{blurb}
					</p>
				</div>
				{action}
			</div>
			{children}
		</section>
	);
}

/** The grouped field tables both editors render, one grid per editor. */
export function FieldGroups<T extends string>({
	groups,
	gridClass,
	renderField,
}: {
	groups: FieldGroup<T>[];
	gridClass: string;
	renderField: (field: Field<T>) => React.ReactNode;
}) {
	return (
		<>
			{groups.map((group) => (
				<div key={group.name} className="mt-6">
					<GroupLabel>{group.name}</GroupLabel>
					<div className={`mt-3 ${gridClass}`}>
						{group.fields.map(renderField)}
					</div>
				</div>
			))}
		</>
	);
}
