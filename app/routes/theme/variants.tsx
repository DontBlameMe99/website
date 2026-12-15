import { ChevronDown } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useTheme } from "~/lib/theme_context";
import {
	ACCENT_HUES,
	type AccentHue,
	DARK_SCHEMES,
	LIGHT_SCHEMES,
	STYLES,
	type Mode,
	type SchemeId,
	type StyleId,
} from "~/lib/themes";
import { cn } from "~/lib/utils";
import { wipeFrom } from "~/lib/wipe_lazy";
import { AccentSection } from "./accent_section";
import { ExpandRegion } from "./expand_region";
import { PaletteGroup } from "./palette_section";
import { StyleSection } from "./style_section";
import { accentName, capWord, useStylePick, warmLook } from "./variant_shared";
import { pickPalette } from "./wipe";

/** The untouched page sections, hidden until asked for. */
function ClassicSections() {
	const { darkScheme, lightScheme } = useTheme();
	return (
		<div className="flex flex-col gap-12">
			<AccentSection />
			<StyleSection />
			<PaletteGroup
				label="Dark colorscheme"
				mode="dark"
				options={DARK_SCHEMES}
				selected={darkScheme}
			/>
			<PaletteGroup
				label="Light colorscheme"
				mode="light"
				options={LIGHT_SCHEMES}
				selected={lightScheme}
			/>
		</div>
	);
}

const VIBE_LABELS: Record<StyleId, string> = {
	neobrutalist: "Bold and blocky",
	flat: "Calm and minimal",
	paper: "Warm and bookish",
	glassmorphism: "Sleek and glassy",
	xp: "Nostalgic and glossy",
	msdos: "Old-school terminal",
	minecraft: "Playful and chunky",
	material: "Soft and rounded",
	skeuomorphic: "Tactile and realistic",
	futuristic: "Techy and HUD-like",
};

const VIBES: [string, StyleId][] = STYLES.map((s) => [VIBE_LABELS[s.id], s.id]);

const FAMILY_ASSIGN: Record<Mode, [string, SchemeId[]][]> = {
	dark: [
		["Cool", ["nord", "frappe", "macchiato", "solarized-dark", "mocha"]],
		["Warm", ["gruvbox-dark", "everforest-dark"]],
		["Neutral", ["mono"]],
		["Vivid", ["dracula", "tokyo-night"]],
	],
	light: [
		["Cool", ["nord-light", "solarized-light"]],
		["Warm", ["gruvbox-light", "everforest-light", "latte"]],
		["Neutral", ["mono-light"]],
		["Vivid", ["alucard"]],
	],
};

/** Plain descriptive word for each scheme, used in the sentence sub-word slot. */
const SCHEME_WORDS: Record<SchemeId, string> = {
	nord: "arctic",
	frappe: "misty",
	macchiato: "crisp",
	"solarized-dark": "deep-sea",
	mocha: "velvet",
	"gruvbox-dark": "earthy",
	"everforest-dark": "forest",
	mono: "grey",
	dracula: "violet",
	"tokyo-night": "electric",
	"nord-light": "arctic",
	"solarized-light": "sandy",
	latte: "creamy",
	"gruvbox-light": "retro",
	"everforest-light": "meadow",
	alucard: "parchment",
	"mono-light": "grey",
};

function familyOf(scheme: string, mode: Mode): string {
	for (const [name, ids] of FAMILY_ASSIGN[mode])
		if (ids.includes(scheme as SchemeId)) return name;
	return FAMILY_ASSIGN[mode][0][0];
}

type Axis = "brightness" | "feel" | "colors" | "scheme" | "highlight";
type Placement = { align: "left" | "right"; above: boolean; maxH?: number };

const WORD_CLASS =
	"cursor-pointer rounded-sm font-extrabold align-top text-accent underline decoration-accent decoration-[3px] underline-offset-[7px] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

/**
 * One tappable word in the sentence. Dotted means tap me. Solid means open.
 * When open, its options pop over directly under the word itself. On small
 * screens the same panel docks to the bottom instead.
 */
