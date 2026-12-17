# Genera la hoja interior de la invitación impresa (14 x 19 cm, 300 ppp) en PNG y PDF con Microsoft Edge headless.
# Uso:  powershell -ExecutionPolicy Bypass -File tarjeta\exportar-hoja.ps1
$ErrorActionPreference = "Stop"
$edge = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw "No se encontro Microsoft Edge." }

$dir = $PSScriptRoot
$url = ([System.Uri](Join-Path $dir "hoja-impresa.html")).AbsoluteUri
$perfil = Join-Path $env:TEMP "edge-tarjeta-perfil"
$png = Join-Path $dir "hoja-impresa.png"
$pdf = Join-Path $dir "hoja-impresa.pdf"
$comunes = @("--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
  "--user-data-dir=$perfil", "--virtual-time-budget=8000", "--allow-file-access-from-files")

$ErrorActionPreference = "Continue"   # Edge escribe avisos inofensivos en stderr
& $edge @comunes "--window-size=1654,2244" "--screenshot=$png" $url 2>$null | Out-Null
& $edge @comunes "--no-pdf-header-footer" "--print-to-pdf=$pdf" $url 2>$null | Out-Null
$ErrorActionPreference = "Stop"
foreach ($f in @($png, $pdf)) { if (-not (Test-Path $f)) { throw "No se genero $f" } }
Write-Host "Generadas: hoja-impresa.png (1654x2244, 300 ppp) y hoja-impresa.pdf (14 x 19 cm)"
