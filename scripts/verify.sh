#!/usr/bin/env bash
# Run the whole check suite, inside the flake when needed.
set -euo pipefail

# readlink resolves the script so the re-exec below runs this same file from the
# repository root, whatever path the caller used.
self="$(readlink -f "$0")"
cd "$(git rev-parse --show-toplevel)"

die() {
	echo "verify: $*" >&2
	exit 1
}

# bun only exists inside the flake: re-exec once through nix develop. The guard
# variable turns a second miss into an error instead of a loop.
if ! command -v bun >/dev/null; then
	[[ -z ${DBM_VERIFY_NIX:-} ]] || die "bun is still missing inside 'nix develop'."
	command -v nix >/dev/null || die "bun and nix are both unavailable."
	DBM_VERIFY_NIX=1 exec nix develop -c "$self" "$@"
fi

bun run verify