function Word({
	axis,
	active,
	placement,
	onToggle,
	onEscape,
	children,
	label,
	tray,
}: {
	axis: Axis;
	label?: string;
	active: boolean;
	placement: Placement;
	onToggle: (
		event: { currentTarget: HTMLElement },
		axis: Axis,
		opts?: { focusFirst?: boolean },
	) => void;
	onEscape: (axis: Axis) => void;
	children: React.ReactNode;
	tray: React.ReactNode;
}) {
	return (
		<span className="relative sm:inline-block" data-sentence-word={axis}>
			<button
				type="button"
				data-word={axis}
				suppressHydrationWarning
				aria-expanded={active}
				aria-controls={active ? "sentence-tray" : undefined}
				aria-label={`Change ${axis}, currently ${label ?? String(children)}`}
				style={{
					fontSize: "inherit",
					fontFamily: "inherit",
					lineHeight: "inherit",
					fontWeight: "inherit",
					letterSpacing: "inherit",
					textTransform: "none",
					background: "transparent",
					border: "none",
					boxShadow: "none",
					padding: "0.5rem 0.25rem",
					marginTop: "-0.5rem",
					marginBottom: "-0.5rem",
				}}
				onClick={(e) => onToggle(e, axis)}
				onKeyDown={(e) => {
					if (e.key === "Escape" && active) onEscape(axis);
					if (e.key === "ArrowDown" && !active) {
						e.preventDefault();
						onToggle(e, axis, { focusFirst: true });
					}
				}}
				className={cn(
					WORD_CLASS,
					active
						? "[text-decoration-style:solid]"
						: "[text-decoration-style:dotted]",
				)}
			>
				{children}
			</button>
			{active ? (
				<span
					className={cn(
						"fixed inset-x-3 bottom-3 z-50 block sm:absolute sm:inset-x-auto sm:bottom-auto sm:w-max sm:max-w-[min(32rem,calc(100vw-2rem))]",
						placement.align === "right" ? "sm:right-0" : "sm:left-0",
						placement.above ? "sm:bottom-full sm:mb-3" : "sm:top-full sm:mt-3",
					)}
				>
					<fieldset
						id="sentence-tray"
						className="nb-panel m-0 block max-h-[calc(100vh-2rem)] overflow-y-auto border-0 p-4 text-left"
						style={{
							backgroundColor: "var(--surface0)",
							borderColor: "var(--text)",
							...(placement.maxH ? { maxHeight: placement.maxH } : {}),
						}}
						onKeyDown={(e) => {
							if (e.key === "Escape") {
								onEscape(axis);
								return;
							}
							const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
							if (!keys.includes(e.key)) return;
							const buttons = [
								...e.currentTarget.querySelectorAll<HTMLButtonElement>(
									"button",
								),
							];
							const index = buttons.indexOf(
								document.activeElement as HTMLButtonElement,
							);
							if (index === -1) return;
							e.preventDefault();
							const nextIndex =
								e.key === "Home"
									? 0
									: e.key === "End"
										? buttons.length - 1
										: e.key === "ArrowDown"
											? Math.min(index + 1, buttons.length - 1)
											: Math.max(index - 1, 0);
							buttons[nextIndex]?.focus();
						}}
					>
						<legend className="sr-only">{axis}</legend>
						{tray}
					</fieldset>
				</span>
			) : null}
		</span>
	);
}

/** One plain-text option in the popover. Selected means solid underlined accent. */
function TrayWord({
	selected,
	onClick,
	onIntent,
	children,
}: {
	selected: boolean;
	onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
	onIntent?: () => void;
	children: React.ReactNode;
}) {
	return (
		<button
			type="button"
			aria-pressed={selected}
			onClick={onClick}
			onMouseEnter={onIntent}
			onFocus={onIntent}
			style={{
				fontSize: "1.25rem",
				fontFamily: "inherit",
				lineHeight: "1.25",
				fontWeight: 700,
				letterSpacing: "inherit",
				textTransform: "none",
				background: "transparent",
				border: "none",
				boxShadow: "none",
				padding: "0.625rem 0.375rem",
			}}
			className={cn(
				"cursor-pointer text-left text-xl leading-tight font-bold transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
				selected
					? "text-accent underline decoration-2 underline-offset-[6px]"
					: "text-text",
			)}
		>
			{children}
		</button>
	);
}

/**
 * The exact-option disclosure, cloned from the projects page rows: a title
 * button with a rotating chevron that pins slim under the site header while
 * open, and a grid-rows expand region underneath.
 */
