#!/usr/bin/env bash
# Run the dev server with the watchers owned by scripts/dev.sh.
#
#   dev-runner.sh <worktree> <server> <port> <poll-seconds> <ttl-seconds>

# The slot lock inherited on fd 10 must stay with the server, so the watchers
# close their copies. The start lock on fd 9 is already closed by dev.sh.

worktree=$1
server=$2
port=$3
poll_seconds=$4
ttl_seconds=$5

# Two waits: one per second while the server lives, then fifty quick ones while
# the process group exits before SIGKILL.
check_interval=1
exit_attempts=50
exit_interval=0.2

# The lease watcher: once the worktree is gone the server has nothing to serve,
# so stop the whole group. It outlives dev.sh and holds no locks.
if [ -e "$worktree/.git" ]; then
	( while [ -e "$worktree/.git" ] && kill -0 $$; do sleep "$poll_seconds"; done; kill -TERM 0 ) 10>&- &
else
	echo "dev: no .git under $worktree, this server will not stop itself." >&2
fi

# The expiry watcher: a server that outlives its worktree stops after
# ttl_seconds, unless the group is told to stop earlier.
(
	trap "expire=1" TERM
	for _ in $(seq 1 "$ttl_seconds"); do
		[ -n "${expire:-}" ] && break
		kill -0 $$ 2>/dev/null || exit 0
		sleep "$check_interval"
	done
	kill -TERM -- -$$ 2>/dev/null || kill -TERM $$ 2>/dev/null || true
	for _ in $(seq 1 "$exit_attempts"); do
		kill -0 $$ 2>/dev/null || exit 0
		sleep "$exit_interval"
	done
	kill -KILL -- -$$ 2>/dev/null || kill -KILL $$ 2>/dev/null || true
) 10>&- &

exec env NODE_ENV=development "$server" dev --host 127.0.0.1 --port "$port" --strictPort
