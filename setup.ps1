# One-time setup on Windows (PowerShell). Needs uv, Node 18+ and ffmpeg.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if (-not (Get-Command uv -ErrorAction SilentlyContinue)) { Write-Host "Install uv first: https://docs.astral.sh/uv/"; exit 1 }
uv sync
Push-Location remotion; npm ci; Pop-Location
New-Item -ItemType Directory -Force renders, remotion/public/vo | Out-Null
Write-Host "OK. Try:  uv run tools/facts.py vo earth-template ; uv run tools/facts.py render earth-template"
