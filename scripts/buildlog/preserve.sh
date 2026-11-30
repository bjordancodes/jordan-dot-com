#!/bin/sh
# Runs preserve.mjs from a Claude Code hook.
# A hook's shell doesn't load nvm, so Node may not be on PATH: look for it.
NODE="$(command -v node 2>/dev/null)"
if [ -z "$NODE" ]; then
  NODE="$(ls -d "$HOME"/.nvm/versions/node/*/bin/node 2>/dev/null | sort -V | tail -1)"
fi
[ -n "$NODE" ] || exit 0
exec "$NODE" "$(dirname "$0")/preserve.mjs" "$@"
