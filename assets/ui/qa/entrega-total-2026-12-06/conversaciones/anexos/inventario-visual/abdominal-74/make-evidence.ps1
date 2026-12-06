Add-Type -AssemblyName System.Drawing

$candidate = '[ruta local omitida]\cf-media-lote-inicial-1203\revision\74-abdominal-en-maquina.png'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$frames = Get-ChildItem -LiteralPath $root -Directory |
  Where-Object { $_.Name -like '189b37a6-*' } |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1
if (-not $frames) { throw 'No frame extraction found for the verified video.' }

$source = [System.Drawing.Image]::FromFile($candidate)
try {
  if ($source.Width -ne 2048 -or $source.Height -ne 1360) { throw "Unexpected candidate size: $($source.Width)x$($source.Height)" }
  $halves = @()
  foreach ($entry in @(@('inicio', 0), @('final', 1024))) {
    $name = $entry[0]
    $x = [int]$entry[1]
    $half = New-Object System.Drawing.Bitmap 1024, 1360
    $g = [System.Drawing.Graphics]::FromImage($half)
    try { $g.DrawImage($source, (New-Object System.Drawing.Rectangle 0,0,1024,1360), (New-Object System.Drawing.Rectangle $x,0,1024,1360), [System.Drawing.GraphicsUnit]::Pixel) }
    finally { $g.Dispose() }
    $half.Save((Join-Path $root "candidate-$name-full.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    $small = New-Object System.Drawing.Bitmap 320, 425
    $gs = [System.Drawing.Graphics]::FromImage($small)
    try {
      $gs.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $gs.DrawImage($half, 0, 0, 320, 425)
    } finally { $gs.Dispose() }
    $small.Save((Join-Path $root "candidate-$name-320.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    $small.Dispose()
    $halves += $half
  }

  $contact = New-Object System.Drawing.Bitmap 640, 425
  $gc = [System.Drawing.Graphics]::FromImage($contact)
  try { $gc.DrawImage($halves[0], 0, 0, 320, 425); $gc.DrawImage($halves[1], 320, 0, 320, 425) }
  finally { $gc.Dispose() }
  $contact.Save((Join-Path $root 'candidate-contact-320.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $contact.Dispose()

  $overlay = New-Object System.Drawing.Bitmap 1024, 1360
  $go = [System.Drawing.Graphics]::FromImage($overlay)
  try {
    $go.DrawImage($halves[0], 0, 0)
    $matrix = New-Object System.Drawing.Imaging.ColorMatrix
    $matrix.Matrix33 = 0.5
    $attrs = New-Object System.Drawing.Imaging.ImageAttributes
    $attrs.SetColorMatrix($matrix)
    $go.DrawImage($halves[1], (New-Object System.Drawing.Rectangle 0,0,1024,1360), 0,0,1024,1360, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
    $attrs.Dispose()
  } finally { $go.Dispose() }
  $overlay.Save((Join-Path $root 'candidate-overlay-50.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $overlay.Dispose()
  $halves | ForEach-Object { $_.Dispose() }
} finally { $source.Dispose() }

$frameNames = @('frame-0.png','frame-25.png','frame-50.png','frame-75.png','frame-100.png')
$videoContact = New-Object System.Drawing.Bitmap 1600, 180
$gv = [System.Drawing.Graphics]::FromImage($videoContact)
try {
  for ($i = 0; $i -lt $frameNames.Count; $i++) {
    $img = [System.Drawing.Image]::FromFile((Join-Path $frames.FullName $frameNames[$i]))
    try { $gv.DrawImage($img, $i * 320, 0, 320, 180) }
    finally { $img.Dispose() }
  }
} finally { $gv.Dispose() }
$videoContact.Save((Join-Path $root 'video-contact-5x320.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$videoContact.Dispose()

