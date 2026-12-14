import { DEFAULT_PREFS, STORAGE_KEYS } from "../../app/lib/themes";
import type { Chrome } from "./chrome";
import { callInPage, FRAME_WAIT, runInPage, scriptLiteral } from "./inject";
import type { Combo } from "./jobs";
import { finishAnimations } from "./animations";
import { unpinSticky } from "./pinning";

/** Lazy images start as they come near the viewport and can change the height. */
const SETTLE_PASSES = 4;
/** Each pass scrolls by most of a viewport, so every lazy trigger is crossed. */
const SCROLL_STEP_RATIO = 0.85;
/** An image still loading after this is not going to change the layout. */
const IMAGE_LOAD_TIMEOUT_MS = 3000;
/** Lets the pass's own loads reach `document.images` before the next pass. */
const PASS_SETTLE_MS = 120;
/** Poll the page height after the walk; unchanged twice means it is final. */
const HEIGHT_POLLS = 20;
const HEIGHT_POLL_MS = 80;
/** Late layout and animations still need a frame to land. */
const ANIMATION_SETTLE_MS = 100;
/** The page hydrates, reads storage, loads any lazy sheets, and only then applies the theme. */
const HYDRATION_POLLS = 320;
const HYDRATION_POLL_MS = 25;

/**
 * Fonts, lazy images, and animations decide where text finally lands, so the
 * page is walked top to bottom until its height stops changing.
 */
async function settle(chrome: Chrome): Promise<void> {
	await chrome.evaluate(`(async () => {
		await document.fonts.ready;
		const step = window.innerHeight * ${SCROLL_STEP_RATIO};
		const images = () =>
			Promise.all(
				Array.from(document.images).map((img) =>
					img.complete
						? 0
						: new Promise((resolve) => {
								img.addEventListener("load", resolve, { once: true });
								img.addEventListener("error", resolve, { once: true });
								setTimeout(resolve, ${IMAGE_LOAD_TIMEOUT_MS});
							}),
				),
			);
		// Lazy images only start once they are near the viewport, and each one
		// can change the page height. Walk the page, wait for what that starts,
		// and repeat until the height holds.
		for (let pass = 0; pass < ${SETTLE_PASSES}; pass++) {
			const height = document.documentElement.scrollHeight;
			for (let y = 0; y < height; y += step) {
				window.scrollTo(0, y);
				await ${FRAME_WAIT};
			}
			await images();
			await new Promise((resolve) => setTimeout(resolve, ${PASS_SETTLE_MS}));
			if (document.documentElement.scrollHeight === height) break;
		}
		window.scrollTo(0, 0);
		await ${FRAME_WAIT};
		let last = -1;
		for (let i = 0; i < ${HEIGHT_POLLS}; i++) {
			await new Promise((resolve) => setTimeout(resolve, ${HEIGHT_POLL_MS}));
			const height = document.documentElement.scrollHeight;
			if (height === last) break;
			last = height;
		}
		${callInPage(finishAnimations)};
		await new Promise((resolve) => setTimeout(resolve, ${ANIMATION_SETTLE_MS}));
		return document.documentElement.scrollHeight;
	})()`);
}

/** Stores the job's theme, loads the page, and waits until it has applied it. */
export async function prepareJob(
	chrome: Chrome,
	combo: Combo,
	page: string,
	accent: string,
): Promise<void> {
	const prefs = {
		mode: combo.mode,
		style: combo.style,
		darkScheme: combo.mode === "dark" ? combo.scheme : DEFAULT_PREFS.darkScheme,
		lightScheme:
			combo.mode === "light" ? combo.scheme : DEFAULT_PREFS.lightScheme,
	};
	const store = [
		[STORAGE_KEYS.mode, prefs.mode],
		[STORAGE_KEYS.style, prefs.style],
		[STORAGE_KEYS.darkScheme, prefs.darkScheme],
		[STORAGE_KEYS.lightScheme, prefs.lightScheme],
		[STORAGE_KEYS.accent, accent],
	]
		.map(
			([key, value]) =>
				`localStorage.setItem(${scriptLiteral(key)}, ${scriptLiteral(value)});`,
		)
		.join(" ");
	await chrome.evaluate(`(() => { ${store} })()`);

	await chrome.goto(page);
	await chrome.evaluate(`(async () => {
		const root = document.documentElement;
		const want = {
			style: ${scriptLiteral(prefs.style)},
			scheme: ${scriptLiteral(combo.mode === "dark" ? prefs.darkScheme : prefs.lightScheme)},
			mode: ${scriptLiteral(prefs.mode)},
			accent: ${scriptLiteral(accent)},
		};
		const sheetsReady = () =>
			[...document.querySelectorAll("link[data-style-css],link[data-scheme-css]")].every(
				(link) => link.sheet,
			);
		const applied = () =>
			root.dataset.style === want.style &&
			root.dataset.scheme === want.scheme &&
			root.dataset.accent === want.accent &&
			root.classList.contains(want.mode);
		const hydrated = () => {
			const main = document.querySelector("#main-content");
			if (!main) return false;
			if (Object.keys(main).some((key) => key.startsWith("__reactFiber$"))) return true;
			// Static pages ship no module entry (scripts/strip-static-js.ts), so
			// there is nothing to hydrate: main present with no module script
			// means the boot script alone painted the theme. Lazy post pages
			// keep inert lazy-modulepreload links until their loader replays
			// the entry, so their presence means hydration is still pending.
			return !document.querySelector('script[type="module"],link[rel="lazy-modulepreload"]');
		};
		for (let i = 0; i < ${HYDRATION_POLLS}; i++) {
			if (applied() && sheetsReady() && hydrated()) return true;
			await new Promise((resolve) => setTimeout(resolve, ${HYDRATION_POLL_MS}));
		}
		if (applied() && sheetsReady()) return true;
		throw new Error("the page never applied the requested theme");
	})()`);
	await settle(chrome);
	await chrome.evaluate(callInPage(unpinSticky));
	await chrome.evaluate(runInPage(`await ${FRAME_WAIT}`));
}
