/**
 * Every DOM write the theme makes: the brightness classes, the style and scheme
 * attributes, the custom tokens, and the browser chrome color. The boot script
 * writes the same attributes before hydration, so a state it already painted
 * must not be painted again.
 */
import type { ThemeState } from "~/lib/custom_theme_state";
import {
	inkOn,
	type Mode,
	PALETTE_TOKENS,
	STYLE_TOKENS,
	schemeForMode,
} from "~/lib/themes";

/**
 * A surface token as a plain sRGB color. Reading the custom property back gives
 * whatever the style wrote, which can be a scheme-dependent function like
 * light-dark(); a used color resolves it, and the canvas turns that into the
 * `rgb()` form `theme-color` parses everywhere.
 */
const usedColor = (node: Element, token: string): string => {
	const probe = document.createElement("span");
	probe.style.color = `var(${token})`;
	node.appendChild(probe);
	const used = getComputedStyle(probe).color;
	probe.remove();

	// A plain sRGB value is what theme-color wants already. Anything wider is
	// read back through the canvas, which always answers in sRGB.
	if (used.startsWith("rgb")) return used;

	const canvas = document.createElement("canvas");
	canvas.width = 1;
	canvas.height = 1;
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) return used;
	context.fillStyle = used;
	context.fillRect(0, 0, 1, 1);
	const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
	return `rgb(${r}, ${g}, ${b})`;
};

/* Every token a custom set can write, so a change of theme leaves none behind. */
const CUSTOM_KEYS = [...PALETTE_TOKENS, ...STYLE_TOKENS, "accent-surface"];

/** Every visible surface reads its color and shape from these attributes. */
export const applyTheme = ({ prefs, custom }: ThemeState) => {
	const root = document.documentElement;
	root.classList.toggle("dark", prefs.mode === "dark");
	root.classList.toggle("light", prefs.mode === "light");
	root.dataset.style = prefs.style;
	const scheme = schemeForMode(prefs.mode, prefs.darkScheme, prefs.lightScheme);
	root.dataset.scheme = scheme;

	for (const token of CUSTOM_KEYS) root.style.removeProperty(`--${token}`);
	// A custom palette has no scheme block to declare its brightness, and the
	// build lowers light-dark() to this pair, so both have to be written here.
	root.style.colorScheme = prefs.mode;
	writeBrightness(prefs.mode);
	if (scheme === "custom") writeTokens(custom[prefs.mode]);
	if (prefs.style === "custom") writeTokens(custom.style);

	// A hue is an attribute the palette re-resolves per scheme. A hex has to be
	// written over it, and it brings its own ink.
	if (prefs.accent.kind === "custom") {
		delete root.dataset.accent;
		root.style.setProperty("--accent-surface", prefs.accent.hex);
		root.style.setProperty("--on-accent", inkOn(prefs.accent.hex));
	} else {
		root.dataset.accent = prefs.accent.hue;
	}

	// A style may write a scheme-dependent function here, so read a used color.
	syncChromeColor();
};

/**
 * True when the document already shows what the boot script painted, so the
 * mount effect only has to fill in what the script does not write.
 */
export const paintedByBootScript = ({ prefs }: ThemeState): boolean => {
	const root = document.documentElement;
	const scheme = schemeForMode(prefs.mode, prefs.darkScheme, prefs.lightScheme);
	const matches =
		root.dataset.style === prefs.style &&
		root.dataset.scheme === scheme &&
		root.classList.contains(prefs.mode);
	if (!matches) return false;
	return (
		prefs.accent.kind !== "hue" || root.dataset.accent === prefs.accent.hue
	);
};

/**
 * The brightness the document is painted in. A view transition reads this
 * rather than React state, which lags behind the class the wipe starts from.
 */
export const paintedMode = (): Mode =>
	document.documentElement.classList.contains("light") ? "light" : "dark";

/** The browser chrome color follows the page surface, not the mode. */
export const syncChromeColor = () => {
	const page = usedColor(document.documentElement, "--page-surface");
	if (!page) return;
	// There is one meta per color-scheme query for the pre-hydration paint.
	for (const meta of document.querySelectorAll<HTMLMetaElement>(
		'meta[name="theme-color"]',
	))
		meta.content = page;
};

/**
 * light-dark() is lowered to a pair of custom properties at build time, and only
 * the scheme blocks declare them. A custom palette needs them written too, or
 * every lowered color takes the dark branch.
 */
const writeBrightness = (mode: Mode) => {
	const root = document.documentElement;
	root.style.setProperty(
		"--lightningcss-light",
		mode === "light" ? "initial" : " ",
	);
	root.style.setProperty(
		"--lightningcss-dark",
		mode === "dark" ? "initial" : " ",
	);
};

const writeTokens = (tokens: Record<string, string> | null) => {
	if (!tokens) return;
	const root = document.documentElement;
	for (const [token, value] of Object.entries(tokens))
		root.style.setProperty(`--${token}`, value);
};
