import { describe, expect, test } from "bun:test";
import { callInPage, scriptLiteral } from "../inject";

/** Evaluates a generated literal the way the page does, and returns its value. */
const evaluated = (expression: string) =>
	new Function(`return (${expression})`)();

describe("scriptLiteral", () => {
	// Values come from the page being audited. Losing the escaping for these
	// characters would break out of the surrounding script or corrupt the
	// value the audit then measures. Plain JSON values own themselves.
	test("hostile strings evaluate back to the value they were given", () => {
		const values = [
			"</script>",
			"a\u2028b\u2029c",
			'quote " and \\ backslash',
			"<img src=x onerror=alert(1)>",
			"x/y",
		];
		for (const value of values) {
			expect(evaluated(scriptLiteral(value))).toEqual(value);
			expect(scriptLiteral(value)).not.toContain("<");
		}
	});
});

describe("callInPage", () => {
	// The no-argument shape is the dominant production call (scanPage,
	// finishAnimations, unpinSticky, restorePinned). Every chrome.evaluate in
	// the audit depends on this wrapping.
	test("calls a page function with and without arguments", () => {
		expect(evaluated(callInPage(() => "done"))).toBe("done");
		const pair = (left: string, right: boolean) => [left, right];
		expect(evaluated(callInPage(pair, "</script>", false))).toEqual([
			"</script>",
			false,
		]);
	});
});
