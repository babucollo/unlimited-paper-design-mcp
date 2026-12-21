# Install local Paper MCP bridge for OpenCode on Windows.
param([switch]$SkipLogin)
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$bin = Join-Path $env:USERPROFILE '.paper-mcp\bin'
$configDir = Join-Path $env:USERPROFILE '.config\opencode'
$startup = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Startup\PaperMCPBridge.vbs'

$node = Get-Command node -ErrorAction Stop
$version = [int]((& node --version) -replace '^v', '').Split('.')[0]
if ($version -lt 20) { throw "Node.js 20+ required, found $(& node --version)" }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'npm not found. Install Node.js 20+ first.' }

Write-Host 'Installing paper-remote-mcp...'
npm install -g paper-remote-mcp
if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }

New-Item -ItemType Directory -Path $bin -Force | Out-Null
foreach ($name in @('paper-mcp-bridge.mjs', 'paper-mcp-bridge-supervise.ps1', 'repair.ps1')) {
  Copy-Item (Join-Path $PSScriptRoot $name) (Join-Path $bin $name) -Force
}

Copy-Item (Join-Path $PSScriptRoot 'PaperMCPBridge.vbs') $startup -Force

New-Item -ItemType Directory -Path $configDir -Force | Out-Null
$config = Join-Path $configDir 'opencode.json'
if (-not (Test-Path $config)) {
  Copy-Item (Join-Path $root 'config\opencode.example.json') $config
} else {
  $raw = Get-Content $config -Raw
  if ($raw -notmatch '"unlimited-paper-design"') {
    try {
      $json = $raw | ConvertFrom-Json
      if (-not $json.mcp) { $json | Add-Member -NotePropertyName mcp -NotePropertyValue ([pscustomobject]@{}) -Force }
      if (-not $json.mcp.servers) { $json.mcp | Add-Member -NotePropertyName servers -NotePropertyValue ([pscustomobject]@{}) -Force }
      $entry = [pscustomobject]@{
        type     = 'remote'
        url      = 'http://127.0.0.1:29980/mcp'
        protocol = 'legacy'
        oauth    = $false
        timeout  = 600000
      }
      $json.mcp.servers | Add-Member -NotePropertyName 'unlimited-paper-design' -NotePropertyValue $entry -Force
      $json | ConvertTo-Json -Depth 30 | Set-Content $config -Encoding utf8
      Write-Host "Added unlimited-paper-design to $config"
    } catch {
      Write-Warning "Could not merge into $config (JSONC comments?). Add the entry from config\opencode.example.json by hand."
    }
  }
}

if (-not $SkipLogin) {
  Write-Host 'Sign in to Paper (first run only)...'
  paper-remote-mcp login
}

Write-Host 'Starting bridge repair...'
Start-Process powershell.exe -ArgumentList @(
  '-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden',
  '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $bin 'repair.ps1')
) -WindowStyle Hidden

Write-Host 'Done. Verify: opencode mcp list'
