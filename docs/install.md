# Install and first run

## Requirements

- Node.js 20 or newer
- npm
- Windows, macOS, or Linux
- A Paper account (free tier works)

## Install

Windows:

```powershell
git clone https://github.com/WHOELSE150/unlimited-paper-design-mcp.git
cd unlimited-paper-design-mcp
powershell -ExecutionPolicy Bypass -File scripts/install.ps1
```

macOS/Linux:

```bash
git clone https://github.com/WHOELSE150/unlimited-paper-design-mcp.git
cd unlimited-paper-design-mcp
chmod +x scripts/install.sh
./scripts/install.sh
```

The installer installs `paper-remote-mcp`, copies the bridge into `~/.paper-mcp/bin`, writes the OpenCode config if none exists, installs the Windows logon startup, and starts repair once.

## First sign-in

The bridge launches a hidden Chromium profile. Sign in to Paper once in that browser. The session stays in your local profile, outside the repo.

## Verify

```bash
opencode mcp list
```

Expected: `✓ unlimited-paper-design`.

Then ask your agent: `get_guide({ topic: "paper-mcp-instructions" })`.

## Repair

If the bridge dies:

```powershell
powershell -ExecutionPolicy Bypass -File ~/.paper-mcp/bin/repair.ps1
```

On macOS/Linux, start the supervisor with `pwsh` if available, then rerun OpenCode.
