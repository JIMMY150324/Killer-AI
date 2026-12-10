# StudioRelay Bridge: links the StudioRelay browser extension with the StudioRelay plugin in Roblox Studio.
# It listens on http://localhost:34880 only (nothing outside this PC can reach it).
#
# Security: only a paired extension can control Studio. The 6-digit pair code is shown in this window and in the
# StudioRelay plugin inside Studio; type it into the extension's popup once. Web pages can't use the bridge: they
# always send an Origin header (only extension origins are accepted) and can't add the X-Relay-Token header
# without a CORS preflight, which this bridge never approves.
param([int]$Port = 34880)
$ErrorActionPreference = 'Stop'
$version = '1.0'
$dataDir = Join-Path $env:LOCALAPPDATA 'StudioRelay'
$tokenFile = Join-Path $dataDir 'tokens.json'
[void][IO.Directory]::CreateDirectory($dataDir)

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
try { $listener.Start() } catch {
  Write-Host "Port $Port is already in use. Is StudioRelay Bridge already running in another window?" -ForegroundColor Red
  Read-Host 'Press Enter to close'
  exit 1
}

$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
function New-Hex([int]$n) { $b = New-Object byte[] $n; $rng.GetBytes($b); -join ($b | ForEach-Object { $_.ToString('x2') }) }
function New-Code { $b = New-Object byte[] 4; $rng.GetBytes($b); ([BitConverter]::ToUInt32($b, 0) % 1000000).ToString('000000') }
function JStr([string]$s) { ConvertTo-Json -InputObject $s -Compress }
function JBool([bool]$b) { if ($b) { 'true' } else { 'false' } }

$tokens = New-Object 'System.Collections.Generic.HashSet[string]'
if (Test-Path -LiteralPath $tokenFile) { try { foreach ($t in @(Get-Content -Raw -LiteralPath $tokenFile | ConvertFrom-Json)) { if ($t) { [void]$tokens.Add([string]$t) } } } catch { } }
function Save-Tokens { Set-Content -LiteralPath $tokenFile -Value (ConvertTo-Json -InputObject @($tokens) -Compress) -Encoding ASCII }

$TOOLS = @('tree', 'read', 'write', 'edit', 'create', 'set', 'get', 'delete', 'run', 'find', 'output', 'selection')
$queue = New-Object System.Collections.Generic.List[object]   # commands waiting for Studio: @{ id; json; t }
$sent = @{}                                                    # id -> time it went to Studio
$results = @{}                                                 # id -> @{ json; t }
$studio = @{ seen = [datetime]::MinValue; place = '' }
$script:extSeen = [datetime]::MinValue
$pair = @{ code = (New-Code); tries = 0 }

function Show-Code { Write-Host ("Pair code for the extension: " + $pair.code) -ForegroundColor Yellow }
function Read-Body($req) {
  if (-not $req.HasEntityBody) { return '' }
  $sr = New-Object IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8)
  try { $sr.ReadToEnd() } finally { $sr.Close() }
}
function Send($res, [int]$code, [string]$json) {
  $res.StatusCode = $code
  if ($json) {
    $res.ContentType = 'application/json; charset=utf-8'
    $b = [Text.Encoding]::UTF8.GetBytes($json); $res.ContentLength64 = $b.Length; $res.OutputStream.Write($b, 0, $b.Length)
  }
}
function Studio-Connected { ((Get-Date) - $studio.seen).TotalSeconds -lt 5 }

