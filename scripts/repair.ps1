# Fast repair for the local Paper MCP bridge.
$ErrorActionPreference = 'SilentlyContinue'
$port = 29980
$homeDir = $env:USERPROFILE
$bin = Join-Path $homeDir '.paper-mcp\bin'
$bridge = Join-Path $homeDir 'paper-mcp-bridge.mjs'
$supervise = Join-Path $homeDir 'paper-mcp-bridge-supervise.ps1'
$config = Join-Path $homeDir '.config\opencode\opencode.json'

function Test-Port {
  [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

if (Test-Port) { exit 0 }

New-Item -ItemType Directory -Path $bin -Force | Out-Null
foreach ($name in @('paper-mcp-bridge.mjs', 'paper-mcp-bridge-supervise.ps1')) {
  $src = Join-Path $bin $name
  $dst = Join-Path $homeDir $name
  if ((Test-Path $src) -and -not (Test-Path $dst)) {
    Copy-Item $src $dst -Force
  }
}

if (Test-Path $supervise) {
  Start-Process powershell.exe -ArgumentList @(
    '-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden',
    '-ExecutionPolicy', 'Bypass', '-File', $supervise
  ) -WindowStyle Hidden
}

for ($i = 0; $i -lt 24; $i++) {
  Start-Sleep -Seconds 5
  if (Test-Port) { break }
}
if (-not (Test-Port)) { exit 1 }

# Force OpenCode to retry the Paper connection, then restore exact config.
if (Test-Path $config) {
  $original = [IO.File]::ReadAllText($config)
  $lines = [IO.File]::ReadAllLines($config)
  $hit = -1
  for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match '127\.0\.0\.1:29980') { $hit = $i; break }
  }
  if ($hit -ge 0) {
    for ($j = $hit; $j -lt [Math]::Min($hit + 8, $lines.Count); $j++) {
      if ($lines[$j] -match '"timeout": 600000') {
        $lines[$j] = $lines[$j] -replace '600000', '600001'
        break
      }
    }
    [IO.File]::WriteAllLines($config, $lines)
    Start-Sleep -Seconds 6
    [IO.File]::WriteAllText($config, $original)
  }
}
exit 0
