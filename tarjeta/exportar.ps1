# Genera las imagenes de la invitacion con Microsoft Edge en modo headless.
# Uso:  powershell -ExecutionPolicy Bypass -File tarjeta\exportar.ps1
$ErrorActionPreference = "Stop"
$edge = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw "No se encontro Microsoft Edge." }

$dir = $PSScriptRoot
$url = ([System.Uri](Join-Path $dir "tarjeta.html")).AbsoluteUri
$perfil = Join-Path $env:TEMP "edge-tarjeta-perfil"

$salidas = @(
  @{ f = "vertical"; w = 1080; h = 1920; out = Join-Path $dir "invitacion-1080x1920.png" },
  @{ f = "cuadrado"; w = 1080; h = 1080; out = Join-Path $dir "invitacion-1080x1080.png" },
  @{ f = "og";       w = 1200; h = 630;  out = Join-Path $dir "og-image.png" }
)

foreach ($s in $salidas) {
  $ErrorActionPreference = "Continue"   # Edge escribe avisos inofensivos en stderr
  & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
    "--user-data-dir=$perfil" --virtual-time-budget=6000 `
    "--window-size=$($s.w),$($s.h)" "--screenshot=$($s.out)" "$url`?f=$($s.f)" 2>$null | Out-Null
  $ErrorActionPreference = "Stop"
  if (-not (Test-Path $s.out)) { throw "No se genero $($s.out)" }
  Write-Host "Generada: $($s.out)"
}

# Copia la imagen de vista previa (JPG) a la pagina web
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile((Join-Path $dir "og-image.png"))
$destino = Join-Path $dir "..\public\assets\og-image.jpg"
New-Item -ItemType Directory -Force (Split-Path $destino) | Out-Null
$img.Save($destino, [System.Drawing.Imaging.ImageFormat]::Jpeg)
$img.Dispose()
Write-Host "Copiada: $destino"
