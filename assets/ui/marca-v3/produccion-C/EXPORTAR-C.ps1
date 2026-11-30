param(
    [string]$Source = (Join-Path $PSScriptRoot '..\C-cf-tenedor.png'),
    [string]$OutputDirectory = $PSScriptRoot
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$sourcePath = (Resolve-Path -LiteralPath $Source).Path
$outputPath = [System.IO.Path]::GetFullPath($OutputDirectory)
[System.IO.Directory]::CreateDirectory($outputPath) | Out-Null

$sourceHash = (Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash
$expectedHash = '92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021'
if ($sourceHash -ne $expectedHash) {
    throw "El master no coincide con los bytes aprobados: $sourceHash"
}

$masterTarget = Join-Path $outputPath 'C-cf-tenedor-1024.png'
[System.IO.File]::Copy($sourcePath, $masterTarget, $true)
if ((Get-FileHash -LiteralPath $masterTarget -Algorithm SHA256).Hash -ne $sourceHash) {
    throw 'La copia de 1024 no conserva los bytes del master.'
}

$sourceImage = [System.Drawing.Bitmap]::FromFile($sourcePath)
try {
    foreach ($size in @(512, 256, 180, 96, 48)) {
        $destination = Join-Path $outputPath ("C-cf-tenedor-{0}.png" -f $size)
        $bitmap = [System.Drawing.Bitmap]::new(
            $size,
            $size,
            [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
        )
        $bitmap.SetResolution(96, 96)

        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        try {
            $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
            $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
            $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
            $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
            $attributes = [System.Drawing.Imaging.ImageAttributes]::new()
            try {
                $attributes.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
                $destinationRectangle = [System.Drawing.Rectangle]::new(0, 0, $size, $size)
                $graphics.DrawImage(
                    $sourceImage,
                    $destinationRectangle,
                    0,
                    0,
                    $sourceImage.Width,
                    $sourceImage.Height,
                    [System.Drawing.GraphicsUnit]::Pixel,
                    $attributes
                )
            }
            finally {
                $attributes.Dispose()
            }
        }
        finally {
            $graphics.Dispose()
        }

        try {
            $bitmap.Save($destination, [System.Drawing.Imaging.ImageFormat]::Png)
        }
        finally {
            $bitmap.Dispose()
        }
    }
}
finally {
    $sourceImage.Dispose()
}

