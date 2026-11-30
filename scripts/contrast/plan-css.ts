export type CssBlock = {
	start: number;
	end: number;
	global: boolean;
	schemes: string[];
	styles: string[];
	accents: string[];
};

/** Top-level blocks keyed by the theme axis they own. Nested rules stay in their parent. */
export function cssBlocks(css: string): CssBlock[] {
	// Blank out comments, keeping their newlines, so a brace shown inside a
	// comment cannot disturb the scan and line numbers still match the file.
	const text = css.replace(/\/\*[\s\S]*?\*\//gu, (comment) =>
		comment.replace(/[^\n]/gu, " "),
	);
	const lines = text.split("\n");
	const blocks: CssBlock[] = [];
	let selector = "";
	let start = 0;
	let depth = 0;

	const record = (value: string, from: number, to: number) => {
		const schemes = [...value.matchAll(/data-scheme="([^"]+)"/gu)].map(
			(m) => m[1],
		);
		const styles = [...value.matchAll(/data-style="([^"]+)"/gu)].map(
			(m) => m[1],
		);
		const accents = [...value.matchAll(/data-accent="([^"]+)"/gu)].map(
			(m) => m[1],
		);
		if (!schemes.length && !styles.length && !accents.length) return;
		// :root and the bare [data-style] block hold the defaults for a whole
		// axis, so a change there reaches every combination. Split the selector
		// list so a multi-line `:root,` still counts.
		const parts = value.split(",").map((part) => part.trim());
		const root = parts.some((part) => /^:root\b/u.test(part));
		const bareStyle = parts.some((part) =>
			/^\[data-style\]\s*\{?$/u.test(part),
		);
		blocks.push({
			start: from + 1,
			end: to + 1,
			global: root || bareStyle,
			schemes,
			styles,
			accents,
		});
	};

	for (let index = 0; index < lines.length; index++) {
		const line = lines[index];
		if (depth === 0) {
			selector += ` ${line}`;
			const open = line.indexOf("{");
			if (open === -1) continue;
			start = index;
			depth = 1;
			const rest = line.slice(open + 1);
			for (const char of rest) {
				if (char === "{") depth++;
				else if (char === "}") depth--;
			}
			if (depth === 0) {
				record(selector, start, index);
				selector = "";
			}
		} else {
			for (const char of line) {
				if (char === "{") depth++;
				else if (char === "}") depth--;
			}
			if (depth === 0) {
				record(selector, start, index);
				selector = "";
			}
		}
	}
	return blocks;
}
