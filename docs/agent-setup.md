# Agent setup

## Config

Copy `config/opencode.example.json` into your global OpenCode config:

- Windows: `%USERPROFILE%\.config\opencode\opencode.json`
- macOS/Linux: `~/.config/opencode/opencode.json`

Required server entry:

```json
{
  "unlimited-paper-design": {
    "type": "remote",
    "url": "http://127.0.0.1:29980/mcp",
    "protocol": "legacy",
    "oauth": false,
    "timeout": 600000
  }
}
```

`protocol: legacy` prevents newer `server/discover` probes from timing out against this server.

## Agent rule

Copy `config/AGENTS.md` beside the config. It tells the agent to use `tools["unlimited-paper-design"]` and never a `paper` server.

## First call

1. `opencode mcp list` → `✓ unlimited-paper-design`
2. `get_guide({ topic: "paper-mcp-instructions" })`
3. `get_basic_info({ fileId: "<your file id>" })`
4. Write a small test node, screenshot it, then `finish_working_on_nodes`.

Never show raw node IDs to the user.
