# Paper design MCP

For all Paper design work, use the `unlimited-paper-design` MCP server (`tools["unlimited-paper-design"]`). Do not use a `paper` server.

The server is a remote HTTP MCP served locally at `http://127.0.0.1:29980/mcp`. Paper Desktop does not need to be open.

If the bridge is unavailable, run `%USERPROFILE%\.paper-mcp\bin\repair.ps1` with PowerShell, then check `bridge.out.log` and `bridge.err.log` under `~/.paper-mcp`. Do not switch to port 29979.
