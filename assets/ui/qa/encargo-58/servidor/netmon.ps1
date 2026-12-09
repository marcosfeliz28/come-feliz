# Logs every non-loopback TCP connection owned by this worktree's wrangler (node) / workerd processes.
# Stops when SRV\netmon.stop exists. Output: SRV\netmon.log
$dir = "C:\Users\marco\cf-noche\e58\SRV"
$log = Join-Path $dir "netmon.log"
"start $(Get-Date -Format o)" | Out-File $log -Encoding utf8
$seen = @{}
while (-not (Test-Path (Join-Path $dir "netmon.stop"))) {
  $procs = Get-CimInstance Win32_Process -Filter "Name='node.exe' OR Name='workerd.exe'" |
    Where-Object { ($_.CommandLine -match 'e58\\srv') -or ($_.ExecutablePath -match 'e58\\srv') }
  $pids = @($procs | ForEach-Object { [int]$_.ProcessId })
  if ($pids.Count -gt 0) {
    Get-NetTCPConnection -ErrorAction SilentlyContinue | Where-Object {
      $pids -contains $_.OwningProcess -and $_.RemoteAddress -notin @('127.0.0.1','::1','0.0.0.0','::') -and $_.RemoteAddress -notmatch '^::ffff:127\.'
    } | ForEach-Object {
      $k = "$($_.OwningProcess) $($_.RemoteAddress):$($_.RemotePort)"
      if (-not $seen.ContainsKey($k)) { $seen[$k] = 1; "$(Get-Date -Format o) EXTERNAL pid=$k state=$($_.State)" | Out-File $log -Append -Encoding utf8 }
    }
    if (-not $seen.ContainsKey('pids')) { $seen['pids'] = 1; "$(Get-Date -Format o) watching pids $($pids -join ',')" | Out-File $log -Append -Encoding utf8 }
  }
  Start-Sleep -Milliseconds 300
}
"stop $(Get-Date -Format o) external_count=$(($seen.Keys | Where-Object { $_ -ne 'pids' }).Count)" | Out-File $log -Append -Encoding utf8
