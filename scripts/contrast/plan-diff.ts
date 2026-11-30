import { spawnSync } from "node:child_process";

function git(args: string[]): string | null {
	const result = spawnSync("git", args, { encoding: "utf8" });
	return result.status === 0 ? result.stdout : null;
}

export function changedFiles(base: string): string[] | null {
	const output = git(["diff", "--name-only", "-z", `${base}...HEAD`]);
	if (output === null) return null;
	return output.split("\0").filter(Boolean);
}

/** New-side line numbers of the hunks changed in `file`, with `-U0`. */
export function changedLines(
	base: string,
	file: string,
): { lines: number[]; deletion: boolean } | null {
	const output = git(["diff", "-U0", `${base}...HEAD`, "--", file]);
	if (output === null) return null;
	const lines = new Set<number>();
	let deletion = false;
	for (const line of output.split("\n")) {
		const match = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/u.exec(line);
		if (!match) continue;
		const start = Number(match[1]);
		const count = match[2] === undefined ? 1 : Number(match[2]);
		if (count === 0) {
			// A deletion has no new-side lines to map. The old side could have
			// been any theme, so the safe answer is the full matrix.
			deletion = true;
			lines.add(start);
		} else {
			for (let index = 0; index < count; index++) lines.add(start + index);
		}
	}
	return { lines: [...lines], deletion };
}
