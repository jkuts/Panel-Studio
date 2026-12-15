<#
.SYNOPSIS
  Convert an API-format ComfyUI workflow (*_api.json) into a UI-format workflow
  that opens in Comfy Desktop, with a simple left-to-right layout.
  Node definitions (widget order, slot types) come from the running server.
.EXAMPLE
  .\ConvertTo-ComfyUiWorkflow.ps1 -ApiWorkflow ..\workflows\character_expression_api.json
  # writes ..\workflows\character_expression.json
#>
param(
  [Parameter(Mandatory)] [string] $ApiWorkflow,
  [string] $OutFile,
  [hashtable] $Titles = @{},       # nodeId = "Custom title"
  [string] $Server = "http://127.0.0.1:8188"
)
$ErrorActionPreference = "Stop"
if (-not $OutFile) { $OutFile = $ApiWorkflow -replace '_api\.json$', '.json' }
$api = Get-Content -Raw $ApiWorkflow | ConvertFrom-Json
$ids = @($api.PSObject.Properties.Name)
$widgetTypes = @('INT', 'FLOAT', 'STRING', 'BOOLEAN', 'COMBO')

function Test-IsLink($v) { ($v -is [array]) -and $v.Count -eq 2 -and ($v[0] -is [string]) -and ($v[1] -is [int] -or $v[1] -is [long]) }
function Get-InputDefs($info) {
  $defs = @()
  foreach ($section in 'required', 'optional') {
    $sec = $info.input.$section
    if (-not $sec) { continue }
    foreach ($p in $sec.PSObject.Properties) {
      $spec = $p.Value; $type = $spec[0]; $cfg = if ($spec.Count -gt 1) { $spec[1] } else { $null }
      $isWidget = ($type -is [array]) -or ($widgetTypes -contains $type)
      if ($cfg -and $cfg.forceInput) { $isWidget = $false }
      $defs += [pscustomobject]@{ Name = $p.Name; Type = $(if ($type -is [array]) { 'COMBO' } else { $type }); Widget = $isWidget; Cfg = $cfg }
    }
  }
  $defs
}

# node definitions
$info = @{}
foreach ($cls in ($ids | ForEach-Object { $api.$_.class_type } | Sort-Object -Unique)) {
  $info[$cls] = (Invoke-RestMethod "$Server/object_info/$cls").$cls
}

# layout: depth = longest path from a source node
$depth = @{}
function Get-Depth($id) {
  if ($depth.ContainsKey($id)) { return $depth[$id] }
  $d = 0
  foreach ($p in $api.$id.inputs.PSObject.Properties) {
    if (Test-IsLink $p.Value) { $d = [Math]::Max($d, (Get-Depth $p.Value[0]) + 1) }
  }
  $depth[$id] = $d; $d
}
$ids | ForEach-Object { [void](Get-Depth $_) }
$colY = @{}

# input sockets per node: link-type inputs, then widgets that are wired from another node
function Get-SocketDefs($id) {
  $defs = Get-InputDefs $info[$api.$id.class_type]
  $sockets = @($defs | Where-Object { -not $_.Widget })
  $sockets += @($defs | Where-Object { $_.Widget -and (Test-IsLink $api.$id.inputs.($_.Name)) })
  $sockets
}

# links
$links = @(); $linkId = 0
$outLinks = @{}   # "id:slot" -> list of link ids
$inLink = @{}     # "id:inputName" -> link id
foreach ($id in $ids) {
  $socketDefs = @(Get-SocketDefs $id)
  foreach ($p in $api.$id.inputs.PSObject.Properties) {
    if (-not (Test-IsLink $p.Value)) { continue }
    $slot = [array]::IndexOf(@($socketDefs.Name), $p.Name)
    if ($slot -lt 0) { continue }
    $linkId++
    $src = $p.Value[0]; $srcSlot = [int]$p.Value[1]
    $type = @($info[$api.$src.class_type].output)[$srcSlot]
    if ($type -like 'COMFY_*') { $type = '*' }
    $links += , @($linkId, [int]$src, $srcSlot, [int]$id, $slot, $type)
    $k = "${src}:$srcSlot"; if (-not $outLinks[$k]) { $outLinks[$k] = @() }; $outLinks[$k] += $linkId
    $inLink["${id}:$($p.Name)"] = $linkId
  }
}

# nodes
$nodes = @(); $order = 0
foreach ($id in ($ids | Sort-Object { $depth[$_] }, { [int]$_ })) {
  $n = $api.$id; $nd = $info[$n.class_type]; $defs = Get-InputDefs $nd
  $widgets = @(); $hasUpload = $false
  foreach ($d in ($defs | Where-Object { $_.Widget })) {
    $v = $n.inputs.($d.Name)
    if ($null -eq $v) { continue }
    if (Test-IsLink $v) {
      # wired widget: keep a placeholder so widget order stays aligned
      $v = if ($d.Cfg -and $null -ne $d.Cfg.default) { $d.Cfg.default } elseif ($d.Type -eq 'BOOLEAN') { $false } else { 0 }
    }
    $widgets += , $v
    if ($d.Cfg -and $d.Cfg.control_after_generate) { $widgets += "fixed" }
    if ($d.Cfg -and $d.Cfg.image_upload) { $hasUpload = $true }
  }
  if ($hasUpload) { $widgets += "image" }
  $inputs = @()
  foreach ($d in (Get-SocketDefs $id)) {
    $lid = $inLink["${id}:$($d.Name)"]
    $t = if ($d.Type -like 'COMFY_*') { '*' } else { $d.Type }
    $inp = [ordered]@{ name = $d.Name; type = $t; link = $(if ($lid) { $lid } else { $null }) }
    if ($d.Widget) { $inp.widget = @{ name = $d.Name } }
    $inputs += $inp
  }
  $outputs = @()
  for ($i = 0; $i -lt @($nd.output).Count; $i++) {
    $ot = @($nd.output)[$i]; if ($ot -like 'COMFY_*') { $ot = '*' }
    $outputs += [ordered]@{ name = @($nd.output_name)[$i]; type = $ot; links = @($outLinks["${id}:$i"] | Where-Object { $_ }); slot_index = $i }
  }
  $col = $depth[$id]; if (-not $colY.ContainsKey($col)) { $colY[$col] = 40 }
  $isImage = $n.class_type -in 'LoadImage', 'SaveImage', 'PreviewImage'
  $isText = $n.class_type -like 'CLIPTextEncode*'
  $h = if ($isImage) { 380 } elseif ($isText) { 180 } else { 60 + 26 * ([Math]::Max($inputs.Count, $outputs.Count) + $widgets.Count) }
  $w = if ($isText) { 420 } else { 320 }
  $node = [ordered]@{
    id = [int]$id; type = $n.class_type; pos = @((40 + $col * 460), $colY[$col]); size = @($w, $h)
    flags = @{}; order = $order++; mode = 0; inputs = $inputs; outputs = $outputs
    properties = @{ "Node name for S&R" = $n.class_type }; widgets_values = $widgets
  }
  if ($Titles.ContainsKey($id)) { $node.title = $Titles[$id] }
  $nodes += $node
  $colY[$col] += $h + 60
}

$ui = [ordered]@{
  last_node_id = ($ids | ForEach-Object { [int]$_ } | Measure-Object -Maximum).Maximum
  last_link_id = $linkId; nodes = $nodes; links = $links; groups = @(); config = @{}; extra = @{}; version = 0.4
}
$ui | ConvertTo-Json -Depth 20 | Out-File -Encoding utf8 $OutFile
"wrote $OutFile ($($nodes.Count) nodes, $linkId links)"
