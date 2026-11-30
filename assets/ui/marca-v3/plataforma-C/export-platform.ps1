$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$sourceDir = 'C:\Users\marco\Downloads\base_nutricional_v2\disenos-come-feliz\marca-v3'
$outputDir = Join-Path $sourceDir 'plataforma-C'
$sourcePath = Join-Path $sourceDir 'C-cf-tenedor.png'
$source48Path = Join-Path $sourceDir 'C-cf-tenedor-48.png'

function New-Composite {
    param([string]$Path, [string]$Hex, [int]$MasterSize)
    $source = [System.Drawing.Bitmap]::FromFile($sourcePath)
    $bitmap = New-Object System.Drawing.Bitmap 1024, 1024, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml($Hex))
    $offset = [int]((1024 - $MasterSize) / 2)
    $graphics.DrawImage($source, $offset, $offset, $MasterSize, $MasterSize)
    $graphics.Dispose()
    $source.Dispose()
    $bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
}

function New-TransparentScaled {
    param([string]$Path, [int]$MasterSize)
    $source = [System.Drawing.Bitmap]::FromFile($sourcePath)
    $bitmap = New-Object System.Drawing.Bitmap 1024, 1024, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.Clear([System.Drawing.Color]::Transparent)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $offset = [int]((1024 - $MasterSize) / 2)
    $graphics.DrawImage($source, $offset, $offset, $MasterSize, $MasterSize)
    $graphics.Dispose()
    $source.Dispose()
    $bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
}

function New-WhiteFromAlpha {
    param([string]$InputPath, [string]$OutputPath, [int]$Width, [int]$Height)
    $source = [System.Drawing.Bitmap]::FromFile($InputPath)
    $bitmap = New-Object System.Drawing.Bitmap $Width, $Height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.Clear([System.Drawing.Color]::Transparent)
    $matrix = New-Object System.Drawing.Imaging.ColorMatrix
    $matrix.Matrix00 = 0; $matrix.Matrix11 = 0; $matrix.Matrix22 = 0
    $matrix.Matrix33 = 1; $matrix.Matrix44 = 1
    $matrix.Matrix40 = 1; $matrix.Matrix41 = 1; $matrix.Matrix42 = 1
    $attributes = New-Object System.Drawing.Imaging.ImageAttributes
    $attributes.SetColorMatrix($matrix)
    $destination = New-Object System.Drawing.Rectangle 0, 0, $Width, $Height
    $graphics.DrawImage($source, $destination, 0, 0, $source.Width, $source.Height, [System.Drawing.GraphicsUnit]::Pixel, $attributes)
    $graphics.Dispose()
    $attributes.Dispose()
    $source.Dispose()
    $bitmap.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
}

New-Composite (Join-Path $outputDir 'ios-icon-1024.png') '#10201B' 930
New-TransparentScaled (Join-Path $outputDir 'android-foreground-1024.png') 783
New-TransparentScaled (Join-Path $outputDir 'splash-symbol-transparent-1024.png') 850
New-Composite (Join-Path $outputDir 'splash-symbol-light-1024.png') '#F7F5F1' 850
New-Composite (Join-Path $outputDir 'splash-symbol-dark-1024.png') '#10201B' 850

$background = New-Object System.Drawing.Bitmap 1024, 1024, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$backgroundGraphics = [System.Drawing.Graphics]::FromImage($background)
$backgroundGraphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#10201B'))
$backgroundGraphics.Dispose()
$background.Save((Join-Path $outputDir 'android-background-1024.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$background.Dispose()

$monoTemp = Join-Path $outputDir 'android-monochrome-1024.new.png'
New-WhiteFromAlpha (Join-Path $outputDir 'android-foreground-1024.png') $monoTemp 1024 1024
$monoClean = [System.Drawing.Bitmap]::FromFile($monoTemp)
for ($y = 820; $y -lt 1024; $y++) {
    for ($x = 0; $x -lt 1024; $x++) {
        $monoClean.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
    }
}
$monoCleanTemp = Join-Path $outputDir 'android-monochrome-1024.clean.png'
$monoClean.Save($monoCleanTemp, [System.Drawing.Imaging.ImageFormat]::Png)
$monoClean.Dispose()
Move-Item -LiteralPath $monoCleanTemp -Destination $monoTemp -Force
Move-Item -LiteralPath $monoTemp -Destination (Join-Path $outputDir 'android-monochrome-1024.png') -Force

$notificationTemp = Join-Path $outputDir 'notification-source-96.png'
$source = [System.Drawing.Bitmap]::FromFile($sourcePath)
$notificationSource = New-Object System.Drawing.Bitmap 96, 96, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$notificationGraphics = [System.Drawing.Graphics]::FromImage($notificationSource)
$notificationGraphics.Clear([System.Drawing.Color]::Transparent)
$notificationGraphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$notificationGraphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$notificationGraphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$notificationGraphics.DrawImage($source, 10, 10, 76, 76)
$notificationGraphics.Dispose()
$source.Dispose()
$notificationSource.Save($notificationTemp, [System.Drawing.Imaging.ImageFormat]::Png)
$notificationSource.Dispose()
New-WhiteFromAlpha $notificationTemp (Join-Path $outputDir 'notification-white-96.png') 96 96
$notificationClean = [System.Drawing.Bitmap]::FromFile((Join-Path $outputDir 'notification-white-96.png'))
for ($y = 79; $y -lt 96; $y++) {
    for ($x = 0; $x -lt 96; $x++) {
        $notificationClean.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
    }
}
$notificationCleanTemp = Join-Path $outputDir 'notification-white-96.clean.png'
$notificationClean.Save($notificationCleanTemp, [System.Drawing.Imaging.ImageFormat]::Png)
$notificationClean.Dispose()
Move-Item -LiteralPath $notificationCleanTemp -Destination (Join-Path $outputDir 'notification-white-96.png') -Force
Remove-Item -LiteralPath $notificationTemp

Copy-Item -LiteralPath $source48Path -Destination (Join-Path $outputDir 'favicon-48.png') -Force
