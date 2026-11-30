/**
 * Page-side plumbing shared by the audit driver and the scanner.
 *
 * A page function is serialized with `Function.prototype.toString` and
 * evaluated in the page, so it must be self-contained: no imports, no outer
 * bindings. Types are stripped by the transpiler.
 */

/** Resolves once the next paint has landed, two frames from now. */
export const FRAME_WAIT =
	"new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))";

/**
 * Characters that JSON leaves raw but that must not appear in a value that is
 * about to be evaluated as code: `<` and `>` let a value break out of a script
 * tag, and U+2028/U+2029 end a line in older parsers. The escapes below are
 * JSON escapes, so the decoded value is unchanged.
 */
const TAINTED_CHARACTERS = /[<>/\u2028\u2029]/g;

const SCRIPT_ESCAPES: Record<string, string> = {
	"<": "\\u003C",
	">": "\\u003E",
	"/": "\\u002F",
	"\u2028": "\\u2028",
	"\u2029": "\\u2029",
};

/**
 * A JSON literal that is safe to place inside evaluated code. Values come from
 * the page being audited, so they are escaped before they are concatenated.
 */
export function scriptLiteral(value: unknown): string {
	return (JSON.stringify(value) ?? "null").replace(
		TAINTED_CHARACTERS,
		(character) => SCRIPT_ESCAPES[character] ?? character,
	);
}

/** Calls one self-contained page function with JSON-serialized arguments. */
export function callInPage(
	fn: (...args: never[]) => unknown,
	...args: unknown[]
): string {
	return `(${fn.toString()})(${args.map(scriptLiteral).join(", ")})`;
}

/** Runs statements in the page as an awaited async function. */
export function runInPage(statements: string): string {
	return `(async () => { ${statements}; return true })()`;
}
