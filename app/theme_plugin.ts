import plugin from "tailwindcss/plugin";
import { coreThemeTokenBlocks } from "./lib/theme_catalog";
import { DEFAULT_PREFS } from "./lib/themes";

export default plugin(({ addBase }) => {
	// Lazy style blocks ship in their own sheets (vite.config.ts), so the core
	// stylesheet carries only the default style's tokens.
	for (const block of coreThemeTokenBlocks(DEFAULT_PREFS.style)) {
		addBase({ [block.selector]: block.declarations });
	}
});
