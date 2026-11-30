import { describe, expect, test } from "bun:test";
import { callInPage, scriptLiteral } from "../inject";

/** Evaluates a generated literal the way the page does, and returns its value. */
const evaluated = (expression: string) =>
	new Function(`return (${expression})`)();

describe("scriptLiteral", () => {
	test("evaluates back to the value it was given", () => {
		const values = [
			"plain",
			"</script>",
			"a\u2028b\u2029c",
			'quote " and \\ backslash',
			"<img src=x onerror=alert(1)>",
			42,
			-0.5,
			true,
			null,
			["x/y", { nested: ["<", 1] }],
			{ "dbm-style": "flat", "dbm-theme": "dark" },
		];
		for (const value of values) {
			expect(evaluated(scriptLiteral(value))).toEqual(value);
		}
	});

	test("leaves no character that could end the surrounding script", () => {
		const literal = scriptLiteral("</script> and <b> and a\u2028b");
		expect(literal).not.toContain("<");
		expect(literal).not.toContain(">");
		expect(literal).not.toContain("/");
		expect(literal).not.toContain("\u2028");
		expect(literal).toContain("\\u003C");
		expect(literal).toContain("\\u002F");
	});

	test("serializes a value that JSON cannot express as null", () => {
		expect(scriptLiteral(undefined)).toBe("null");
	});
});

describe("callInPage", () => {
	test("passes its arguments through the same escaping", () => {
		const concatenate = (left: string, right: string) => left + right;
		const expression = callInPage(concatenate, "</script>", "a/b");
		expect(expression).not.toContain("</script>");
		expect(evaluated(expression)).toBe("</script>a/b");
	});

	test("calls a page function with no arguments", () => {
		expect(evaluated(callInPage(() => "done"))).toBe("done");
	});
});
