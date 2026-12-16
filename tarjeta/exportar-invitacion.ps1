# Genera las imagenes de la invitacion con Microsoft Edge en modo headless:
#   invitacion-9x16  (1080x1920)  y  invitacion-3x4  (1080x1440), en PNG y JPG.
# Uso:  powershell -ExecutionPolicy Bypass -File tarjeta\exportar-invitacion.ps1
$ErrorActionPreference = "Stop"
$edge = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw "No se encontro Microsoft Edge." }

$dir = $PSScriptRoot
$url = ([System.Uri](Join-Path $dir "invitacion.html")).AbsoluteUri
$perfil = Join-Path $env:TEMP "edge-tarjeta-perfil"
Add-Type -AssemblyName System.Drawing
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$param = New-Object System.Drawing.Imaging.EncoderParameters 1
$param.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 92L

$formatos = @(
  @{ nombre = "invitacion-9x16"; h = 1920; q = "" },
  @{ nombre = "invitacion-3x4";  h = 1440; q = "?f=34" }
)
foreach ($s in $formatos) {
  $png = Join-Path $dir "$($s.nombre).png"
  $ErrorActionPreference = "Continue"   # Edge escribe avisos inofensivos en stderr
  & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
    "--user-data-dir=$perfil" --virtual-time-budget=8000 --allow-file-access-from-files `
    "--window-size=1080,$($s.h)" "--screenshot=$png" "$url$($s.q)" 2>$null | Out-Null
  $ErrorActionPreference = "Stop"
  if (-not (Test-Path $png)) { throw "No se genero $png" }
  $img = [System.Drawing.Image]::FromFile($png)
  $img.Save((Join-Path $dir "$($s.nombre).jpg"), $codec, $param)
  $img.Dispose()
  Write-Host "Generada: $($s.nombre) (.png y .jpg)"
}
