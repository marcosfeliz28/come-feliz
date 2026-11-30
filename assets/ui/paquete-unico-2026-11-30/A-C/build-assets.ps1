Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$source = Join-Path $root 'references\Come Feliz - Lamina P-PC14.png'
$uiRoot = Split-Path (Split-Path $root -Parent) -Parent
$logoSource = Join-Path $uiRoot 'marca-v3\produccion-C\C-cf-tenedor-1024.png'

function Save-Png([System.Drawing.Bitmap]$bitmap, [string]$path) {
  $dir = Split-Path -Parent $path
  New-Item -ItemType Directory -Path $dir -Force | Out-Null
  $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
}

function Crop-Exact([System.Drawing.Bitmap]$bitmap, [System.Drawing.Rectangle]$rect, [string]$path) {
  $out = $bitmap.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  Save-Png $out $path
  $out.Dispose()
}

function Resize-HighQuality([System.Drawing.Bitmap]$bitmap, [int]$width, [int]$height, [string]$path) {
  $out = New-Object System.Drawing.Bitmap $width, $height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($out)
  $g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.DrawImage($bitmap, 0, 0, $width, $height)
  $g.Dispose()
  Save-Png $out $path
  $out.Dispose()
}

function Make-Square([System.Drawing.Bitmap]$cell, [int]$size, [string]$path) {
  $out = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($out)
  $g.Clear($cell.GetPixel(0,0))
  $g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $scale = [Math]::Min($size / $cell.Width, $size / $cell.Height)
  $w = [int]([Math]::Round($cell.Width * $scale))
  $h = [int]([Math]::Round($cell.Height * $scale))
  $x = [int](($size - $w) / 2)
  $y = [int](($size - $h) / 2)
  $g.DrawImage($cell, $x, $y, $w, $h)
  $g.Dispose()
  Save-Png $out $path
  $out.Dispose()
}

function Get-Hsv([System.Drawing.Color]$c) {
  return @($c.GetHue(), $c.GetSaturation(), $c.GetBrightness())
}

function Extract-LogoLayer([System.Drawing.Bitmap]$src, [string]$kind, [string]$path) {
  $out = New-Object System.Drawing.Bitmap $src.Width, $src.Height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  for ($y=0; $y -lt $src.Height; $y++) {
    for ($x=0; $x -lt $src.Width; $x++) {
      $p = $src.GetPixel($x,$y)
      if ($p.A -eq 0) { $out.SetPixel($x,$y,[System.Drawing.Color]::Transparent); continue }
      $hsv = Get-Hsv $p
      $h=$hsv[0]; $s=$hsv[1]; $v=$hsv[2]
      $keep = $false
      switch ($kind) {
        'C' { $keep = (($h -le 35 -or $h -ge 345) -and $s -ge 0.24 -and $p.R -gt ($p.G * 1.18)) }
        'F' { $keep = ($h -ge 75 -and $h -le 175 -and $s -ge 0.18 -and $p.G -ge ($p.R * 0.62)) }
        'glint' { $keep = ($v -ge 0.64 -and $s -le 0.56 -and $h -ge 25 -and $h -le 65) }
        'shadow' { $keep = ($y -ge 860 -and $v -le 0.25 -and $p.A -gt 0) }
      }
      if ($keep) { $out.SetPixel($x,$y,$p) } else { $out.SetPixel($x,$y,[System.Drawing.Color]::Transparent) }
    }
  }
  Save-Png $out $path
  $out.Dispose()
}

$sheet = [System.Drawing.Bitmap]::FromFile($source)
$pieces = @(
  @{ Code='A1-tu-mes'; Light=(New-Object System.Drawing.Rectangle 345,435,265,190); Dark=(New-Object System.Drawing.Rectangle 704,435,265,190) },
  @{ Code='A2-semaforo'; Light=(New-Object System.Drawing.Rectangle 395,638,150,207); Dark=(New-Object System.Drawing.Rectangle 758,638,150,207) },
  @{ Code='A3-diagnostico'; Light=(New-Object System.Drawing.Rectangle 355,1266,220,195); Dark=(New-Object System.Drawing.Rectangle 714,1266,220,195) },
  @{ Code='A4-fosforo-opcional'; Light=(New-Object System.Drawing.Rectangle 320,245,300,175); Dark=(New-Object System.Drawing.Rectangle 675,245,300,175) }
)

