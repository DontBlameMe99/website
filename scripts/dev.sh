#!/usr/bin/env bash
# Start and inspect this worktree's dev server.
#
# A server stops when its worktree is deleted, after its one hour lease, or
# when the process exits. At most four dev servers run across all projects.
#
#   ./scripts/dev.sh start
#   ./scripts/dev.sh status
#   ./scripts/dev.sh url
#   ./scripts/dev.sh clean
set -euo pipefail

# --- Where the state lives ------------------------------------------------

root="$(git rev-parse --show-toplevel)"
cd "$root"

xdg_cache_home="${XDG_CACHE_HOME:-$HOME/.cache}"
cache_root="$xdg_cache_home/dbm-dev"
worktree_hash="$(printf '%s' "$root" | sha256sum | cut -c1-12)"
state_dir="$cache_root/$worktree_hash"
pid_file="$state_dir/pid"
port_file="$state_dir/port"
log_file="$state_dir/dev.log"
server_bin="$root/node_modules/.bin/react-router"

slot_dir="$xdg_cache_home/dev-server-slots"

# --- Tunables -------------------------------------------------------------

# The runner checks every poll_seconds that the worktree still exists, and any
# server it leaves behind expires after server_ttl seconds.
poll_seconds=60
server_ttl=3600

# Dev servers allowed across all worktrees at once.
slot_count=4

# The preferred port range: port_first to port_last, port_span ports wide.
port_first=5200
port_span=200
port_last=$((port_first + port_span - 1))

# A health request may take probe_timeout seconds before it counts as failure.
probe_timeout=2

# Booting: one check per ready_interval, up to ready_attempts, with the last
# log_tail_lines lines shown when the server never answers.
ready_attempts=120
ready_interval=1
log_tail_lines=20

# Stopping: one check per stop_interval, up to stop_attempts, then SIGKILL.
stop_attempts=50
stop_interval=0.2

die() {
	echo "dev: $*" >&2
	exit 1
}

# --- Locks ----------------------------------------------------------------

# The lock is held on fd 10 through exec, so the kernel releases the slot when
# the server exits, even if no agent stops it.
acquire_slot() {
	local i
	mkdir -p "$slot_dir"
	for ((i = 1; i <= slot_count; i++)); do
		exec 10>"$slot_dir/slot-$i" || continue
		if flock -n 10; then
			return 0
		fi
		exec 10>&-
	done
	die "All $slot_count dev server slots are in use. Wait for a lease to expire or stop a server."
}

# Serializes the commands that read and write this worktree's state.
lock_state() {
	mkdir -p "$state_dir"
	exec 9>"$state_dir/start.lock"
	flock 9
}

unlock_state() {
	flock -u 9 2>/dev/null || true
	exec 9>&-
}

# --- Process helpers ------------------------------------------------------

pid_alive() {
	[[ -n ${1:-} ]] && kill -0 "$1" 2>/dev/null
}

# Only signal a saved pid's group while that pid still leads it.
process_group_is_pid() {
	local pid stat pgrp session
	pid=${1:-}
	[[ -n $pid && -r /proc/$pid/stat ]] || return 1
	stat="$(cat "/proc/$pid/stat")" || return 1
	stat="${stat##*) }"
	read -r _ _ pgrp session _ <<<"$stat"
	[[ $pgrp == "$pid" && $session == "$pid" ]]
}

# Kills the server recorded in this worktree's state, if the process is still
# ours. A pid can be recycled, so check its command and group before signalling.
stop_saved() {
	local pid
	pid="$(cat "$pid_file" 2>/dev/null || true)"
	[[ -n $pid ]] || return 0
	pid_alive "$pid" || return 0
	grep -qaF -- "$server_bin" "/proc/$pid/cmdline" 2>/dev/null || return 0
	process_group_is_pid "$pid" || return 0
	kill -- -"$pid" 2>/dev/null || true
	for _ in $(seq 1 "$stop_attempts"); do
		pid_alive "$pid" || return 0
		sleep "$stop_interval"
	done
	process_group_is_pid "$pid" || return 0
	kill -9 -- -"$pid" 2>/dev/null || true
}