function Handle($ctx) {
  $req = $ctx.Request; $res = $ctx.Response
  $path = $req.Url.AbsolutePath; $method = $req.HttpMethod; $now = Get-Date
  if ($req.ContentLength64 -gt 20MB) { return Send $res 413 '{"error":"too large"}' }

  # ---------- Roblox Studio plugin ----------
  if ($path.StartsWith('/plugin/')) {
    if ($req.Headers['Origin'] -or $req.Headers['X-Relay-Plugin'] -ne '1' -or $method -ne 'POST') { return Send $res 403 '{"error":"plugin only"}' }
    $text = Read-Body $req
    if ($path -eq '/plugin/poll') {
      $b = if ($text) { $text | ConvertFrom-Json } else { $null }
      if (-not (Studio-Connected)) { Write-Host ("Roblox Studio connected" + $(if ($b.place) { ": " + $b.place } else { '' })) -ForegroundColor Green }
      $studio.seen = $now
      if ($b.place) { $studio.place = [string]$b.place }
      $cmds = @()
      foreach ($c in $queue) { $cmds += $c.json; $sent[$c.id] = $now }
      $queue.Clear()
      $ext = ($now - $script:extSeen).TotalSeconds -lt 10
      return Send $res 200 ('{"commands":[' + ($cmds -join ',') + '],"pairCode":' + (JStr $pair.code) + ',"extension":' + (JBool $ext) + ',"paired":' + (JBool ($tokens.Count -gt 0)) + ',"bridge":"' + $version + '"}')
    }
    if ($path -eq '/plugin/result') {
      $id = $req.QueryString['id']
      if ($id -notmatch '^[0-9a-f]{16}$') { return Send $res 400 '{"error":"bad id"}' }
      $results[$id] = @{ json = $text; t = $now }; $sent.Remove($id)
      return Send $res 204 ''
    }
    return Send $res 404 '{"error":"unknown"}'
  }

  # ---------- Browser extension ----------
  if ($path.StartsWith('/ext/')) {
    $origin = $req.Headers['Origin']
    if ($origin -and $origin -notmatch '^(chrome|moz|edge)-extension://') { return Send $res 403 '{"error":"Only the StudioRelay extension can use this bridge."}' }
    if ($method -ne 'POST') { return Send $res 405 '{"error":"POST only"}' }
    $token = $req.Headers['X-Relay-Token']
    $ok = $token -and $tokens.Contains($token)
    if ($path -eq '/ext/hello') {
      if ($ok) { $script:extSeen = $now }
      return Send $res 200 ('{"bridge":"studiorelay","version":"' + $version + '","studio":' + (JBool (Studio-Connected)) + ',"place":' + (JStr $studio.place) + ',"paired":' + (JBool $ok) + '}')
    }
    if ($path -eq '/ext/pair') {
      $b = (Read-Body $req) | ConvertFrom-Json
      $pair.tries++
      if (([string]$b.code).Trim() -eq $pair.code) {
        $t = New-Hex 32; [void]$tokens.Add($t); Save-Tokens
        Write-Host 'Extension paired.' -ForegroundColor Green
        $pair.code = New-Code; $pair.tries = 0; Show-Code
        $script:extSeen = $now
        return Send $res 200 ('{"token":"' + $t + '"}')
      }
      if ($pair.tries -ge 5) { $pair.code = New-Code; $pair.tries = 0; Write-Host 'Too many wrong pair codes; made a new one.' -ForegroundColor Red; Show-Code; return Send $res 403 '{"error":"Too many wrong codes. A new code is shown in the bridge window and in Studio."}' }
      return Send $res 403 ('{"error":"That code is not right (' + (5 - $pair.tries) + ' tries left)."}')
    }
    if (-not $ok) { return Send $res 401 '{"error":"The extension is not paired yet. Open the StudioRelay popup and type the pair code."}' }
    $script:extSeen = $now

    if ($path -eq '/ext/cmd') {
      $text = Read-Body $req
      $b = $text | ConvertFrom-Json
      if ($TOOLS -notcontains [string]$b.tool) { return Send $res 400 ('{"error":' + (JStr ("Unknown tool '" + [string]$b.tool + "'. Tools: " + ($TOOLS -join ', '))) + '}') }
      if (-not (Studio-Connected)) { return Send $res 409 '{"error":"Roblox Studio is not connected. In Studio, open the StudioRelay plugin and click Connect."}' }
      $id = New-Hex 8
      $queue.Add(@{ id = $id; json = ('{"id":"' + $id + '","cmd":' + $text + '}'); t = $now })
      Write-Host ("> " + [string]$b.tool + $(if ($b.path) { ' ' + [string]$b.path } else { '' })) -ForegroundColor DarkGray
      return Send $res 200 ('{"id":"' + $id + '"}')
    }
    if ($path -eq '/ext/result') {
      $id = [string]$req.QueryString['id']
      if ($results.ContainsKey($id)) { $r = $results[$id]; $results.Remove($id); return Send $res 200 ('{"done":true,"result":' + $r.json + '}') }
      $inQueue = @($queue | Where-Object { $_.id -eq $id })
      if (-not $sent.ContainsKey($id) -and $inQueue.Count -eq 0) { return Send $res 404 '{"error":"unknown id"}' }
      $t0 = if ($sent.ContainsKey($id)) { $sent[$id] } else { $inQueue[0].t }
      if (($now - $t0).TotalSeconds -gt 120) {
        $sent.Remove($id); [void]$queue.RemoveAll([Predicate[object]] { param($c) $c.id -eq $id })
        return Send $res 200 '{"done":true,"result":{"ok":false,"text":"Roblox Studio did not answer within 2 minutes."}}'
      }
      return Send $res 200 '{"done":false}'
    }
    if ($path -eq '/ext/forget') { [void]$tokens.Remove($token); Save-Tokens; return Send $res 204 '' }
    return Send $res 404 '{"error":"unknown"}'
  }
  if ($path -eq '/') { return Send $res 200 '{"bridge":"studiorelay"}' }
  Send $res 404 '{"error":"unknown"}'
}

$Host.UI.RawUI.WindowTitle = 'StudioRelay Bridge'
Write-Host "StudioRelay Bridge $version is running on http://localhost:$Port" -ForegroundColor Cyan
Write-Host 'Keep this window open while you use StudioRelay. Close it to stop.'
Show-Code
try {
  while ($listener.IsListening) {
    $task = $listener.GetContextAsync()
    while (-not $task.AsyncWaitHandle.WaitOne(500)) { }
    $ctx = $task.Result
    try { Handle $ctx } catch { try { Send $ctx.Response 500 ('{"error":' + (JStr $_.Exception.Message) + '}') } catch { } }
    finally { try { $ctx.Response.Close() } catch { } }
    $old = @($results.Keys | Where-Object { ((Get-Date) - $results[$_].t).TotalSeconds -gt 180 }); foreach ($k in $old) { $results.Remove($k) }
  }
} finally { $listener.Stop(); $listener.Close() }
