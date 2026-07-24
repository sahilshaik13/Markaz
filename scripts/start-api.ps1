# Start Markaz FastAPI BFF on :8000 (reloads on code change).
# Usage:  powershell -File d:\Markaz\scripts\start-api.ps1

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Backend = Join-Path $Root "backend"
$Uvicorn = Join-Path $Backend ".venv\Scripts\uvicorn.exe"

if (-not (Test-Path $Uvicorn)) {
  Write-Error "Missing $Uvicorn — create the venv and install requirements first."
}

# Free port 8000 if something stale is holding it
$pids = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue |
  Select-Object -ExpandProperty OwningProcess -Unique |
  Where-Object { $_ -and $_ -ne 0 }
foreach ($procId in $pids) {
  try {
    Stop-Process -Id $procId -Force -ErrorAction Stop
    Write-Host "Freed port 8000 (killed PID $procId)"
  } catch {
    Write-Host "Could not kill PID $procId: $_"
  }
}

Start-Sleep -Seconds 1
Set-Location $Backend
Write-Host "Starting API on http://127.0.0.1:8000 ..."
& $Uvicorn server:app --host 127.0.0.1 --port 8000 --reload
