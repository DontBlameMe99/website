import {
	ensureSchemeCss,
	ensureStyleCss,
	styleCssReady,
} from "~/lib/style_css";
import { useTheme } from "~/lib/theme_context";
import type { Accent, SchemeChoice, StyleChoice, StyleId } from "~/lib/themes";
import { wipeFrom } from "~/lib/wipe_lazy";
import { isCurrentStylePick, nextStylePick } from "./wipe";

export const accentName = (accent: Accent): string =>
	accent.kind === "hue" ? accent.hue : accent.hex;

export const capWord = (s: string): string =>
	s ? s[0].toUpperCase() + s.slice(1) : s;

/** Warm the style and scheme sheets a choice needs, without applying it. */
export function warmLook(style: StyleChoice, scheme: SchemeChoice) {
	void ensureStyleCss(style);
	if (scheme !== "custom") void ensureSchemeCss(scheme);
}

/** Style pick with the same lag guard and wipe the style cards use. */
export function useStylePick() {
	const { style, setStyle } = useTheme();
	return (
		event: React.MouseEvent<HTMLElement>,
		next: StyleId,
		origin?: HTMLElement | null,
	) => {
		const seq = nextStylePick();
		if (style === next) return;
		const card = origin ?? event.currentTarget;
		const go = () => wipeFrom(card, () => setStyle(next));
		if (styleCssReady(next)) go();
		else
			void ensureStyleCss(next).then((ok) => {
				if (ok && isCurrentStylePick(seq)) go();
			});
	};
}
