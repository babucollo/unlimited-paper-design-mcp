# Supervisor for the shared Paper MCP bridge (no admin rights needed).
$ErrorActionPreference = 'SilentlyContinue'

$port = 29980
$bridge = Join-Path $PSScriptRoot 'paper-mcp-bridge.mjs'
if (-not (Test-Path $bridge)) { $bridge = Join-Path $env:USERPROFILE 'paper-mcp-bridge.mjs' }
$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $node) { $node = 'C:\Program Files\nodejs\node.exe' }
$logDir = Join-Path $env:USERPROFILE '.paper-mcp'
$outLog = Join-Path $logDir 'bridge.out.log'
$errLog = Join-Path $logDir 'bridge.err.log'
$supLog = Join-Path $logDir 'supervisor.log'

if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }

$mutex = New-Object System.Threading.Mutex($false, 'Global\PaperMcpBridgeSupervisor')
if (-not $mutex.WaitOne(0)) { exit 0 }

function Write-Sup([string]$msg) {
  Add-Content -Path $supLog -Value "$(Get-Date -Format o) [supervisor] $msg"
}

function Get-BridgeProcess {
  Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
    Where-Object { $_.CommandLine -match 'paper-mcp-bridge\.mjs' } |
    Select-Object -First 1
}

function Start-Bridge {
  foreach ($f in @($outLog, $errLog)) {
    if ((Test-Path $f) -and ((Get-Item $f).Length -gt 5MB)) {
      Move-Item -Path $f -Destination "$f.1" -Force
    }
  }
  Start-Process -FilePath $node -ArgumentList @($bridge) `
    -WorkingDirectory $env:USERPROFILE -WindowStyle Hidden
  Write-Sup "started bridge"
}

Write-Sup "supervisor up (pid $PID)"

while ($true) {
  $proc = Get-BridgeProcess
  if (-not $proc) {
    Write-Sup "no bridge process - starting"
    Start-Bridge
    Start-Sleep -Seconds 1
    continue
  }
  Wait-Process -Id $proc.ProcessId -Timeout 10 -ErrorAction SilentlyContinue
  if (Get-Process -Id $proc.ProcessId -ErrorAction SilentlyContinue) {
    Start-Sleep -Milliseconds 500
    continue
  }
  Write-Sup "pid $($proc.ProcessId) exited - restarting"
  Start-Sleep -Milliseconds 200
  Start-Bridge
}
