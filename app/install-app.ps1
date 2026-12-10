# Killer app: adds a "Killer" shortcut on the desktop and in the Start menu that opens Killer in its own window
# (no tabs, no address bar) using the Chrome you already have. It changes nothing in Chrome and installs no program.
#   Install Killer App.bat          make or update the shortcuts
#   Install Killer App.bat remove   take them away again
param([string]$Mode = '')
$ErrorActionPreference = 'Stop'

function Say($t, $c = 'Gray') { Write-Host $t -ForegroundColor $c }
$desk = [Environment]::GetFolderPath('Desktop')
$menu = [Environment]::GetFolderPath('Programs')
$links = @((Join-Path $desk 'Killer.lnk'), (Join-Path $menu 'Killer.lnk'))

if ($Mode -eq 'remove') {
  foreach ($l in $links) { if (Test-Path $l) { Remove-Item $l -Force; Say "Removed $l" } }
  Say 'Killer app shortcuts removed. Killer in Chrome is not changed.' Green
  return
}

# 1. Chrome
$chrome = $null
foreach ($k in 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe', 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe') {
  try { $v = (Get-ItemProperty -Path $k -ErrorAction Stop).'(default)'; if ($v -and (Test-Path $v)) { $chrome = $v; break } } catch {}
}
if (-not $chrome) {
  foreach ($base in $env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:LOCALAPPDATA) {
    if (-not $base) { continue }
    $hit = Get-ChildItem -Path (Join-Path $base 'G*gle\Chrome\Application\chrome.exe') -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($hit) { $chrome = $hit.FullName; break }
  }
}
if (-not $chrome) { Say 'Chrome was not found on this computer.' Red; exit 1 }

# 2. Which Chrome profile has the StudioRelay extension, and its id (Chrome gives a loaded folder its own id)
$want = (Resolve-Path (Join-Path $PSScriptRoot '..\extension')).Path.TrimEnd('\')
$found = @()
$data = Get-ChildItem -Path (Join-Path $env:LOCALAPPDATA 'G*gle\Chrome\User Data') -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
if ($data) {
  foreach ($prof in Get-ChildItem -Path $data.FullName -Directory) {
    foreach ($fn in 'Secure Preferences', 'Preferences') {
      $f = Join-Path $prof.FullName $fn
      if (-not (Test-Path $f)) { continue }
      $t = [IO.File]::ReadAllText($f)
      foreach ($m in [regex]::Matches($t, '"path":"((?:[^"\\]|\\.)+)"')) {
        $p = $m.Groups[1].Value.Replace('\\', '\')
        if (-not (Test-Path (Join-Path $p 'killer.html'))) { continue }
        $ids = [regex]::Matches($t.Substring(0, $m.Index), '"([a-p]{32})":\{')
        if ($ids.Count -eq 0) { continue }
        $found += [pscustomobject]@{ Id = $ids[$ids.Count - 1].Groups[1].Value; Profile = $prof.Name; Path = $p.TrimEnd('\'); Exact = ($p.TrimEnd('\') -ieq $want); HasApp = (Test-Path (Join-Path $p 'killer-app.js')) }
      }
    }
  }
}
$pick = $found | Sort-Object @{ e = { $_.Exact }; Descending = $true }, @{ e = { $_.HasApp }; Descending = $true } | Select-Object -First 1
if (-not $pick) {
  Say 'The StudioRelay extension is not loaded in Chrome yet.' Yellow
  Say "First: open chrome://extensions, turn on Developer mode, press Load unpacked and choose:`n  $want`nThen run this again."
  exit 1
}
if (-not $pick.Exact) { Say "Note: Chrome has StudioRelay loaded from $($pick.Path) - the shortcut opens that copy." Yellow }

$url = "chrome-extension://$($pick.Id)/killer.html?app=1"
$argLine = "--profile-directory=`"$($pick.Profile)`" --app=`"$url`""
if ($Mode -eq 'check') { Say "Chrome:  $chrome`nProfile: $($pick.Profile)`nId:      $($pick.Id)`nFolder:  $($pick.Path)`nOpens:   $url" Cyan; return }

# 3. The shortcuts
$ico = Join-Path $PSScriptRoot 'killer.ico'
$ws = New-Object -ComObject WScript.Shell
foreach ($l in $links) {
  $s = $ws.CreateShortcut($l)
  $s.TargetPath = $chrome
  $s.Arguments = $argLine
  $s.WorkingDirectory = Split-Path $chrome
  if (Test-Path $ico) { $s.IconLocation = "$ico,0" }
  $s.Description = 'Killer - free AI in its own window'
  $s.Save()
  Say "Made $l"
}
Say "`nDone! Open Killer from the desktop or the Start menu. Right-click it on the taskbar > Pin to taskbar to keep it there." Green
Say 'Chats and settings are the same as Killer in Chrome. To take the shortcuts away: Install Killer App.bat remove'
