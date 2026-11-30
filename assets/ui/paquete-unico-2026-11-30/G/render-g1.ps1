$ErrorActionPreference = 'Stop'
$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$root = $PSScriptRoot
$url = 'file:///' + ($root -replace '\\','/') + '/G1-tu-dia-final.html'
$stamp = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()

if (-not (Test-Path -LiteralPath $chrome)) {
  throw "Chrome no esta disponible en $chrome"
}

foreach ($size in @(
  @{ Name = '390'; Width = 780; Height = 1688 },
  @{ Name = '320'; Width = 640; Height = 1400 }
)) {
  foreach ($theme in @('light','dark')) {
    $profile = Join-Path $env:TEMP "come-feliz-g1-$theme-$($size.Name)-$stamp"
    $output = Join-Path $root "G1-tu-dia-$theme-$($size.Name)@2x.png"
    $windowSize = "--window-size=$($size.Width),$($size.Height)"
    $arguments = @(
      '--headless=new', '--disable-gpu', '--hide-scrollbars',
      '--force-device-scale-factor=1', $windowSize,
      "--user-data-dir=$profile", "--screenshot=$output",
      "$url`?theme=$theme`&size=$($size.Name)`&scale=2"
    )
    Start-Process -FilePath $chrome -ArgumentList $arguments -WindowStyle Hidden -Wait
    if (-not (Test-Path -LiteralPath $output)) { throw "No se creo $output" }
  }
}
