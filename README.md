<div align="center">

# unlimited-paper-design-mcp

**Remote-HTTP MCP for Paper design, served locally.** Give your AI agent an editable design canvas without keeping Paper Desktop open.

![Verified write test](./assets/screenshot.svg)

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

## Quickstart

### Windows (PowerShell)

```powershell
git clone https://github.com/WHOELSE150/unlimited-paper-design-mcp.git
cd unlimited-paper-design-mcp
powershell -ExecutionPolicy Bypass -File scripts/install.ps1
```

### macOS / Linux

```bash
git clone https://github.com/WHOELSE150/unlimited-paper-design-mcp.git
cd unlimited-paper-design-mcp
chmod +x scripts/install.sh
./scripts/install.sh
```

Then sign in to Paper when the headless browser opens. Verify:

```bash
opencode mcp list
```

Expected: `✓ unlimited-paper-design`.

## Docs

- [Install and first run](./docs/install.md)
- [Agent setup](./docs/agent-setup.md)
- [Troubleshooting](./docs/troubleshooting.md)
- [Security](./docs/security.md)

## Limitations

- Local only: port `29980` binds to `127.0.0.1`, not the public internet.
- Paper login is per machine; the repo ships no session.
- Uses Paper's web app through `paper-remote-mcp`; a Paper redesign may require an update.

## Credits

Built on [paper-remote-mcp](https://github.com/) and [Paper](https://paper.design). Not affiliated with Paper.

## License

MIT — see [LICENSE](./LICENSE).
