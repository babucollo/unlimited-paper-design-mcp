# Install and first run

Windows only for the automation scripts. The MCP endpoint itself is portable.

## Requirements

- Windows 10 or 11
- Node.js 20 or newer, with npm
- PowerShell
- A Paper account (free tier works)

## Install

```powershell
git clone https://github.com/babucollo/unlimited-paper-design-mcp.git
cd unlimited-paper-design-mcp
paper-remote-mcp login
powershell -ExecutionPolicy Bypass -File scripts/install.ps1 -SkipLogin
```

What each step does:

1. `paper-remote-mcp login` opens a headed browser once. Sign in to Paper. This is the only interactive step.
2. `install.ps1` installs `paper-remote-mcp` globally, copies the bridge into `~/.paper-mcp/bin`, merges the server entry into `~/.config/opencode/opencode.json`, installs the logon startup, and starts repair.

Drop `-SkipLogin` if you want the installer to run the login itself.

## Verify

```bash
opencode mcp list
```

Expected: `✓ unlimited-paper-design`.

Then ask your agent: `get_guide({ topic: "paper-mcp-instructions" })`.

## Repair

If the bridge dies:

```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\.paper-mcp\bin\repair.ps1"
```

## Uninstall

```powershell
Remove-Item "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup\PaperMCPBridge.vbs" -ErrorAction SilentlyContinue
Remove-Item "$env:USERPROFILE\.paper-mcp" -Recurse -Force -ErrorAction SilentlyContinue
```

Then remove the `unlimited-paper-design` entry from `~/.config/opencode/opencode.json`.
