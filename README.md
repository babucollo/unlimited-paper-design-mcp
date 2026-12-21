<div align="center">

# unlimited-paper-design-mcp

**Remote-HTTP MCP for Paper design, served locally.** Give your AI agent an editable design canvas without keeping Paper Desktop open.

![Cover](./assets/cover.svg)

</div>

## Problem

Design agents need a canvas they can actually edit, not just describe. Paper Desktop's own headless mode demands a bearer token. Keeping the app open wastes RAM.

## What this gives you

- A local bridge on `http://127.0.0.1:29980/mcp`
- OpenCode config with `"protocol": "legacy"` so it connects cleanly
- Windows logon startup and a one-command repair path
- No Paper Desktop window required
- 49 Paper tools: read, write, screenshot, tokens, export

This is **not** Paper's hosted MCP. It runs on your own machine. You sign in to Paper once yourself.

## Requirements

- Windows (the supervisor, repair and startup integration are Windows-only today)
- Node.js 20+
- A Paper account (free tier works)
- Paper's CLI login, once: `paper-remote-mcp login`

## Quickstart

```powershell
git clone https://github.com/babucollo/unlimited-paper-design-mcp.git
cd unlimited-paper-design-mcp
paper-remote-mcp login
powershell -ExecutionPolicy Bypass -File scripts/install.ps1 -SkipLogin
```

`paper-remote-mcp login` opens a normal browser window once. After that, the bridge runs headless.

Then verify:

```bash
opencode mcp list
```

Expected: `✓ unlimited-paper-design`.

## Install with your agent

Do not want to run commands yourself? Copy the prompt from [PROMPT.md](./PROMPT.md) into your AI agent. It carries the full install guide, checks, repair steps, and safety rules.

## Docs

- [Install and first run](./docs/install.md)
- [Agent setup](./docs/agent-setup.md)
- [Best use cases](./docs/use-cases.md)
- [Troubleshooting](./docs/troubleshooting.md)
- [Security](./docs/security.md)

## Limitations

- Windows only for the automation scripts. The MCP itself is plain HTTP.
- Local only: port `29980` binds to `127.0.0.1`, not the public internet.
- Paper login is per machine; the repo ships no session.
- Uses Paper's web app through `paper-remote-mcp`; a Paper update may require changes.

## Credits

Built on [paper-remote-mcp](https://github.com/vcashwin/paper-remote-mcp) and [Paper](https://paper.design). Not affiliated with Paper.

## License

MIT — see [LICENSE](./LICENSE).