foreach ($piece in $pieces) {
  $dir = Join-Path $root $piece.Code
  $lightPath = Join-Path $dir 'approved-cell-light.png'
  $darkPath = Join-Path $dir 'approved-cell-dark.png'
  Crop-Exact $sheet $piece.Light $lightPath
  Crop-Exact $sheet $piece.Dark $darkPath
  $light = [System.Drawing.Bitmap]::FromFile($lightPath)
  $dark = [System.Drawing.Bitmap]::FromFile($darkPath)
  Make-Square $light 1024 (Join-Path $dir 'approved-light-1024.png')
  Make-Square $dark 1024 (Join-Path $dir 'approved-dark-1024.png')
  foreach ($size in @(168,112,56,48)) {
    Make-Square $light $size (Join-Path $dir ("approved-light-{0}.png" -f $size))
    Make-Square $dark $size (Join-Path $dir ("approved-dark-{0}.png" -f $size))
  }
  $light.Dispose(); $dark.Dispose()
}
$sheet.Dispose()

$bDir = Join-Path $root 'B-logo-C-contraste'
New-Item -ItemType Directory -Path $bDir -Force | Out-Null
Copy-Item -LiteralPath $logoSource -Destination (Join-Path $bDir 'logo-C-exacto-1024.png') -Force
$logo = [System.Drawing.Bitmap]::FromFile($logoSource)
foreach ($size in @(512,256,96,48)) {
  Resize-HighQuality $logo $size $size (Join-Path $bDir ("logo-C-exacto-{0}.png" -f $size))
}

# Application previews: the exact logo is unchanged; only its approved safety surface differs.
foreach ($theme in @('light','dark')) {
  $preview = New-Object System.Drawing.Bitmap 1024,1024,([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($preview)
  if ($theme -eq 'light') { $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#F4EBDD')) }
  else { $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#0D2A22')) }
  $badge = New-Object System.Drawing.Rectangle 112,112,800,800
  $badgeColor = [System.Drawing.ColorTranslator]::FromHtml('#F4EBDD')
  $brush = New-Object System.Drawing.SolidBrush $badgeColor
  $g.FillEllipse($brush,$badge)
  $brush.Dispose()
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($logo, 180,180,664,664)
  $g.Dispose()
  Save-Png $preview (Join-Path $bDir ("aplicacion-{0}-1024.png" -f $theme))
  Resize-HighQuality $preview 48 48 (Join-Path $bDir ("aplicacion-{0}-48.png" -f $theme))
  $preview.Dispose()
}

if ($env:CF_SKIP_LAYERS -eq '1') {
  $logo.Dispose()
  Write-Host "A-B assets built at $root"
  return
}

$cDir = Join-Path $root 'C-capas-animacion'
New-Item -ItemType Directory -Path $cDir -Force | Out-Null
Copy-Item -LiteralPath $logoSource -Destination (Join-Path $cDir '00-logo-C-exacto-1024.png') -Force
Extract-LogoLayer $logo 'C' (Join-Path $cDir '01-C-sola-1024.png')
Extract-LogoLayer $logo 'F' (Join-Path $cDir '02-F-sola-1024.png')
Extract-LogoLayer $logo 'shadow' (Join-Path $cDir '03-sombra-1024.png')
Extract-LogoLayer $logo 'glint' (Join-Path $cDir '04-brillo-1024.png')

foreach ($theme in @('light','dark')) {
  $bg = New-Object System.Drawing.Bitmap 1024,1024,([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g=[System.Drawing.Graphics]::FromImage($bg)
  if ($theme -eq 'light') { $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#F4EBDD')) }
  else { $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#0D2A22')) }
  $g.Dispose()
  Save-Png $bg (Join-Path $cDir ("fondo-{0}-1024.png" -f $theme))
  $bg.Dispose()
}
$logo.Dispose()

Write-Host "A-C assets built at $root"
