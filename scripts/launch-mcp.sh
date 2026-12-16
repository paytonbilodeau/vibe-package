#!/bin/sh
# GUI clients often omit package managers from PATH. Try stable links first.
set -eu
entry=$1
installed=$2
for node in /opt/homebrew/bin/node /usr/local/bin/node "$HOME/.volta/bin/node" "$installed" /usr/bin/node \
  "$HOME"/.nvm/versions/node/*/bin/node "$HOME"/.local/share/fnm/node-versions/*/installation/bin/node; do
  if [ -x "$node" ] && "$node" -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 20 || (major === 20 && minor >= 9) ? 0 : 1)' 2>/dev/null; then
    exec "$node" "$entry"
  fi
done
echo "Node 20.9 or later is missing. Install Node and run setup-mcp again." >&2
exit 1
