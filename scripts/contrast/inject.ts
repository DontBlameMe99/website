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

/** Calls one self-contained page function with JSON-serialized arguments. */
export function callInPage(
	fn: (...args: never[]) => unknown,
	...args: unknown[]
): string {
	return `(${fn.toString()})(${args.map((arg) => JSON.stringify(arg)).join(", ")})`;
}

/** Runs statements in the page as an awaited async function. */
export function runInPage(statements: string): string {
	return `(async () => { ${statements}; return true })()`;
}
