# Install prompt for your AI agent

Copy the block below into any coding agent with terminal access (Claude Code, Codex, Cursor, OpenCode, Windsurf...). It carries the full install guide, so you do not have to explain anything.

```text
Install the local Paper design MCP for me.

Repo: https://github.com/babucollo/unlimited-paper-design-mcp
What it is: a remote-HTTP MCP server for Paper design, served locally at http://127.0.0.1:29980/mcp. It lets you write real design layers into Paper while Paper Desktop stays closed. It is NOT Paper's hosted MCP and it needs no API key.

Requirements: Windows 10/11, Node.js 20+ with npm, PowerShell, and a Paper account.

Do this in order and stop if a check fails:

1. Check the machine:
   - node --version must be v20 or newer
   - npm --version must work
   - $PSVersionTable must show PowerShell
   If Node is missing or older, stop and tell me to install Node.js 20+ first.

2. Clone and enter the repo:
   git clone https://github.com/babucollo/unlimited-paper-design-mcp.git
   cd unlimited-paper-design-mcp

3. Sign in to Paper once:
   paper-remote-mcp login
   This opens a normal browser window. Tell me to finish signing in there, and wait for me to confirm before continuing.

4. Install:
   powershell -ExecutionPolicy Bypass -File scripts/install.ps1 -SkipLogin
   The installer copies the bridge to %USERPROFILE%\.paper-mcp\bin, merges the server entry into %USERPROFILE%\.config\opencode\opencode.json, installs the logon startup, and starts the bridge.

5. Verify:
   opencode mcp list
   Success looks like: ✓ unlimited-paper-design  connected
   Then confirm tools work with get_guide({ topic: "paper-mcp-instructions" }).

6. If it fails, repair and read logs:
   powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\.paper-mcp\bin\repair.ps1"
   Get-Content "$env:USERPROFILE\.paper-mcp\bridge.out.log" -Tail 30
   Get-Content "$env:USERPROFILE\.paper-mcp\bridge.err.log" -Tail 30
   If err.log mentions sign-in or auth, rerun step 3.
   If OpenCode still shows failed after the bridge is up, touch the config file so OpenCode reconnects.
   Do NOT switch the URL to port 29979. That is Paper Desktop's endpoint and it requires a bearer token.

Safety rules:
- Never print, copy, or commit tokens, cookies, or browser profile data.
- Do not delete anything outside the cloned repo and %USERPROFILE%\.paper-mcp without asking me.
- Do not edit other OpenCode servers in my config; only add or update "unlimited-paper-design".

When done, show me the output of `opencode mcp list` and one successful Paper tool call.
```
