/** Per-style shape tokens: one authored block per style id. */
import type { StyleId } from "../themes";
import type { TokenDeclarations } from "./types";

export const STYLE_TOKENS_BY_ID: Record<StyleId, TokenDeclarations> = {
	neobrutalist: {
		"--bw": "3px",
		"--bw-heavy": "14px",
		"--lift": "-3px",
		"--press": "3px",
		"--control-radius": "0px",
		"--control-edge": "var(--ink)",
		"--panel-edge": "var(--bw) solid var(--edge)",
		"--panel-top-edge": "var(--bw) solid var(--edge)",
		"--well-edge": "var(--bw) solid var(--edge)",
		"--button-edge": "var(--bw) solid var(--edge)",
		"--button-weight": "800",
		"--shadow-hard": "7px 7px 0 light-dark(var(--ink), var(--accent-surface))",
		"--shadow-hard-lg":
			"11px 11px 0 light-dark(var(--ink), var(--accent-surface))",
		"--shadow-hard-sm":
			"4px 4px 0 light-dark(var(--ink), var(--accent-surface))",
		"--shadow-well":
			"inset 4px 4px 0 color-mix(in srgb, var(--ink) 30%, transparent)",
		"--input-shadow": "var(--shadow-well)",
		"--button-hover-shadow":
			"5px 5px 0 light-dark(var(--ink), var(--accent-surface))",
		"--button-press-shadow":
			"1px 1px 0 light-dark(var(--ink), var(--accent-surface))",
		"--hover-edge": "var(--ink)",
		"--hover-fill":
			"color-mix(in srgb, var(--mantle) 55%, var(--plain-surface))",
		"--press-fill":
			"color-mix(in srgb, var(--crust) 85%, var(--plain-surface))",
		"--accent-hover-fill":
			"color-mix(in srgb, var(--ink) 14%, var(--accent-surface))",
		"--accent-press-fill":
			"color-mix(in srgb, var(--ink) 22%, var(--accent-surface))",
		"--card-hover-fill":
			"color-mix(in srgb, var(--mantle) 55%, var(--panel-surface))",
		"--scrollbar-size": "18px",
		"--scrollbar-thumb-line": "3px solid var(--page-surface)",
		"--scrollbar-track": "var(--page-surface)",
	},
	flat: {
		"--bw": "1px",
		"--bw-heavy": "2px",
		"--radius": "0px",
		"--control-radius": "0px",
		"--panel-radius": "0px",
		"--well-radius": "0px",
		"--lift": "0px",
		"--press": "0px",
		"--subtext1": "color-mix(in srgb, var(--subtext1-base) 82%, var(--ink))",
		"--subtext0": "color-mix(in srgb, var(--subtext0-base) 82%, var(--ink))",
		"--overlay2": "color-mix(in srgb, var(--overlay2-base) 82%, var(--ink))",
		"--overlay1": "color-mix(in srgb, var(--overlay1-base) 82%, var(--ink))",
		"--shadow-hard": "none",
		"--shadow-hard-lg": "none",
		"--shadow-hard-sm": "none",
		"--scrollbar-size": "8px",
		"--scrollbar-thumb": "color-mix(in srgb, var(--ink) 70%, transparent)",
		"--edge": "color-mix(in srgb, var(--ink) 70%, transparent)",
		"--panel-edge": "1px solid var(--edge)",
		"--panel-top-edge": "2px solid var(--ink)",
		"--well-edge": "1px solid var(--edge)",
		"--button-edge": "1px solid var(--ink)",
		"--hover-edge": "var(--ink)",
		"--hover-fill": "color-mix(in srgb, var(--mantle) 40%, var(--base))",
		"--press-fill": "var(--mantle)",
		"--card-hover-fill":
			"color-mix( in srgb, var(--mantle) 30%, var(--panel-surface) )",
	},
	paper: {
		"--font-sans":
			'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", "Times New Roman", serif',
		"--bw": "1px",
		"--bw-heavy": "1px",
		"--radius": "2px",
		"--control-radius": "2px",
		"--panel-radius": "2px",
		"--well-radius": "2px",
		"--lift": "0px",
		"--press": "0px",
		"--button-weight": "600",
		"--page-surface": "color-mix(in srgb, var(--peach) 2%, var(--crust))",
		"--panel-surface": "color-mix(in srgb, var(--peach) 2%, var(--base))",
		"--well-surface": "color-mix(in srgb, var(--peach) 1%, var(--mantle))",
		"--plain-surface": "color-mix(in srgb, var(--peach) 2%, var(--base))",
		"--page-image": "none",
		"--panel-image": "none",
		"--well-image": "none",
		"--plain-image": "none",
		"--button-image": "none",
		"--accent-image": "none",
		"--backdrop": "none",
		"--edge": "color-mix(in srgb, var(--ink) 62%, transparent)",
		"--control-edge": "color-mix(in srgb, var(--ink) 62%, transparent)",
		"--panel-edge": "1px solid var(--edge)",
		"--panel-top-edge": "1px solid var(--edge)",
		"--well-edge": "1px solid var(--edge)",
		"--button-edge": "1px solid var(--ink)",
		"--hover-edge": "var(--ink)",
		"--shadow-hard": "none",
		"--shadow-hard-lg": "none",
		"--shadow-hard-sm": "none",
		"--shadow-well": "inset 0 0 0 1px var(--edge)",
		"--input-shadow": "var(--shadow-well)",
		"--label-shadow": "none",
		"--button-hover-shadow": "none",
		"--button-press-shadow": "none",
		"--hover-fill":
			"color-mix(in srgb, var(--mantle) 45%, var(--plain-surface))",
		"--press-fill":
			"color-mix(in srgb, var(--crust) 65%, var(--plain-surface))",
		"--card-hover-fill":
			"color-mix(in srgb, var(--mantle) 40%, var(--panel-surface))",
		"--accent-hover-fill":
			"color-mix(in srgb, var(--ink) 8%, var(--accent-surface))",
		"--accent-press-fill":
			"color-mix(in srgb, var(--ink) 14%, var(--accent-surface))",
		"--scrollbar-size": "8px",
		"--scrollbar-radius": "0px",
		"--scrollbar-thumb": "color-mix(in srgb, var(--ink) 60%, transparent)",
		"--scrollbar-thumb-image": "none",
		"--scrollbar-thumb-line": "2px solid transparent",
		"--scrollbar-track": "transparent",
		"--scrollbar-thumb-shadow": "none",
		"--scrollbar-track-shadow": "none",
	},
	glassmorphism: {
		"--bw": "1px",
		"--bw-heavy": "2px",
		"--radius": "30px",
		"--control-radius": "999px",
		"--panel-radius": "30px",
		"--well-radius": "18px",
		"--press": "0px",
		"--glass-rim": "color-mix(in srgb, var(--text) 55%, transparent)",
		"--glass-rim-soft": "color-mix(in srgb, var(--text) 24%, transparent)",
		"--glass-shade": "color-mix(in srgb, var(--ink) 28%, transparent)",
		"--glass-drop": "color-mix(in srgb, var(--ink) 45%, transparent)",
		"--aurora-mauve":
			"light-dark( color-mix(in srgb, var(--mauve) 3%, var(--crust)), color-mix(in srgb, var(--mauve) 12%, var(--crust)) )",
		"--aurora-blue":
			"light-dark( color-mix(in srgb, var(--blue) 3%, var(--crust)), color-mix(in srgb, var(--blue) 11%, var(--crust)) )",
		"--aurora-wash":
			"light-dark( color-mix(in srgb, var(--sapphire) 2.5%, var(--crust)), color-mix(in srgb, var(--sapphire) 9%, var(--crust)) )",
		"--aurora-pink":
			"light-dark( color-mix(in srgb, var(--pink) 3%, var(--crust)), color-mix(in srgb, var(--pink) 10%, var(--crust)) )",
		"--page-image":
			"radial-gradient( 56rem 44rem at 12% -6%, var(--aurora-mauve), transparent 72% ), radial-gradient(52rem 40rem at 88% 2%, var(--aurora-blue), transparent 72%), linear-gradient( 160deg, var(--aurora-wash) 0%, var(--aurora-mauve) 45%, var(--aurora-pink) 100% )",
		"--backdrop": "blur(14px) saturate(1.3)",
		"--panel-surface":
			"light-dark( color-mix(in srgb, var(--base) 97%, transparent), color-mix(in srgb, var(--mantle) 97%, transparent) )",
		"--well-surface":
			"light-dark( color-mix(in srgb, var(--mantle) 94%, transparent), color-mix(in srgb, var(--crust) 94%, transparent) )",
		"--plain-surface":
			"light-dark( color-mix(in srgb, var(--base) 98%, transparent), color-mix(in srgb, var(--mantle) 98%, transparent) )",
		"--panel-image":
			"linear-gradient( 180deg, color-mix(in srgb, var(--text) 6%, transparent), transparent 6px ), linear-gradient( 0deg, color-mix(in srgb, var(--text) 6%, transparent), transparent 3px )",
		"--button-image": "none",
		"--edge": "color-mix(in srgb, var(--ink) 20%, transparent)",
		"--control-edge": "color-mix(in srgb, var(--ink) 18%, transparent)",
		"--panel-edge":
			"1px solid color-mix(in srgb, var(--text) 26%, transparent)",
		"--panel-top-edge": "2px solid var(--glass-rim)",
		"--well-edge": "1px solid color-mix(in srgb, var(--ink) 22%, transparent)",
		"--button-edge":
			"1px solid color-mix(in srgb, var(--ink) 18%, transparent)",
		"--shadow-hard":
			"0 22px 44px -28px var(--glass-drop), 0 4px 12px -8px color-mix(in srgb, var(--ink) 35%, transparent), inset 0 1px 0 var(--glass-rim), inset 1px 0 0 var(--glass-rim-soft), inset -1px 0 0 var(--glass-rim-soft), inset 0 -1px 0 var(--glass-shade)",
		"--shadow-hard-lg":
			"0 30px 60px -30px var(--glass-drop), 0 8px 18px -12px color-mix(in srgb, var(--ink) 40%, transparent), inset 0 1px 0 var(--glass-rim), inset 1px 0 0 var(--glass-rim-soft), inset -1px 0 0 var(--glass-rim-soft), inset 0 -1px 0 var(--glass-shade)",
		"--shadow-hard-sm":
			"0 10px 24px -16px var(--glass-drop), inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-shade)",
		"--shadow-well":
			"inset 0 1px 0 var(--glass-rim-soft), inset 0 -1px 0 var(--glass-shade)",
		"--button-hover-shadow": "var(--shadow-hard-lg)",
		"--hover-edge":
			"color-mix(in srgb, var(--accent-surface) 45%, var(--edge))",
		"--hover-fill":
			"color-mix(in srgb, var(--mantle) 55%, var(--plain-surface))",
		"--press-fill":
			"color-mix(in srgb, var(--crust) 85%, var(--plain-surface))",
		"--card-hover-fill":
			"color-mix(in srgb, var(--crust) 38%, var(--panel-surface))",
		"--accent-hover-fill":
			"color-mix( in srgb, var(--ink) 14%, var(--accent-surface) )",
		"--accent-press-fill":
			"color-mix( in srgb, var(--ink) 22%, var(--accent-surface) )",
		"--scrollbar-radius": "999px",
		"--scrollbar-thumb": "color-mix(in srgb, var(--text) 45%, transparent)",
		"--scrollbar-thumb-line": "4px solid transparent",
		"--scrollbar-thumb-shadow": "inset 0 1px 0 var(--glass-rim)",
	},
	xp: {
		"--bw": "1px",
		"--bw-heavy": "3px",
		"--radius": "3px",
		"--lift": "-1px",
		"--press": "1px",
		"--font-sans": 'Tahoma, "Segoe UI", Verdana, sans-serif',
		"--xp-desktop-top": "#79b4ef",
		"--xp-title-radius": "8px",
		"--xp-title":
			"linear-gradient( 180deg, #004da3 0%, #004aa5 8%, #0049a3 40%, #0048a0 88%, #0048a0 93%, #004a9c 95%, #003f96 96%, #003f96 100% )",
		"--xp-title-ink": "#fff",
		"--xp-title-shadow": "1px 1px 0 #0f1089",
		"--xp-frame": "#0831d9",
		"--xp-frame-light": "#166aee",
		"--xp-frame-dark": "#001ea0",
		"--xp-silver": "#ece9d8",
		"--xp-border": "#003c74",
		"--xp-field": "#7f9db9",
		"--xp-select": "#1f4a90",
		"--xp-taskbar":
			"linear-gradient( 180deg, #0d4a98 0%, #17478f 10%, #1a4a94 40%, #17468d 100% )",
		"--xp-btn-face":
			"linear-gradient(180deg, #fcfcfb 0%, #f3f3ef 45%, #ecebe6 100%)",
		"--xp-btn-hot":
			"inset 0 0 0 1px #fff, 0 0 0 2px #fdd98c, 0 0 0 3px #e59700",
		"--xp-selected":
			"linear-gradient( 180deg, color-mix(in srgb, var(--xp-frame-dark) 15%, var(--xp-select)) 0%, var(--xp-select) 45%, color-mix(in srgb, var(--xp-frame-dark) 45%, var(--xp-select)) 100% )",
		"--xp-raised":
			"inset 1px 1px 0 color-mix(in srgb, var(--xp-title-ink) 65%, transparent), inset -1px -1px 0 color-mix(in srgb, var(--xp-frame-dark) 55%, transparent)",
		"--xp-recessed":
			"inset 1px 1px 2px color-mix(in srgb, var(--xp-frame-dark) 60%, transparent), inset -1px -1px 0 color-mix(in srgb, var(--xp-title-ink) 45%, transparent)",
		"--xp-success-ink": "#0b4d0b",
		"--edge": "color-mix(in srgb, var(--base) 85%, var(--subtext0))",
		"--panel-edge": "3px solid var(--xp-frame)",
		"--panel-top-edge": "3px solid var(--xp-frame)",
		"--panel-radius": "8px 8px 3px 3px",
		"--well-edge": "3px solid var(--xp-frame)",
		"--well-radius": "8px 8px 3px 3px",
		"--shadow-well": "var(--xp-recessed)",
		"--plain-surface":
			"light-dark( color-mix(in srgb, var(--base) 55%, var(--surface0)), color-mix(in srgb, var(--base) 75%, var(--crust)) )",
		"--button-edge": "1px solid var(--xp-border)",
		"--button-surface": "var(--xp-silver)",
		"--button-image": "var(--xp-btn-face)",
		"--button-ink": "#000",
		"--button-weight": "400",
		"--xp-link": "#0a3aa5",
		"--input-shadow": "var(--xp-recessed)",
		"--hover-edge": "var(--xp-border)",
		"--hover-fill": "var(--xp-silver)",
		"--press-fill": "#d1ccc1",
		"--button-hover-shadow": "var(--xp-btn-hot)",
		"--button-press-shadow": "inset 1px 1px 2px rgb(0 0 0 / 0.25)",
		"--card-hover-fill":
			"color-mix( in srgb, var(--xp-select) 5%, var(--panel-surface) )",
		"--shadow-hard":
			"inset 1px 1px 0 var(--xp-frame-light), inset -1px -1px 0 var(--xp-frame-dark), 2px 2px 10px rgb(0 0 0 / 0.35)",
		"--shadow-hard-lg":
			"inset 1px 1px 0 var(--xp-frame-light), inset -1px -1px 0 var(--xp-frame-dark), 3px 3px 16px rgb(0 0 0 / 0.4)",
		"--shadow-hard-sm": "var(--xp-raised)",
		"--scrollbar-size": "16px",
		"--scrollbar-thumb": "#d6d3c2",
		"--scrollbar-thumb-image": "linear-gradient(90deg, #fdfdfd, #d8d0c4)",
		"--scrollbar-thumb-line": "1px solid #aca899",
		"--scrollbar-thumb-shadow": "inset 0 0 0 1px #fff",
		"--scrollbar-track": "#f1efe2",
		"--scrollbar-track-shadow": "inset 1px 0 0 #aca899",
	},
	msdos: {
		"--bw": "1px",
		"--bw-heavy": "3px",
		"--control-radius": "0px",
		"--lift": "0px",
		"--press": "0px",
		"--font-sans":
			'"JetBrains Mono NF", ui-monospace, "Courier New", monospace',
		"--panel-edge": "1px solid var(--edge)",
		"--panel-top-edge": "1px solid var(--edge)",
		"--well-edge": "1px solid var(--edge)",
		"--button-edge": "1px solid var(--edge)",
		"--hover-edge": "var(--accent-surface)",
		"--hover-fill":
			"color-mix(in srgb, var(--ink) 85%, light-dark(#000, #fff))",
		"--press-fill": "color-mix(in srgb, var(--ink) 82%, var(--accent-surface))",
		"--accent-hover-fill":
			"color-mix(in srgb, var(--ink) 14%, var(--accent-surface))",
		"--accent-press-fill":
			"color-mix(in srgb, var(--ink) 22%, var(--accent-surface))",
		"--button-hover-shadow": "none",
		"--input-shadow": "inset 0 0 0 1px var(--edge)",
		"--shadow-hard":
			"inset 0 0 0 1px var(--edge), 0 0 0 1px var(--page-surface), 0 0 0 2px var(--edge)",
		"--shadow-hard-lg":
			"inset 0 0 0 1px var(--edge), 0 0 0 1px var(--page-surface), 0 0 0 2px var(--edge)",
		"--shadow-hard-sm": "none",
		"--shadow-well": "inset 0 0 0 1px var(--edge)",
		"--dos-chrome":
			"color-mix(in srgb, var(--surface0) 45%, var(--page-surface))",
		"--dos-scan": "light-dark(rgba(255, 255, 255, 0.05), rgba(0, 0, 0, 0.045))",
		"--dos-chrome-image":
			"repeating-linear-gradient( to bottom, transparent 0 4px, var(--dos-scan) 4px 6px )",
		"--page-image":
			"repeating-linear-gradient( to bottom, transparent 0 2px, var(--dos-scan) 2px 3px )",
		"--panel-image": "var(--page-image)",
		"--plain-image": "var(--page-image)",
		"--well-image": "var(--page-image)",
		"--scrollbar-thumb": "var(--accent-surface)",
		"--scrollbar-thumb-image":
			"repeating-linear-gradient( 90deg, var(--page-surface) 0 2px, transparent 2px 5px )",
		"--scrollbar-thumb-line": "1px solid var(--edge)",
		"--scrollbar-track": "var(--page-surface)",
	},
	minecraft: {
		"--bw-heavy": "6px",
		"--lift": "0px",
		"--font-sans":
			'"Minecraft", "Montserrat", ui-sans-serif, system-ui, sans-serif',
		"--mc-gui":
			"light-dark( color-mix(in srgb, var(--surface1) 30%, var(--base)), color-mix(in srgb, var(--text) 88%, var(--surface2)) )",
		"--mc-light":
			"light-dark( color-mix(in srgb, var(--base) 80%, var(--surface0)), color-mix(in srgb, var(--text) 96%, var(--surface2)) )",
		"--mc-dark":
			"light-dark( color-mix(in srgb, var(--surface2) 62%, var(--text)), color-mix(in srgb, var(--surface2) 72%, var(--crust)) )",
		"--mc-deep":
			"light-dark( color-mix(in srgb, var(--text) 62%, var(--surface2)), color-mix(in srgb, var(--crust) 30%, var(--surface0)) )",
		"--mc-hover":
			"light-dark( color-mix(in srgb, var(--base) 42%, var(--surface0)), color-mix(in srgb, var(--text) 91%, var(--surface2)) )",
		"--mc-press":
			"light-dark( color-mix(in srgb, var(--surface1) 45%, var(--base)), color-mix(in srgb, var(--text) 82%, var(--surface2)) )",
		"--mc-ink":
			"light-dark( color-mix(in srgb, #000 20%, var(--ink)), color-mix(in srgb, #000 22%, var(--crust)) )",
		"--mc-grain":
			"repeating-linear-gradient( 0deg, transparent 0 3px, color-mix(in srgb, var(--text) 8%, transparent) 3px 4px )",
		"--mc-dirt": "#1e150f",
		"--page-surface": "var(--mc-dirt)",
		"--page-image":
			'image-set( url("/images/minecraft/dirt.png") 1x, url("/images/minecraft/dirt@2x.png") 2x, url("/images/minecraft/dirt@3x.png") 3x )',
		"--control-edge": "var(--mc-deep)",
		"--panel-edge": "3px solid var(--mc-deep)",
		"--panel-top-edge": "3px solid var(--mc-deep)",
		"--panel-radius": "0px",
		"--well-edge": "2px solid var(--mc-deep)",
		"--well-radius": "0px",
		"--shadow-hard":
			"inset 2px 2px 0 var(--mc-light), inset -2px -2px 0 var(--mc-dark), 5px 5px 0 color-mix(in srgb, var(--mc-ink) 45%, transparent)",
		"--shadow-hard-lg":
			"inset 2px 2px 0 var(--mc-light), inset -2px -2px 0 var(--mc-dark), 7px 7px 0 color-mix(in srgb, var(--mc-ink) 45%, transparent)",
		"--shadow-hard-sm":
			"inset 2px 2px 0 var(--mc-light), inset -2px -2px 0 var(--mc-dark)",
		"--shadow-well":
			"inset 2px 2px 0 var(--mc-dark), inset -2px -2px 0 var(--mc-light)",
		"--button-edge": "3px solid var(--mc-deep)",
		"--button-surface": "var(--mc-gui)",
		"--button-image": "var(--mc-grain)",
		"--plain-image": "none",
		"--panel-image": "none",
		"--accent-image": "var(--mc-grain)",
		"--button-ink": "var(--mc-ink)",
		"--hover-edge": "var(--mc-deep)",
		"--hover-fill": "var(--mc-hover)",
		"--press-fill": "var(--mc-press)",
		"--button-hover-shadow":
			"inset 2px 2px 0 var(--mc-light), inset -2px -2px 0 var(--mc-dark), 6px 6px 0 color-mix(in srgb, var(--mc-ink) 45%, transparent)",
		"--button-press-shadow":
			"inset 2px 2px 0 var(--mc-dark), inset -2px -2px 0 var(--mc-light)",
		"--input-shadow":
			"inset 2px 2px 0 var(--mc-dark), inset -2px -2px 0 var(--mc-light)",
		"--card-hover-fill": "var(--mantle)",
		"--scrollbar-size": "16px",
		"--scrollbar-thumb": "var(--mc-gui)",
		"--scrollbar-thumb-image":
			"repeating-linear-gradient( 90deg, transparent 0 5px, color-mix(in srgb, var(--mc-dark) 35%, transparent) 5px 6px )",
		"--scrollbar-thumb-line": "2px solid var(--mc-deep)",
		"--scrollbar-thumb-shadow": "inset 2px 2px 0 var(--mc-light)",
		"--scrollbar-track": "var(--mc-dark)",
		"--scrollbar-track-shadow": "inset 2px 0 0 var(--mc-ink)",
	},
	material: {
		"--bw": "1px",
		"--bw-heavy": "3px",
		"--radius": "20px",
		"--control-radius": "999px",
		"--panel-radius": "24px",
		"--well-radius": "16px",
		"--lift": "0px",
		"--press": "0px",
		"--shadow-hard":
			"inset 0 1px 0 color-mix(in srgb, var(--text) 6%, transparent), 0 1px 2px light-dark(rgb(0 0 0 / 0.18), rgb(0 0 0 / 0.45)), 0 8px 24px light-dark(rgb(0 0 0 / 0.08), rgb(0 0 0 / 0.35))",
		"--shadow-hard-lg":
			"inset 0 1px 0 color-mix(in srgb, var(--text) 6%, transparent), 0 2px 4px light-dark(rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.5)), 0 16px 40px light-dark(rgb(0 0 0 / 0.12), rgb(0 0 0 / 0.45))",
		"--shadow-hard-sm": "none",
		"--button-hover-shadow":
			"inset 0 1px 0 color-mix(in srgb, var(--text) 6%, transparent), 0 1px 2px light-dark(rgb(0 0 0 / 0.18), rgb(0 0 0 / 0.45)), 0 8px 24px light-dark(rgb(0 0 0 / 0.08), rgb(0 0 0 / 0.35))",
		"--mat-bar": "color-mix(in srgb, var(--accent-surface) 3%, var(--base))",
		"--mat-track":
			"light-dark( color-mix(in srgb, var(--accent-surface) 8%, var(--base)), color-mix(in srgb, var(--accent-surface) 3%, var(--base)) )",
		"--mat-state":
			"light-dark( color-mix(in srgb, var(--accent-surface) 10%, var(--base)), color-mix(in srgb, var(--accent-surface) 4%, var(--base)) )",
		"--mat-line": "color-mix(in srgb, var(--ink) 12%, transparent)",
		"--scrollbar-size": "12px",
		"--scrollbar-radius": "999px",
		"--scrollbar-thumb":
			"color-mix( in srgb, var(--accent-surface) 45%, var(--surface2) )",
		"--scrollbar-thumb-line": "4px solid transparent",
		"--page-surface":
			"color-mix(in srgb, var(--accent-surface) 3%, var(--base))",
		"--panel-surface":
			"color-mix(in srgb, var(--accent-surface) 4%, var(--base))",
		"--plain-surface":
			"light-dark( color-mix(in srgb, var(--accent-surface) 5%, var(--base)), color-mix(in srgb, var(--accent-surface) 4%, var(--base)) )",
		"--well-surface": "light-dark( var(--base), var(--crust) )",
		"--mat-pole": "light-dark(#000, #fff)",
		"--mat-ink-lift": "color-mix(in srgb, var(--text) 80%, var(--mat-pole))",
		"--subtext1":
			"color-mix(in srgb, var(--subtext1-base) 50%, var(--mat-ink-lift))",
		"--subtext0":
			"color-mix(in srgb, var(--subtext0-base) 50%, var(--mat-ink-lift))",
		"--overlay2":
			"color-mix(in srgb, var(--overlay2-base) 50%, var(--mat-ink-lift))",
		"--overlay1":
			"color-mix(in srgb, var(--overlay1-base) 50%, var(--mat-ink-lift))",
		"--button-surface": "var(--plain-surface)",
		"--shadow-well": "none",
		"--edge": "var(--mat-line)",
		"--control-edge": "color-mix(in srgb, var(--ink) 22%, transparent)",
		"--panel-edge": "1px solid var(--mat-line)",
		"--panel-top-edge": "var(--panel-edge)",
		"--well-edge": "1px solid transparent",
		"--button-edge": "1px solid transparent",
		"--hover-edge":
			"color-mix(in srgb, var(--accent-surface) 45%, transparent)",
		"--hover-fill":
			"light-dark( color-mix(in srgb, var(--accent-surface) 5%, var(--base)), color-mix(in srgb, var(--accent-surface) 4%, var(--base)) )",
		"--press-fill": "var(--mat-state)",
		"--card-hover-fill":
			"light-dark( color-mix(in srgb, var(--accent-surface) 7%, var(--base)), color-mix(in srgb, var(--accent-surface) 4%, var(--base)) )",
		"--accent-hover-fill":
			"color-mix(in srgb, var(--ink) 8%, var(--accent-surface))",
		"--accent-press-fill":
			"color-mix( in srgb, var(--ink) 14%, var(--accent-surface) )",
		"--input-shadow":
			"inset 0 -2px 0 color-mix(in srgb, var(--accent-surface) 60%, transparent)",
	},
	skeuomorphic: {
		"--bw-heavy": "8px",
		"--radius": "8px",
		"--control-radius": "5px",
		"--panel-radius": "14px",
		"--well-radius": "7px",
		"--press": "3px",
		"--edge":
			"light-dark( color-mix(in srgb, var(--crust) 60%, #000), color-mix(in srgb, var(--crust) 45%, #000) )",
		"--subtext1": "color-mix(in srgb, var(--subtext1-base) 30%, var(--ink))",
		"--subtext0": "color-mix(in srgb, var(--subtext0-base) 30%, var(--ink))",
		"--overlay2": "color-mix(in srgb, var(--overlay2-base) 30%, var(--ink))",
		"--overlay1": "color-mix(in srgb, var(--overlay1-base) 30%, var(--ink))",
		"--page-surface":
			"light-dark( color-mix(in srgb, var(--crust) 25%, #fff), color-mix(in srgb, var(--crust) 55%, #000) )",
		"--shadow-hard":
			"inset 0 3px 0 light-dark(rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.5)), inset 0 -3px 0 light-dark(rgba(0, 0, 0, 0.16), rgba(0, 0, 0, 0.55)), 0 6px 0 light-dark( color-mix(in srgb, var(--crust) 40%, #000), color-mix(in srgb, var(--base) 45%, var(--crust)) ), 0 2px 5px light-dark(rgba(0, 0, 0, 0.22), rgba(0, 0, 0, 0)), 0 20px 32px -12px light-dark(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.9))",
		"--shadow-hard-lg":
			"inset 0 3px 0 light-dark(rgba(255, 255, 255, 1), rgba(255, 255, 255, 0.65)), inset 0 -3px 0 light-dark(rgba(0, 0, 0, 0.16), rgba(0, 0, 0, 0.55)), 0 8px 0 light-dark( color-mix(in srgb, var(--crust) 40%, #000), color-mix(in srgb, var(--base) 45%, var(--crust)) ), 0 4px 9px light-dark(rgba(0, 0, 0, 0.22), rgba(0, 0, 0, 0)), 0 28px 42px -14px light-dark(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.95))",
		"--button-hover-shadow":
			"inset 0 2px 0 light-dark(rgba(255, 255, 255, 1), rgba(255, 255, 255, 0.7)), inset 0 -2px 0 light-dark(rgba(0, 0, 0, 0.14), rgba(0, 0, 0, 0.55)), 0 5px 0 light-dark( color-mix(in srgb, var(--crust) 40%, #000), color-mix(in srgb, var(--base) 45%, var(--crust)) ), 0 3px 6px light-dark(rgba(0, 0, 0, 0.22), rgba(0, 0, 0, 0)), 0 12px 18px -8px light-dark(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.8))",
		"--shadow-hard-sm":
			"inset 0 2px 0 light-dark( rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.55) ), inset 0 -2px 0 light-dark(rgba(0, 0, 0, 0.14), rgba(0, 0, 0, 0.55)), 0 4px 0 light-dark( color-mix(in srgb, var(--crust) 40%, #000), color-mix(in srgb, var(--base) 45%, var(--crust)) ), 0 2px 4px light-dark(rgba(0, 0, 0, 0.22), rgba(0, 0, 0, 0)), 0 10px 16px -8px light-dark(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.8))",
		"--shadow-well":
			"inset 0 3px 7px light-dark(rgba(0, 0, 0, 0.22), rgba(0, 0, 0, 0.6)), inset 0 1px 0 light-dark(rgba(0, 0, 0, 0.12), rgba(0, 0, 0, 0.45)), inset 0 -2px 0 light-dark(rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.14))",
		"--button-press-shadow":
			"inset 0 4px 9px light-dark(rgba(0, 0, 0, 0.26), rgba(0, 0, 0, 0.7)), inset 0 -1px 0 light-dark(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.2))",
		"--page-image":
			"radial-gradient( 130% 80% at 50% -10%, light-dark(rgba(255, 255, 255, 0.5), rgba(0, 0, 0, 0.3)), transparent 62% )",
		"--panel-image":
			"linear-gradient( 180deg, light-dark(rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.4)) 0, light-dark(rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.08)) 6px, light-dark(rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0)) 14px, light-dark(rgba(255, 255, 255, 0.06), rgba(0, 0, 0, 0.28)) 100% ), repeating-linear-gradient( 90deg, color-mix(in srgb, var(--ink) 2.5%, transparent) 0 1px, transparent 1px 4px )",
		"--well-image":
			"light-dark( linear-gradient(180deg, rgba(255, 255, 255, 0.06), transparent 55%), linear-gradient(180deg, rgba(0, 0, 0, 0.08), transparent 55%) )",
		"--plain-image":
			"linear-gradient( 180deg, light-dark(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.5)) 0, light-dark(rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1)) 2px, transparent 4px, light-dark(rgba(255, 255, 255, 0.05), rgba(0, 0, 0, 0.2)) 100% )",
		"--button-image":
			"linear-gradient( 180deg, light-dark(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.5)) 0, light-dark(rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1)) 2px, transparent 3px )",
		"--input-shadow": "var(--shadow-well)",
		"--label-shadow":
			"0 1px 0 light-dark(rgba(255, 255, 255, 0.7), rgba(0, 0, 0, 0.55))",
		"--hover-edge":
			"color-mix(in srgb, var(--accent-surface) 40%, var(--edge))",
		"--hover-fill":
			"color-mix(in srgb, var(--mantle) 45%, var(--plain-surface))",
		"--press-fill": "var(--crust)",
		"--card-hover-fill":
			"color-mix(in srgb, var(--crust) 35%, var(--panel-surface))",
		"--scrollbar-size": "16px",
		"--scrollbar-radius": "6px",
		"--scrollbar-thumb": "var(--surface2)",
		"--scrollbar-thumb-shadow":
			"inset 0 2px 0 light-dark(rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.5)), inset 0 -2px 0 light-dark(rgba(0, 0, 0, 0.16), rgba(0, 0, 0, 0.5))",
		"--scrollbar-track": "var(--well-surface)",
		"--scrollbar-track-shadow":
			"inset 0 2px 4px light-dark(rgba(0, 0, 0, 0.18), rgba(0, 0, 0, 0.45))",
	},
	futuristic: {
		"--bw": "1px",
		"--bw-heavy": "2px",
		"--control-radius": "0px",
		"--lift": "0px",
		"--press": "0px",
		"--fut-display": '"Montserrat", ui-sans-serif, system-ui, sans-serif',
		"--fut-dot":
			"light-dark( color-mix(in srgb, var(--accent-surface) 2.5%, transparent), color-mix(in srgb, var(--accent-surface) 1.5%, transparent) )",
		"--fut-line":
			"light-dark( color-mix(in srgb, var(--ink) 8%, transparent), color-mix(in srgb, var(--ink) 5%, transparent) )",
		"--fut-strip": "color-mix(in srgb, var(--accent-surface) 42%, transparent)",
		"--fut-frame": "color-mix(in srgb, var(--accent-surface) 45%, var(--edge))",
		"--fut-scan": "color-mix(in srgb, var(--accent-surface) 12%, transparent)",
		"--fut-mesh":
			"conic-gradient( from 90deg, var(--fut-dot) 0 25%, transparent 0 50%, var(--fut-dot) 0 75%, transparent 0 )",
		"--fut-grid":
			"linear-gradient(90deg, var(--fut-line) 1px, transparent 1px)",
		"--fut-ticks":
			"repeating-linear-gradient( 90deg, var(--fut-line) 0 1px, transparent 1px 6px )",
		"--panel-image":
			"linear-gradient(180deg, var(--fut-strip), transparent), var(--fut-grid)",
		"--well-image": "linear-gradient(transparent, transparent)",
		"--plain-image": "linear-gradient(transparent, transparent)",
		"--button-image":
			"linear-gradient(180deg, var(--fut-strip), transparent), var(--fut-ticks)",
		"--edge": "color-mix(in srgb, var(--ink) 58%, var(--accent-surface))",
		"--control-edge": "var(--fut-frame)",
		"--panel-edge": "var(--bw) solid var(--fut-frame)",
		"--panel-top-edge": "var(--bw-heavy) solid var(--fut-frame)",
		"--well-edge": "var(--bw) solid var(--edge)",
		"--button-edge": "var(--bw) solid var(--fut-frame)",
		"--hover-edge": "var(--accent-surface)",
		"--hover-fill":
			"color-mix(in srgb, var(--mantle) 50%, var(--plain-surface))",
		"--press-fill": "var(--crust)",
		"--card-hover-fill":
			"color-mix(in srgb, var(--crust) 30%, var(--panel-surface))",
		"--shadow-hard":
			"2px 2px 0 color-mix(in srgb, var(--accent-surface) 24%, transparent)",
		"--shadow-hard-lg":
			"3px 3px 0 color-mix(in srgb, var(--accent-surface) 32%, transparent)",
		"--shadow-hard-sm":
			"1px 1px 0 color-mix(in srgb, var(--accent-surface) 22%, transparent)",
		"--shadow-well":
			"inset 0 0 0 1px color-mix(in srgb, var(--ink) 18%, transparent)",
		"--input-shadow": "var(--shadow-well)",
		"--button-hover-shadow":
			"2px 2px 0 color-mix(in srgb, var(--accent-surface) 38%, transparent)",
		"--accent-hover-fill":
			"color-mix(in srgb, light-dark(#000, #fff) 12%, var(--accent-surface))",
		"--accent-press-fill":
			"color-mix(in srgb, light-dark(#000, #fff) 20%, var(--accent-surface))",
		"--button-press-shadow":
			"inset 0 0 0 1px color-mix(in srgb, var(--ink) 32%, transparent), inset 2px 2px 0 color-mix(in srgb, var(--accent-surface) 25%, transparent)",
		"--scrollbar-size": "10px",
		"--scrollbar-thumb": "var(--accent-surface)",
		"--scrollbar-track": "var(--page-surface)",
	},
};
