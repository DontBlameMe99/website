import { CopyControl } from "~/components/ui/copy_state";

type TokenKind =
	| "plain"
	| "comment"
	| "string"
	| "keyword"
	| "number"
	| "command";

/** A run of code and the color class that paints it. */
type Token = { text: string; kind: TokenKind };

/**
 * One highlighted language. The capture groups of `pattern` are matched to
 * `kinds` by position, so both lists are edited together.
 */
type LanguageSpec = {
	label: string;
	pattern: RegExp;
	kinds: readonly TokenKind[];
};

/** The short names posts may write in their `lang` prop. */
const LANGUAGE_ALIASES: Record<string, string> = {
	typ: "typst",
	sh: "shell",
	bash: "shell",
};

const LANGUAGES: Record<string, LanguageSpec> = {
	nix: {
		label: "nix",
		pattern:
			/(#[^\n]*)|("(?:\\.|[^"\\])*")|(\b(?:let|in|with|rec|inherit|if|then|else|assert|import)\b)|(\b\d+(?:\.\d+)?\b)/g,
		kinds: ["comment", "string", "keyword", "number"],
	},
	latex: {
		label: "latex",
		pattern: /(%[^\n]*)|(\\[a-zA-Z@]+\*?)|(\b\d+(?:\.\d+)?\b)/g,
		kinds: ["comment", "command", "number"],
	},
	typst: {
		label: "typst",
		pattern:
			/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*")|(\b(?:let|set|show|if|else|for|in|import|include|context|none|auto)\b)|(\b\d+(?:\.\d+)?(?:pt|em|%|cm|mm)?\b)/g,
		kinds: ["comment", "string", "keyword", "number"],
	},
	shell: {
		label: "shell",
		pattern:
			/(#[^\n]*)|("(?:\\.|[^"\\])*"|'[^']*')|(\b(?:if|then|else|fi|for|in|do|done|case|esac|function)\b)|(\b\d+\b)/g,
		kinds: ["comment", "string", "keyword", "number"],
	},
};

/** The kind of a match is the kind of its first group that captured. */
function matchedKind(spec: LanguageSpec, match: RegExpMatchArray): TokenKind {
	const group = match.slice(1).findIndex((value) => value !== undefined);
	return spec.kinds[group] ?? "plain";
}

/** Splits code into colored spans. Unknown languages render as plain text. */
function tokenize(code: string, spec: LanguageSpec): Token[] {
	spec.pattern.lastIndex = 0;
	const tokens: Token[] = [];
	let last = 0;
	for (const match of code.matchAll(spec.pattern)) {
		const index = match.index ?? 0;
		if (index > last) {
			tokens.push({ text: code.slice(last, index), kind: "plain" });
		}
		tokens.push({ text: match[0], kind: matchedKind(spec, match) });
		last = index + match[0].length;
	}
	if (last < code.length) {
		tokens.push({ text: code.slice(last), kind: "plain" });
	}
	return tokens;
}

/** Drops the newline after the opening fence and the indentation before it. */
function trimFence(code: string): string {
	return code.replace(/^\n/, "").replace(/\n\s*$/, "");
}

/** Plain runs stay bare: the surrounding `code` already carries their color. */
function paintTokens(tokens: Token[]): React.ReactNode[] {
	return tokens.map((token, index) =>
		token.kind === "plain" ? (
			token.text
		) : (
			<span key={index} className={`tok-${token.kind}`}>
				{token.text}
			</span>
		),
	);
}

/**
 * A code block with a language tab and a copy button. Long lines stay reachable
 * from the keyboard because the `pre` itself scrolls.
 */
export function CodeBlock({ lang, code }: { lang: string; code: string }) {
	const spec = LANGUAGES[LANGUAGE_ALIASES[lang] ?? lang];
	const body = trimFence(code);
	const name = `${spec?.label ?? lang} code`;

	return (
		<div className="code-block not-prose">
			<div className="code-block__bar">
				<span>{spec?.label ?? lang}</span>
				<CopyControl
					value={body}
					name={name}
					className="code-block__copy inline-flex items-center gap-1"
					copiedMessage="Code copied to the clipboard"
					failedMessage="Could not copy. Select the code instead."
					dataCopied
				/>
			</div>
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: long lines scroll */}
			{/* biome-ignore lint/a11y/useSemanticElements: a code block is a pre */}
			<pre tabIndex={0} role="region" aria-label={name}>
				<code>{spec ? paintTokens(tokenize(body, spec)) : body}</code>
			</pre>
		</div>
	);
}
