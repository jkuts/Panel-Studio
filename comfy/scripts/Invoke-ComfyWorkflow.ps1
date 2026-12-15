<#
.SYNOPSIS
  Queue an API-format ComfyUI workflow, wait for it, download the output images.
.EXAMPLE
  .\Invoke-ComfyWorkflow.ps1 -Workflow ..\workflows\sketch_to_render_api.json -OutDir ..\out
  .\Invoke-ComfyWorkflow.ps1 -Workflow wf.json -Set @{ "3.seed" = 123; "6.text" = "1girl" }
#>
param(
  [Parameter(Mandatory)] [string] $Workflow,
  [string] $OutDir = (Join-Path $PSScriptRoot "..\out"),
  [hashtable] $Set = @{},          # "nodeId.inputName" = value overrides
  [string] $Server = "http://127.0.0.1:8188",
  [int] $TimeoutSec = 600,
  [switch] $FreeFirst              # ask ComfyUI to drop cached models before queuing (avoids RAM thrash on 16 GB)
)
$ErrorActionPreference = "Stop"
if ($FreeFirst) {
  Invoke-RestMethod -Method Post -Uri "$Server/free" -ContentType "application/json" -Body '{"unload_models": true, "free_memory": true}' | Out-Null
  Start-Sleep -Seconds 3
}
$wf = Get-Content -Raw $Workflow | ConvertFrom-Json
foreach ($k in $Set.Keys) {
  $node, $input = $k -split '\.', 2
  $wf.$node.inputs.$input = $Set[$k]
}
$body = @{ prompt = $wf } | ConvertTo-Json -Depth 30
$q = Invoke-RestMethod -Method Post -Uri "$Server/prompt" -ContentType "application/json" -Body $body
$id = $q.prompt_id
$sw = [Diagnostics.Stopwatch]::StartNew()
while ($true) {
  Start-Sleep -Seconds 2
  $h = Invoke-RestMethod "$Server/history/$id"
  if ($h.$id) { break }
  if ($sw.Elapsed.TotalSeconds -gt $TimeoutSec) { throw "Timed out waiting for $id" }
}
$entry = $h.$id
if ($entry.status.status_str -ne "success") {
  $entry.status.messages | ConvertTo-Json -Depth 10
  throw "Workflow failed"
}
New-Item -ItemType Directory -Force $OutDir | Out-Null
$files = @()
foreach ($nodeOut in $entry.outputs.PSObject.Properties) {
  foreach ($img in $nodeOut.Value.images) {
    if ($img.type -ne "output") { continue }   # skip PreviewImage temp files
    $sub = [uri]::EscapeDataString($img.subfolder)
    $fn = [uri]::EscapeDataString($img.filename)
    $dest = Join-Path $OutDir ($img.filename)
    Invoke-WebRequest -UseBasicParsing "$Server/view?filename=$fn&subfolder=$sub&type=$($img.type)" -OutFile $dest
    $files += (Resolve-Path $dest).Path
  }
}
"done in $([int]$sw.Elapsed.TotalSeconds)s"
$files