# Drops the state of servers that no longer run, which their own worktree would
# otherwise never do once it is gone. A directory without a recorded pid belongs
# to a start still in flight, so leave it alone.
prune_state() {
	local dir pid
	for dir in "$cache_root"/*/; do
		[[ $dir == "$state_dir/" ]] && continue
		pid="$(cat "$dir/pid" 2>/dev/null || true)"
		[[ -n $pid ]] || continue
		if ! pid_alive "$pid"; then
			rm -rf "$dir"
		fi
	done
}

# --- Port and URL helpers -------------------------------------------------

port_listening() {
	(exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null
}

url_of() {
	printf 'http://127.0.0.1:%s\n' "$1"
}

# Answers only if the server on that port replies within probe_timeout.
answering() {
	curl -fsS -m "$probe_timeout" -o /dev/null "$(url_of "$1")" 2>/dev/null
}

# --- State helpers --------------------------------------------------------

require_state() {
	[[ -f $pid_file ]] || die "No dev server for this worktree."
}

forget_state() {
	rm -f "$pid_file" "$port_file"
}

# --- Commands -------------------------------------------------------------

start() {
	if ! command -v bun >/dev/null; then
		[[ -z ${DBM_DEV_NIX:-} ]] || die "bun is still missing inside 'nix develop'."
		command -v nix >/dev/null || die "bun and nix are both unavailable."
		DBM_DEV_NIX=1 exec nix develop -c "$0" start
	fi

	lock_state
	prune_state

	if [[ -f $pid_file ]]; then
		local saved_pid saved_port
		saved_pid="$(cat "$pid_file")"
		saved_port="$(cat "$port_file" 2>/dev/null || true)"
		if pid_alive "$saved_pid" && answering "$saved_port"; then
			echo "Already running on port $saved_port."
			echo "URL: $(url_of "$saved_port")"
			unlock_state
			return 0
		fi
		stop_saved
		forget_state
	fi

	[[ -x $server_bin ]] || die "node_modules/.bin/react-router is missing. Run 'nix develop -c bun install'."

	# Prefer a port derived from the worktree path so restarts land on the same
	# one, then walk the range until nothing is listening.
	local base port="" offset
	base=$((port_first + (16#${worktree_hash:0:2} % port_span)))
	for offset in $(seq 0 $((port_span - 1))); do
		local candidate=$((port_first + (base - port_first + offset) % port_span))
		if ! port_listening "$candidate"; then
			port="$candidate"
			break
		fi
	done
	[[ -n $port ]] || die "No free port between $port_first and $port_last."

	acquire_slot
	echo "Starting the dev server on port $port..."
	# The runner keeps the watchers out of this script. setsid makes the server
	# a session leader, and the runner execs it so the saved pid is the server's.
	# The slot lock stays on fd 10 until that process exits.
	setsid "$root/scripts/dev-runner.sh" "$root" "$server_bin" "$port" \
		"$poll_seconds" "$server_ttl" >"$log_file" 2>&1 </dev/null 9>&- &
	local pid=$!
	exec 10>&-
	printf '%s\n' "$pid" >"$pid_file"
	printf '%s\n' "$port" >"$port_file"

	local ready=0
	for _ in $(seq 1 "$ready_attempts"); do
		pid_alive "$pid" || {
			tail -n "$log_tail_lines" "$log_file" >&2 || true
			die "The dev server exited. See $log_file."
		}
		if answering "$port"; then
			ready=1
			break
		fi
		sleep "$ready_interval"
	done
	[[ $ready -eq 1 ]] || die "The dev server did not answer. See $log_file."

	echo "Running on port $port."
	echo "URL: $(url_of "$port")"
	echo "Log: $log_file"
	unlock_state
}

clean() {
	lock_state
	if [[ -f $pid_file ]]; then
		stop_saved
		forget_state
	fi
	rm -rf "$root/build"
	echo "Removed $root/build."
	unlock_state
}

status() {
	require_state
	local pid port
	pid="$(cat "$pid_file")"
	port="$(cat "$port_file")"
	pid_alive "$pid" || die "Not running (stale state for port $port)."
	answering "$port" || die "Not answering on port $port."
	echo "PID: $pid"
	echo "URL: $(url_of "$port")"
}

url() {
	require_state
	pid_alive "$(cat "$pid_file")" || die "No running dev server for this worktree."
	url_of "$(cat "$port_file")"
}

# --- Dispatch -------------------------------------------------------------

case "${1:-}" in
	start) start ;;
	status) status ;;
	url) url ;;
	clean) clean ;;
	*)
		echo "usage: $0 {start|status|url|clean}" >&2
		exit 2
		;;
esac