function ExactOptions() {
	const [open, setOpen] = useState(false);
	const uid = useId().replace(/:/g, "");
	const buttonId = `${uid}-button`;
	const regionId = `${uid}-region`;
	const buttonRef = useRef<HTMLButtonElement | null>(null);
	const wasOpenRef = useRef(open);
	useLayoutEffect(() => {
		const region = document.getElementById(regionId);
		if (
			wasOpenRef.current &&
			!open &&
			region?.contains(document.activeElement)
		) {
			buttonRef.current?.focus();
		}
		wasOpenRef.current = open;
	}, [open, regionId]);
	return (
		<div className="mt-20 border-t-2 border-[var(--overlay0)]">
			<div
				className={cn(
					open &&
						"sticky top-[var(--site-header-h,98px)] z-20 nb-line-b [background:var(--base)] sm:top-[var(--site-header-h,72px)] nb-shadow-sm",
				)}
			>
				<h2>
					<button
						type="button"
						id={buttonId}
						ref={buttonRef}
						aria-expanded={open}
						aria-controls={regionId}
						onClick={() => setOpen((v) => !v)}
						className={cn(
							"group flex w-full min-w-0 items-center gap-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
							open && "min-h-11 py-2",
						)}
					>
						<span
							className={cn(
								"min-w-0 flex-1 text-lg font-extrabold tracking-[-0.02em] transition-colors group-hover:text-accent sm:text-xl",
								open ? "text-accent" : "text-text",
							)}
						>
							Every exact option
						</span>
						<ChevronDown
							aria-hidden="true"
							className={cn(
								"size-5 shrink-0 text-subtext0 transition-transform duration-[250ms] motion-reduce:transition-none",
								open && "rotate-180",
							)}
						/>
					</button>
				</h2>
			</div>
			<ExpandRegion open={open} id={regionId} labelledBy={buttonId}>
				<div className="pt-10">
					<ClassicSections />
				</div>
			</ExpandRegion>
		</div>
	);
}

/**
 * The picker is one sentence with tappable words. Tapping a word opens its
 * options in a popover under that word. Picking a color family adds one new
 * tappable word to the sentence for the exact scheme, described in plain
 * words. That word opens its own popover listing the family's schemes.
 */
