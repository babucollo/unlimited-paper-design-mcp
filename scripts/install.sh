#!/usr/bin/env bash
# Install local Paper MCP bridge for OpenCode on macOS/Linux.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
bin="$HOME/.paper-mcp/bin"
config_dir="$HOME/.config/opencode"

command -v node >/dev/null 2>&1 || { echo "Node.js 20+ required" >&2; exit 1; }
version=$(node --version | sed 's/^v//' | cut -d. -f1)
if [ "$version" -lt 20 ]; then echo "Node.js 20+ required, found $(node --version)" >&2; exit 1; fi

echo "Installing paper-remote-mcp..."
npm install -g paper-remote-mcp

mkdir -p "$bin"
for name in paper-mcp-bridge.mjs paper-mcp-bridge-supervise.ps1 repair.ps1; do
  cp "$root/scripts/$name" "$bin/$name"
done
chmod +x "$bin"/* || true

mkdir -p "$config_dir"
if [ ! -f "$config_dir/opencode.json" ]; then
  cp "$root/config/opencode.example.json" "$config_dir/opencode.json"
fi

if command -v pwsh >/dev/null 2>&1; then
  nohup pwsh -NoProfile -File "$bin/paper-mcp-bridge-supervise.ps1" >/dev/null 2>&1 &
else
  echo "pwsh not found. Start the supervisor with PowerShell before using Paper MCP."
fi

echo "Done. Sign in to Paper once when the browser opens."
echo "Verify: opencode mcp list"
