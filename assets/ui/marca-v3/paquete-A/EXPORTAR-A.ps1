param(
  [string]$Source = 'C:\Users\marco\Downloads\base_nutricional_v2\disenos-come-feliz\marca-v3\A-cf-limpio.png',
  [string]$OutputDirectory = $PSScriptRoot
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$ExpectedSourceHash = 'D359E33A3241E8B28657F318D27A4D58D192F53F3B5FA11EBD67277D09A1F608'
$sourcePath = (Resolve-Path -LiteralPath $Source).Path
$sourceHash = (Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash
if ($sourceHash -ne $ExpectedSourceHash) { throw "Máster A inesperado: $sourceHash" }

$root = [IO.Path]::GetFullPath($OutputDirectory)
$production = Join-Path $root 'production'
$platform = Join-Path $root 'platform'
$layers = Join-Path $root 'animation-layers'
$candidate = Join-Path $root 'candidate-dark-cream'
foreach($d in @($production,$platform,$layers,$candidate)){[IO.Directory]::CreateDirectory($d)|Out-Null}

function New-TransparentBitmap([int]$w,[int]$h){
  $b=[Drawing.Bitmap]::new($w,$h,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $b.SetResolution(96,96)
  return $b
}
function Set-HQ([Drawing.Graphics]$g){
  $g.CompositingMode=[Drawing.Drawing2D.CompositingMode]::SourceCopy
  $g.CompositingQuality=[Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode=[Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::HighQuality
}
function Save-Scaled([string]$inputPath,[string]$output,[int]$size){
  $src=[Drawing.Image]::FromFile($inputPath)
  $bmp=New-TransparentBitmap $size $size
  $g=[Drawing.Graphics]::FromImage($bmp); Set-HQ $g; $g.Clear([Drawing.Color]::Transparent)
  $attr=[Drawing.Imaging.ImageAttributes]::new();$attr.SetWrapMode([Drawing.Drawing2D.WrapMode]::TileFlipXY)
  $g.DrawImage($src,[Drawing.Rectangle]::new(0,0,$size,$size),0,0,$src.Width,$src.Height,[Drawing.GraphicsUnit]::Pixel,$attr)
  $attr.Dispose();$g.Dispose();$src.Dispose();$bmp.Save($output,[Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
}
function Save-ScaledCanvas([string]$inputPath,[string]$output,[int]$masterSize){
  $src=[Drawing.Image]::FromFile($inputPath);$bmp=New-TransparentBitmap 1024 1024
  $g=[Drawing.Graphics]::FromImage($bmp);Set-HQ $g;$g.Clear([Drawing.Color]::Transparent)
  $o=[int]((1024-$masterSize)/2);$g.DrawImage($src,$o,$o,$masterSize,$masterSize)
  $g.Dispose();$src.Dispose();$bmp.Save($output,[Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
}
function Save-Composite([string]$inputPath,[string]$output,[string]$hex,[int]$masterSize){
  $src=[Drawing.Image]::FromFile($inputPath)
  $bmp=[Drawing.Bitmap]::new(1024,1024,[Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g=[Drawing.Graphics]::FromImage($bmp);Set-HQ $g;$g.Clear([Drawing.ColorTranslator]::FromHtml($hex))
  $g.CompositingMode=[Drawing.Drawing2D.CompositingMode]::SourceOver
  $o=[int]((1024-$masterSize)/2);$g.DrawImage($src,$o,$o,$masterSize,$masterSize)
  $g.Dispose();$src.Dispose();$bmp.Save($output,[Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
}
function Save-Solid([string]$output,[string]$hex){
  $bmp=[Drawing.Bitmap]::new(1024,1024,[Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g=[Drawing.Graphics]::FromImage($bmp);$g.Clear([Drawing.ColorTranslator]::FromHtml($hex));$g.Dispose()
  $bmp.Save($output,[Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
}
function Save-WhiteMask([string]$inputPath,[string]$output,[int]$clearFromY){
  $src=[Drawing.Bitmap]::FromFile($inputPath)
  $bmp=New-TransparentBitmap $src.Width $src.Height
  for($y=0;$y -lt $src.Height;$y++){
    for($x=0;$x -lt $src.Width;$x++){
      $p=$src.GetPixel($x,$y)
      if($p.A -gt 0 -and $y -lt $clearFromY){$bmp.SetPixel($x,$y,[Drawing.Color]::FromArgb($p.A,255,255,255))}
    }
  }
  $src.Dispose();$bmp.Save($output,[Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
}

# Producción: el 1024 conserva bytes exactos.
$masterTarget=Join-Path $production 'A-cf-limpio-1024.png'
[IO.File]::Copy($sourcePath,$masterTarget,$true)
if((Get-FileHash -LiteralPath $masterTarget -Algorithm SHA256).Hash -ne $ExpectedSourceHash){throw 'La copia 1024 cambió bytes.'}
foreach($s in @(512,256,180,96,48)){Save-Scaled $sourcePath (Join-Path $production ("A-cf-limpio-{0}.png" -f $s)) $s}

# Plataforma.
Save-Composite $sourcePath (Join-Path $platform 'ios-icon-1024.png') '#10201B' 930
Save-ScaledCanvas $sourcePath (Join-Path $platform 'android-foreground-1024.png') 760
Save-Solid (Join-Path $platform 'android-background-1024.png') '#10201B'
Save-WhiteMask (Join-Path $platform 'android-foreground-1024.png') (Join-Path $platform 'android-monochrome-1024.png') 830
Save-ScaledCanvas $sourcePath (Join-Path $platform 'splash-symbol-transparent-1024.png') 850
Save-Composite $sourcePath (Join-Path $platform 'splash-symbol-light-1024.png') '#F7F5F1' 850
Save-Composite $sourcePath (Join-Path $platform 'splash-symbol-dark-1024.png') '#10201B' 850

$notifTemp=Join-Path $platform '_notification-source.png'
$src=[Drawing.Image]::FromFile($sourcePath);$nb=New-TransparentBitmap 96 96
$ng=[Drawing.Graphics]::FromImage($nb);Set-HQ $ng;$ng.Clear([Drawing.Color]::Transparent);$ng.DrawImage($src,10,10,76,76)
$ng.Dispose();$src.Dispose();$nb.Save($notifTemp,[Drawing.Imaging.ImageFormat]::Png);$nb.Dispose()
Save-WhiteMask $notifTemp (Join-Path $platform 'notification-white-96.png') 79
Remove-Item -LiteralPath $notifTemp
[IO.File]::Copy((Join-Path $production 'A-cf-limpio-48.png'),(Join-Path $platform 'favicon-48.png'),$true)
Save-Scaled $sourcePath (Join-Path $platform 'favicon-192.png') 192

# Variante candidata para oscuro: solo recolorea la masa verde de la F; latón, forma, posición y alfa no cambian.
$src=[Drawing.Bitmap]::FromFile($sourcePath)
$cream=New-TransparentBitmap 1024 1024
for($y=0;$y -lt 1024;$y++){
  for($x=0;$x -lt 1024;$x++){
    $p=$src.GetPixel($x,$y)
    if($p.A -eq 0){continue}
    $r=[int]$p.R;$g=[int]$p.G;$b=[int]$p.B
    $isGreen=($g -gt ($r+5) -and $g -ge ($b-4) -and $r -lt 120 -and $y -ge 300 -and $y -le 780 -and $x -ge 390 -and $x -le 870)
    if($isGreen){
      $lum=[int](0.2126*$r+0.7152*$g+0.0722*$b)
      $v=[Math]::Max(184,[Math]::Min(248,178+[int](0.82*$lum)))
      $cream.SetPixel($x,$y,[Drawing.Color]::FromArgb($p.A,$v,[Math]::Max(0,$v-3),[Math]::Max(0,$v-8)))
    } else {$cream.SetPixel($x,$y,$p)}
  }
}
$src.Dispose()
$cream1024=Join-Path $candidate 'A-cf-F-crema-oscuro-1024.png'
$cream.Save($cream1024,[Drawing.Imaging.ImageFormat]::Png);$cream.Dispose()
Save-Scaled $cream1024 (Join-Path $candidate 'A-cf-F-crema-oscuro-48.png') 48
Save-Composite $cream1024 (Join-Path $candidate 'A-cf-F-crema-preview-dark-1024.png') '#10201B' 900

# Capas de animación, todas 1024×1024 y en la posición final.
Save-Solid (Join-Path $layers '01-background-light-1024.png') '#F7F5F1'
Save-Solid (Join-Path $layers '02-background-dark-1024.png') '#10201B'
$splitter = Join-Path $PSScriptRoot 'SplitLogoLayers.cs'
Add-Type -Path $splitter -ReferencedAssemblies 'System.Drawing.Common','System.Drawing.Primitives','System.Collections','System.Private.Windows.GdiPlus','System.Private.Windows.Core'
[SplitLogoLayers]::Export($sourcePath,$layers)
$src=[Drawing.Bitmap]::FromFile($sourcePath)
$layerLight=New-TransparentBitmap 1024 1024
for($y=0;$y -lt 1024;$y++){
  for($x=0;$x -lt 1024;$x++){
    $p=$src.GetPixel($x,$y);if($p.A -eq 0){continue}
    $lum=[int](0.2126*$p.R+0.7152*$p.G+0.0722*$p.B)
    if($y -lt 885 -and $lum -ge 175 -and $p.A -gt 24){
      $la=[Math]::Min(165,[Math]::Max(20,[int]($p.A*0.55)))
      $layerLight.SetPixel($x,$y,[Drawing.Color]::FromArgb($la,$p.R,$p.G,$p.B))
    }
  }
}
$src.Dispose()
$layerLight.Save((Join-Path $layers '06-light-glint-1024.png'),[Drawing.Imaging.ImageFormat]::Png)
$layerLight.Dispose()
$recompositionMismatches=[SplitLogoLayers]::CountRecompositionMismatches(
  $sourcePath,
  (Join-Path $layers '03-C-only-1024.png'),
  (Join-Path $layers '04-F-only-1024.png'),
  (Join-Path $layers '05-shadow-only-1024.png'))
$iosNonOpaque=[SplitLogoLayers]::CountNonOpaque((Join-Path $platform 'ios-icon-1024.png'))
$qa=@'
# QA tecnico - paquete A

- Master exacto SHA-256: __HASH__.
- Recompuesto C + F + sombra contra master: __MISMATCH__ pixeles distintos.
- iOS 1024: __IOS_ALPHA__ pixeles no opacos (debe ser 0).
- Produccion: 1024, 512, 256, 180, 96 y 48.
- Plataforma: iOS opaco; Android foreground/background/monochrome; splash claro/oscuro/transparente; notificacion 96; favicon 48/192.
- Capas: seis lienzos 1024x1024, posicion final preservada.
- Variante F crema: candidata separada; no integrar sin aprobacion de Marcos.
- Alcance: archivo local. No acredita integracion, app ni telefono.
'@
$qa=$qa.Replace('__HASH__',$ExpectedSourceHash).Replace('__MISMATCH__',[string]$recompositionMismatches).Replace('__IOS_ALPHA__',[string]$iosNonOpaque)
$qa | Set-Content -LiteralPath (Join-Path $root 'QA-TECNICO-A.md') -Encoding utf8

# Lámina para aprobar únicamente la F crema en oscuro.
$sheet=[Drawing.Bitmap]::new(1800,980,[Drawing.Imaging.PixelFormat]::Format24bppRgb)
$sg=[Drawing.Graphics]::FromImage($sheet);$sg.SmoothingMode=[Drawing.Drawing2D.SmoothingMode]::HighQuality;$sg.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$sg.Clear([Drawing.ColorTranslator]::FromHtml('#E9E3D8'))
$font=[Drawing.Font]::new('Segoe UI',34,[Drawing.FontStyle]::Bold);$sub=[Drawing.Font]::new('Segoe UI',20)
$sg.DrawString('COME FELIZ · A EN FONDO OSCURO',$font,[Drawing.Brushes]::Black,55,30)
$sg.DrawString('La variante crema es candidata y no se integra sin aprobación de Marcos.',$sub,[Drawing.Brushes]::DimGray,58,82)
$darkBrush=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#10201B'))
$sg.FillRectangle($darkBrush,55,145,815,770);$sg.FillRectangle($darkBrush,930,145,815,770)
$standard=[Drawing.Image]::FromFile($sourcePath);$candidateImg=[Drawing.Image]::FromFile($cream1024)
$sg.DrawImage($standard,150,205,625,625);$sg.DrawImage($candidateImg,1025,205,625,625)
$white=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#F7F5F1'))
$sg.DrawString('A ORIGINAL · F BOSQUE',$sub,$white,285,165);$sg.DrawString('CANDIDATA · F CREMA',$sub,$white,1170,165)
$smallA=[Drawing.Image]::FromFile((Join-Path $production 'A-cf-limpio-48.png'));$smallC=[Drawing.Image]::FromFile((Join-Path $candidate 'A-cf-F-crema-oscuro-48.png'))
$sg.DrawImageUnscaled($smallA,438,840);$sg.DrawImageUnscaled($smallC,1313,840)
$sg.DrawString('48 px',$sub,$white,485,850);$sg.DrawString('48 px',$sub,$white,1360,850)
$standard.Dispose();$candidateImg.Dispose();$smallA.Dispose();$smallC.Dispose();$font.Dispose();$sub.Dispose();$white.Dispose();$darkBrush.Dispose();$sg.Dispose()
$sheet.Save((Join-Path $candidate 'LAMINA-A-F-CREMA-OSCURO.png'),[Drawing.Imaging.ImageFormat]::Png);$sheet.Dispose()

# Manifiesto y hashes.
$files=Get-ChildItem -LiteralPath $root -Recurse -File | Where-Object {$_.Name -notin @('SHA256SUMS.txt','MANIFIESTO-A.md')}
$lines=$files | Sort-Object FullName | ForEach-Object {
  $rel=[IO.Path]::GetRelativePath($root,$_.FullName).Replace('\','/')
  "{0}  {1}" -f (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash,$rel
}
$lines | Set-Content -LiteralPath (Join-Path $root 'SHA256SUMS.txt') -Encoding utf8

$manifest=@"
# Come Feliz · paquete de producción A

Estado: **A — CF limpio es la identidad elegida por Marcos. C queda reemplazada y no debe integrarse.**

- Máster exacto: `A-cf-limpio.png`, 1024×1024 RGBA.
- SHA-256 del máster: `$ExpectedSourceHash`.
- Forma no regenerada. Todos los derivados proceden del mismo máster.
- `candidate-dark-cream/` contiene una variante **pendiente de aprobación**; no integrar.
- `animation-layers/` conserva lienzo 1024×1024 y posición final para fondo claro, fondo oscuro, C, F, sombra y brillo.
- Las capas C/F/sombra particionan el máster; `06-light-glint` es una capa opcional de iluminación.
- iOS: RGB sin alfa. Android: foreground/background/monochrome. Splash: transparente, claro y oscuro. Notificación: blanca 96. Favicon: 48.
- QA de archivo no equivale a integración, app o teléfono.

## Integración

Claude debe ignorar y retirar cualquier intento de integrar la identidad C. Debe usar únicamente este paquete A después de verificar `SHA256SUMS.txt`. La F crema para oscuro requiere una aprobación separada de Marcos.
"@
$manifest | Set-Content -LiteralPath (Join-Path $root 'MANIFIESTO-A.md') -Encoding utf8
$manifestFixed=@'
# Come Feliz - paquete de produccion A

Estado: **A - CF limpio es la identidad elegida por Marcos. C queda reemplazada y no debe integrarse.**

- Master exacto empaquetado: production/A-cf-limpio-1024.png, 1024x1024 RGBA.
- SHA-256 del master: __HASH__.
- Forma no regenerada. Todos los derivados proceden del mismo master.
- candidate-dark-cream/ contiene una variante **pendiente de aprobacion**; no integrar.
- animation-layers/ conserva lienzo 1024x1024 y posicion final para fondo claro, fondo oscuro, C, F, sombra y brillo.
- Las capas C/F/sombra particionan el master; 06-light-glint es una capa opcional de iluminacion.
- iOS: RGB sin alfa. Android: foreground/background/monochrome. Splash: transparente, claro y oscuro. Notificacion: blanca 96. Favicon: 48 y 192.
- QA de archivo no equivale a integracion, app o telefono.

## Integracion

Claude debe ignorar y retirar cualquier intento de integrar la identidad C. Debe usar unicamente este paquete A despues de verificar SHA256SUMS.txt. La F crema para oscuro requiere una aprobacion separada de Marcos.
'@
$manifestFixed.Replace('__HASH__',$ExpectedSourceHash) | Set-Content -LiteralPath (Join-Path $root 'MANIFIESTO-A.md') -Encoding utf8

Get-ChildItem -LiteralPath $root -Recurse -File | Sort-Object FullName | ForEach-Object {
  $img=$null;$w=$null;$h=$null
  if($_.Extension -eq '.png'){$img=[Drawing.Image]::FromFile($_.FullName);$w=$img.Width;$h=$img.Height;$img.Dispose()}
  [pscustomobject]@{Path=[IO.Path]::GetRelativePath($root,$_.FullName);Width=$w;Height=$h;Bytes=$_.Length;SHA256=(Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash}
} | ConvertTo-Json -Depth 3
