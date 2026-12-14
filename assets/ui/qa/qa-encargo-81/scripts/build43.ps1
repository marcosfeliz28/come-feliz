Set-Location C:\Users\marco\cf-noche\cand42
$log="C:\Users\marco\cf-noche\cand42-assets"
"== verify (entorno limpio)"; Set-Location C:\Users\marco\cf-noche\cand42; npm ci --no-audit --no-fund 2>&1 | Select-Object -Last 1; $o=npm run verify:qa-config 2>&1; "verify:qa-config exit=$LASTEXITCODE"
$envs=(Get-Content eas.json -Raw | ConvertFrom-Json).build.'qa-compras'.env
$envs.PSObject.Properties | % { Set-Item "env:$($_.Name)" $_.Value; "$($_.Name)=$($_.Value)" }
$env:CI="1"
"== npm ci"; npm ci --no-audit --no-fund 2>&1 | Select-Object -Last 3
$o=npm run verify:qa-config 2>&1; "verify:qa-config exit=$LASTEXITCODE"; $o | Select-Object -Last 3
"== prebuild"; npx expo prebuild --platform android --clean --no-install 2>&1 | Select-Object -Last 2
git checkout -q -- package.json; "git status:"; git status --short | Select-Object -First 10
$env:NODE_ENV="production"
$ej=[Environment]::GetEnvironmentVariable('JAVA_HOME','User'); if($ej){$env:JAVA_HOME=$ej}; $env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"; Set-Content android\local.properties "sdk.dir=$($env:ANDROID_HOME -replace '\\','/')"
"== gradle"; $t=Get-Date; Set-Location android; .\gradlew.bat app:assembleRelease "-PreactNativeArchitectures=arm64-v8a,armeabi-v7a" --no-daemon *> "$log\gradle43.log"; "gradle exit=$LASTEXITCODE"; Get-Content "$log\gradle43.log" -Tail 8
"minutos: " + [math]::Round(((Get-Date)-$t).TotalMinutes,1)
$apk="C:\Users\marco\cf-noche\cand42\android\app\build\outputs\apk\release\app-release.apk"
if(Test-Path $apk){Copy-Item $apk "$log\qa-c43.apk"; "APK copiado"}
