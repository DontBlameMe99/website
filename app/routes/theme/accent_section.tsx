import { SectionLabel } from "~/components/layout/page_header";
import { useTheme } from "~/lib/theme_provider";
import { ACCENT_HUES, type AccentHue } from "~/lib/themes";
import { cn } from "~/lib/utils";
import { CustomAccent } from "./custom_accent";

/** One hue, painted by the palette token that shares its name. */
function AccentHueOption({ hue }: { hue: AccentHue }) {
	const { accent, setAccent } = useTheme();
	const selected = accent.kind === "hue" && accent.hue === hue;
	// The id is the palette token name, so the swatch is one variable read.
	const paint = `var(--${hue})`;

	return (
		<button
			type="button"
			aria-pressed={selected}
			onClick={() => setAccent({ kind: "hue", hue })}
			className="flex flex-col items-stretch gap-2"
		>
			<span
				aria-hidden="true"
				className={cn(
					"nb-line h-9",
					selected && "outline outline-2 outline-offset-2",
				)}
				style={{ backgroundColor: paint, outlineColor: paint }}
			/>
			<span
				className={cn(
					"text-center text-[10px]",
					selected ? "font-bold text-text" : "text-subtext0",
				)}
			>
				{hue}
			</span>
		</button>
	);
}

export function AccentSection() {
	const { scheme } = useTheme();

	return (
		<section>
			<SectionLabel as="h2">Accent color</SectionLabel>

			<div className="mt-4 grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-[repeat(7,minmax(0,1fr))] lg:grid-cols-[repeat(13,minmax(0,1fr))]">
				{ACCENT_HUES.map((hue) => (
					<AccentHueOption key={hue} hue={hue} />
				))}
				<CustomAccent key={scheme} />
			</div>
		</section>
	);
}
