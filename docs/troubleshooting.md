# Troubleshooting

## `ECONNREFUSED` on 29980

Bridge is not running. Run repair:

```powershell
powershell -ExecutionPolicy Bypass -File ~/.paper-mcp/bin/repair.ps1
```

Check `~/.paper-mcp/bridge.out.log` and `bridge.err.log`.

## OpenCode still shows failed after bridge starts

OpenCode cached the old connection. Touch the config file or change its timeout value once and back. Then `opencode mcp list`.

## `Missing bearer token`

You pointed at port `29979`, Paper Desktop's own headless endpoint. Paper MCP for this repo is `29980`. Fix the config URL.

## Missing bridge scripts

Run repair. It restores scripts from `~/.paper-mcp/bin`. If that folder is gone, rerun the repo installer.

## Browser opens but no tools

Sign in first with `paper-remote-mcp login` (headed browser), then restart repair. The headless bridge reuses that session and cannot show a login page itself.

## Bridge restart-loops

Check `bridge.err.log` for `startup failed`. If it mentions sign-in or auth, run `paper-remote-mcp login` and restart repair.

## Logon error dialog after uninstall

The startup shortcut outlived the install. Delete `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\PaperMCPBridge.vbs`.