export function SentenceVariant() {
	const t = useTheme();
	const pickStyle = useStylePick();
	const [axis, setAxis] = useState<Axis | null>(null);
	const [placement, setPlacement] = useState<Placement>({
		align: "left",
		above: false,
	});
	const [drilled, setDrilled] = useState(false);
	// The sentence word element per axis, recorded when its popover opens.
	// Picks wipe from here so the animation starts at the word itself,
	// not at the smaller option that was clicked inside the popover.
	const wordEls = useRef<Partial<Record<Axis, HTMLElement>>>({});

	const closeFocus = (ax: Axis) => {
		setAxis(null);
		requestAnimationFrame(() =>
			document
				.querySelector<HTMLElement>(`button[aria-label^="Change ${ax}"]`)
				?.focus(),
		);
	};

	// The one wipe path for sentence picks that have no guarded helper of
	// their own (brightness, highlight): wipe from the word, apply, close.
	const wipePick = (
		ax: Axis,
		event: React.MouseEvent<HTMLElement>,
		apply: () => void,
	) => {
		const origin = wordEls.current[ax] ?? event.currentTarget;
		wipeFrom(origin, () => {
			apply();
			closeFocus(ax);
		});
	};

	const toggle = (
		event: { currentTarget: HTMLElement },
		next: Axis,
		opts?: { focusFirst?: boolean },
	) => {
		wordEls.current[next] = event.currentTarget;
		if (axis === next) {
			setAxis(null);
			return;
		}
		const rect = event.currentTarget.getBoundingClientRect();
		const belowSpace = window.innerHeight - rect.bottom - 12;
		const aboveSpace = rect.top - 12;
		const above = belowSpace < 170 && aboveSpace > belowSpace;
		setPlacement({
			align:
				rect.left + rect.width / 2 > window.innerWidth / 2 ? "right" : "left",
			above,
			maxH:
				window.innerWidth >= 640
					? Math.max(160, (above ? aboveSpace : belowSpace) - 8)
					: undefined,
		});
		setAxis(next);
		if (opts?.focusFirst)
			requestAnimationFrame(() => {
				const trayEl = document.getElementById("sentence-tray");
				const target =
					trayEl?.querySelector<HTMLElement>('[aria-pressed="true"]') ??
					trayEl?.querySelector<HTMLElement>("button");
				target?.focus();
			});
	};

	useEffect(() => {
		if (!axis) return;
		const onDown = (event: MouseEvent) => {
			const target = event.target as HTMLElement;
			if (!target.closest("[data-sentence-word]")) setAxis(null);
		};
		document.addEventListener("mousedown", onDown);
		return () => document.removeEventListener("mousedown", onDown);
	}, [axis]);

	const vibeLabel =
		VIBES.find((v) => v[1] === t.style)?.[0].toLowerCase() ?? "custom";
	const feelWords = vibeLabel.split(" ");
	const feelCut = feelWords.length >= 3 ? 2 : 1;
	const feelTop = feelWords.slice(0, feelCut).join(" ");
	const feelRest = feelWords.slice(feelCut).join(" ");
	const familyName =
		t.scheme === "custom"
			? FAMILY_ASSIGN[t.mode][0][0]
			: familyOf(t.scheme, t.mode);
	const family = familyName.toLowerCase();
	const familySchemes =
		FAMILY_ASSIGN[t.mode].find(([n]) => n === familyName)?.[1] ?? [];
	const schemeWord =
		t.scheme === "custom" ? "custom" : SCHEME_WORDS[t.scheme as SchemeId];
	const hueNow: AccentHue = t.accent.kind === "hue" ? t.accent.hue : "mauve";

	const trayFor = (ax: Axis): React.ReactNode => {
		if (ax === "brightness")
			return (
				<span className="grid grid-cols-2 gap-x-8">
					{(
						[
							["dark", "Dark"],
							["light", "Light"],
						] as [Mode, string][]
					).map(([m, label]) => (
						<TrayWord
							key={m}
							selected={t.mode === m}
							onClick={(e) => {
								if (t.mode === m) closeFocus("brightness");
								else wipePick("brightness", e, () => t.setMode(m));
							}}
						>
							{label}
						</TrayWord>
					))}
				</span>
			);
		if (ax === "feel")
			return (
				<span className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
					{VIBES.map(([name, id]) => (
						<TrayWord
							key={id}
							selected={t.style === id}
							onIntent={() => warmLook(id, t.scheme)}
							onClick={(e) => {
								if (t.style !== id) pickStyle(e, id, wordEls.current.feel);
								closeFocus("feel");
							}}
						>
							{name}
						</TrayWord>
					))}
				</span>
			);
		if (ax === "colors")
			return (
				<span className="grid grid-cols-2 gap-x-8">
					{FAMILY_ASSIGN[t.mode].map(([name, ids]) => (
						<TrayWord
							key={name}
							selected={t.scheme !== "custom" && family === name.toLowerCase()}
							onIntent={() => warmLook(t.style, ids[0])}
							onClick={(e) => {
								setDrilled(true);
								if (!ids.includes(t.scheme as SchemeId))
									pickPalette(
										e,
										false,
										false,
										() => t.setScheme(ids[0], t.mode),
										ids[0],
										t.mode,
										wordEls.current.colors,
									);
								closeFocus("colors");
							}}
						>
							{name}
						</TrayWord>
					))}
				</span>
			);
		if (ax === "scheme")
			return (
				<span className="grid grid-cols-2 gap-x-8">
					{familySchemes.map((id) => (
						<TrayWord
							key={id}
							selected={t.scheme === id}
							onIntent={() => warmLook(t.style, id)}
							onClick={(e) => {
								pickPalette(
									e,
									t.scheme === id,
									false,
									() => t.setScheme(id, t.mode),
									id,
									t.mode,
									wordEls.current.scheme,
								);
								closeFocus("scheme");
							}}
						>
							{SCHEME_WORDS[id]}
						</TrayWord>
					))}
				</span>
			);
		return (
			<span className="grid grid-cols-2 gap-x-8 sm:grid-cols-3">
				{ACCENT_HUES.map((hue) => (
					<TrayWord
						key={hue}
						selected={hueNow === hue && t.accent.kind === "hue"}
						onClick={(e) => {
							if (t.accent.kind === "hue" && hueNow === hue)
								closeFocus("highlight");
							else
								wipePick("highlight", e, () =>
									t.setAccent({ kind: "hue", hue }),
								);
						}}
					>
						{capWord(hue)}
					</TrayWord>
				))}
			</span>
		);
	};

	const wordProps = (ax: Axis) => ({
		axis: ax,
		active: axis === ax,
		placement,
		onToggle: toggle,
		onEscape: closeFocus,
		tray: axis === ax ? trayFor(ax) : null,
	});

	return (
		<div>
			<div
				data-sentence="true"
				className="max-w-[64rem] text-[1.25rem] leading-[1.65] font-extrabold tracking-[-0.02em] text-text min-[400px]:text-[1.6rem] sm:leading-[1.5] sm:text-[clamp(1.6rem,4.2vw,2.9rem)]"
			>
				A <Word {...wordProps("brightness")}>{t.mode}</Word> site
				<br className="sm:hidden" /> that feels
				<br className="hidden sm:block" />{" "}
				<Word {...wordProps("feel")} label={vibeLabel}>
					{feelRest ? (
						<>
							{feelTop} <br className="sm:hidden" />
							{feelRest}
						</>
					) : (
						vibeLabel
					)}
				</Word>
				, in <Word {...wordProps("colors")}>{family}</Word>
				{drilled ? (
					<>
						{" "}
						{familySchemes.length > 1 ? (
							<Word {...wordProps("scheme")}>{schemeWord}</Word>
						) : (
							schemeWord
						)}
					</>
				) : null}
				<br /> colors, with a{" "}
				<Word {...wordProps("highlight")}>
					{accentName(t.accent).toLowerCase()}
				</Word>
				<br /> highlight.
			</div>

			<ExactOptions />
		</div>
	);
}
