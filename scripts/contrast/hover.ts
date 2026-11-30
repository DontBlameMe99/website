/**
 * Forces every `:hover` rule on by moving the pseudo-class out of the
 * selector and onto a class added to each element. This keeps the cascade,
 * layers, and media conditions untouched, and is reversible. Sibling-only
 * effects cannot occur in real hover anyway.
 *
 * Self-contained: injected with `Function.prototype.toString`.
 */
export function setHover(hidden: boolean): boolean {
	const MARK = "__wcag_hover";
	const store = window as unknown as {
		__wcagHover?: { rules: [CSSStyleRule, string][]; on: boolean };
	};
	if (!store.__wcagHover) store.__wcagHover = { rules: [], on: false };
	const state = store.__wcagHover;

	if (hidden && !state.on) {
		const visit = (rules: CSSRuleList) => {
			for (const rule of Array.from(rules)) {
				const withNested = rule as CSSRule & { cssRules?: CSSRuleList };
				if (withNested.cssRules) visit(withNested.cssRules);
				const styleRule = rule as CSSStyleRule;
				if (!styleRule.selectorText?.includes(":hover")) continue;
				const original = styleRule.selectorText;
				try {
					styleRule.selectorText = original.replaceAll(":hover", `.${MARK}`);
					state.rules.push([styleRule, original]);
				} catch {
					// A selector that cannot survive the rewrite stays inert.
				}
			}
		};
		for (const sheet of Array.from(document.styleSheets)) {
			try {
				visit(sheet.cssRules);
			} catch {
				// Cross-origin sheets cannot be read.
			}
		}
		for (const el of Array.from(document.querySelectorAll("*"))) {
			el.classList.add(MARK);
		}
		state.on = true;
	} else if (!hidden && state.on) {
		for (const [rule, original] of state.rules) rule.selectorText = original;
		state.rules = [];
		for (const el of Array.from(document.querySelectorAll(`.${MARK}`))) {
			el.classList.remove(MARK);
		}
		state.on = false;
	}
	return state.on;
}
