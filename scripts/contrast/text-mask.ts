/**
 * Paints every glyph in one chosen color so coverage never depends on the text
 * color. Self-contained: injected with `Function.prototype.toString`.
 */
export function setTextMask(color: string | null): string | null {
	const ID = "__wcag_text_mask";
	let tag = document.getElementById(ID) as HTMLStyleElement | null;
	if (!tag) {
		tag = document.createElement("style");
		tag.id = ID;
		tag.textContent = [
			"*,*::before,*::after,*::marker{",
			"-webkit-text-fill-color:var(--wcag-mask) !important;",
			"text-shadow:none !important;",
			"}",
			"svg text:not([data-wcag-skip]){fill:var(--wcag-mask) !important}",
			"input::placeholder,textarea::placeholder,::marker{color:var(--wcag-mask) !important}",
		].join("");
		document.head.appendChild(tag);
	}
	if (!color) {
		tag.disabled = true;
		return null;
	}
	document.documentElement.style.setProperty("--wcag-mask", color);
	tag.disabled = false;
	return color;
}

/**
 * Hides every glyph while keeping every box, border, and background intact.
 * Self-contained: injected with `Function.prototype.toString`.
 */
export function setTextHidden(hidden: boolean): boolean {
	const ID = "__wcag_text_hidden";
	let tag = document.getElementById(ID) as HTMLStyleElement | null;
	if (!tag) {
		tag = document.createElement("style");
		tag.id = ID;
		tag.textContent = [
			"*,*::before,*::after,*::marker{",
			"-webkit-text-fill-color:transparent !important;",
			"text-shadow:none !important;",
			"}",
			// Color-font glyphs ignore text fill. Visibility hides pseudo
			// text (bullets, markers) regardless of font, keeping boxes.
			"*::before,*::after,*::marker{visibility:hidden !important}",
			"svg text{fill:transparent !important}",
			"input::placeholder,textarea::placeholder,::marker{color:transparent !important}",
		].join("");
		document.head.appendChild(tag);
	}
	tag.disabled = !hidden;
	return tag.disabled;
}
