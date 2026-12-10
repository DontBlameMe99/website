import { Moon, Sun } from "lucide-react";
import { useRef } from "react";
import { paintedMode } from "~/lib/theme_dom";
import { useTheme } from "~/lib/theme_context";
import { ensureSchemeCss, schemeCssReady } from "~/lib/style_css";
import { schemeForMode } from "~/lib/themes";
import { preloadWipe, wipeFrom } from "~/lib/wipe_lazy";

/** A square button that spills the next palette in as a liquid blob. */
export function ThemeToggle() {
	const { mode, setMode, darkScheme, lightScheme } = useTheme();
	const ref = useRef<HTMLButtonElement>(null);
	const pickSeq = useRef(0);
	const nextTheme = mode === "dark" ? "light" : "dark";
	const label = `Switch to ${nextTheme} theme`;

	const targetScheme = () =>
		schemeForMode(
			paintedMode() === "dark" ? "light" : "dark",
			darkScheme,
			lightScheme,
		);
	// Warm the wipe chunk and the incoming scheme sheet ahead of the click, so
	// the wipe only starts once the paint it reveals is fully styled.
	const intent = () => {
		preloadWipe();
		void ensureSchemeCss(targetScheme());
	};
	const toggle = () => {
		const button = ref.current;
		if (!button) return;
		const go = () =>
			wipeFrom(button, () =>
				setMode(paintedMode() === "dark" ? "light" : "dark"),
			);
		const scheme = targetScheme();
		if (schemeCssReady(scheme)) go();
		const seq = ++pickSeq.current;
		if (schemeCssReady(scheme)) go();
		else
			void ensureSchemeCss(scheme).then((ok) => {
				if (ok && seq === pickSeq.current) go();
			});
	};
	return (
		<button
			ref={ref}
			type="button"
			onClick={toggle}
			onMouseEnter={intent}
			onFocus={intent}
			aria-label={label}
			title={label}
			className="nb-button h-9 w-9 shrink-0 justify-center p-0"
		>
			{/* The glyphs are driven by the mode class the boot script already set,
			    so they animate without waiting for hydration. */}
			<span
				className="relative grid size-3.5 place-items-center"
				aria-hidden="true"
			>
				<span className="theme-moon absolute">
					<Moon className="size-3.5" />
				</span>
				<span className="theme-sun absolute">
					<Sun className="size-3.5" />
				</span>
			</span>
		</button>
	);
}
