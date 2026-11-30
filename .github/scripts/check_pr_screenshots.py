#!/usr/bin/env python3
"""Require two embedded images in the description of a code-changing PR."""

import os
import re
import sys
from pathlib import Path

CODE_SUFFIXES = {
    ".c", ".cc", ".cpp", ".cs", ".css", ".go", ".h", ".hpp", ".html",
    ".java", ".js", ".jsx", ".kt", ".lua", ".nix", ".php", ".py", ".rb",
    ".rs", ".scala", ".sh", ".sql", ".svelte", ".swift", ".ts", ".tsx",
    ".vue", ".yaml", ".yml", ".zig",
}
CODE_NAMES = {"Dockerfile", "Justfile", "Makefile"}

REQUIRED_IMAGES = 2
INDENTED_CODE_WIDTH = 4

HTML_COMMENT = re.compile(r"<!--.*?-->", re.DOTALL)
CODE_SPAN = re.compile(r"(`+)(?!`).*?(?<!`)\1(?!`)", re.DOTALL)
FENCE = re.compile(r"(`{3,}|~{3,})(.*)")
BLOCKQUOTE = re.compile(r"^\s*(?:>\s?)+")
LIST_ITEM = re.compile(r"^( *)(?:[-*+]|\d+[.)])\s+")
MARKDOWN_IMAGE = re.compile(
    r"""!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)"""
)
HTML_IMAGE = re.compile(
    r"<img\b[^>]*?(?<![\w-])src\s*=\s*(?:\"([^\"]+)\"|'([^']+)|([^\s>]+))",
    re.IGNORECASE,
)
REFERENCE_IMAGE = re.compile(r"!\[([^\]]*)\]\[([^\]]*)\]")
SHORTCUT_IMAGE = re.compile(r"!\[([^\]]+)\](?![ \t]*\()(?![ \t]*\[)")
LINK_DEFINITION = re.compile(
    r"^\s{0,3}\[([^\]]+)\]:\s*(?:<([^>]+)>|(\S+))",
    re.MULTILINE,
)

EMBEDDED_IMAGE_PATTERNS = (MARKDOWN_IMAGE, HTML_IMAGE)


def indent_width(text):
    """Columns before the first non-blank, a tab counting as a block."""
    if text.startswith("\t"):
        return INDENTED_CODE_WIDTH
    return len(text) - len(text.lstrip(" "))


def closes_fence(marker, fence):
    """True when a fence marker ends the block that `fence` opened."""
    return bool(
        marker
        and marker.group(1)[0] == fence[0]
        and len(marker.group(1)) >= len(fence)
        and not marker.group(2).strip()
    )


def visible_lines(body):
    """Drop comments and code that GitHub does not render as images."""
    fence = None
    paragraph = False
    list_indent = None
    kept = []
    for line in HTML_COMMENT.sub("", body).splitlines():
        content = BLOCKQUOTE.sub("", line)
        marker = FENCE.match(content.lstrip())
        if fence is not None:
            if closes_fence(marker, fence):
                fence = None
            continue
        if marker:
            fence = marker.group(1)
            paragraph = False
            list_indent = None
            continue
        item = LIST_ITEM.match(content)
        if item:
            list_indent = len(item.group(0))
            paragraph = True
            kept.append(line)
            continue
        if not content.strip():
            paragraph = False
            list_indent = None
            kept.append(line)
            continue
        indent = indent_width(content)
        under_item = (
            list_indent is not None
            and indent >= list_indent + INDENTED_CODE_WIDTH
        )
        if under_item:
            continue
        indented_prose = indent >= INDENTED_CODE_WIDTH
        if indented_prose and not paragraph and list_indent is None:
            continue
        kept.append(line)
        paragraph = True
    return CODE_SPAN.sub("", "\n".join(kept))


def normalized_label(label):
    return " ".join(label.strip().lower().split())


def first_source(match, start=0):
    """The first captured group at or after `start` that holds a source."""
    groups = match.groups()[start:]
    return next((group for group in groups if group), "").strip()


def link_definitions(body):
    """Label to source for the link definitions, the first one per label."""
    definitions = {}
    for match in LINK_DEFINITION.finditer(body):
        source = first_source(match, 1)
        if source:
            label = normalized_label(match.group(1))
            if label not in definitions:
                definitions[label] = source
    return definitions


def referenced_image_labels(body):
    """Labels of the reference and shortcut images, in scan order."""
    labels = [
        match.group(2) or match.group(1)
        for match in REFERENCE_IMAGE.finditer(body)
    ]
    labels += [match.group(1) for match in SHORTCUT_IMAGE.finditer(body)]
    return labels


def embedded_images(body):
    """Sources of the images the description shows, in document order."""
    body = visible_lines(body)
    sources = []
    for pattern in EMBEDDED_IMAGE_PATTERNS:
        for match in pattern.finditer(body):
            source = first_source(match)
            if source and source not in sources:
                sources.append(source)

    definitions = link_definitions(body)
    for label in referenced_image_labels(body):
        source = definitions.get(normalized_label(label))
        if source and source not in sources:
            sources.append(source)
    return sources


def read_changed_files(path):
    """The non-empty lines of a changed-files list."""
    lines = Path(path).read_text(encoding="utf-8").splitlines()
    return [line.strip() for line in lines if line.strip()]


def is_code_file(name):
    path = Path(name)
    return path.suffix.lower() in CODE_SUFFIXES or path.name in CODE_NAMES


def changed_code_files(path):
    return [name for name in read_changed_files(path) if is_code_file(name)]


def report_missing(code_files, images):
    """Explain the failure on the job's log, listing what triggered it."""
    print("::error::Code-changing PR needs two embedded images in the PR description.")
    print(f"Found {len(images)}. Embed a Before screenshot and an After screenshot.")
    print("Source files changed:")
    for name in code_files:
        print(f"  {name}")


def main():
    if len(sys.argv) != 2:
        print("usage: check_pr_screenshots.py <changed-files.txt>", file=sys.stderr)
        return 2

    code_files = changed_code_files(sys.argv[1])
    if not code_files:
        print("No source files changed; screenshot check skipped.")
        return 0

    images = embedded_images(os.environ.get("PR_BODY", ""))
    if len(images) >= REQUIRED_IMAGES:
        print(f"Found {len(images)} embedded images in the PR description.")
        return 0

    report_missing(code_files, images)
    return 1


if __name__ == "__main__":
    sys.exit(main())
