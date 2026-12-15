<#
  Renders Margin Notes ep 1, scene 1 (panels 1-4) through panel_draft / panel_finish.
  Usage:  .\render-scene1.ps1 -Stage draft -Panels p01,p02
          .\render-scene1.ps1 -Stage finish -Panels p01,p02,p03,p04
  Prompts come from the character bibles (story/characters/*/bible.md) + the panel's shot.
#>
param(
  [ValidateSet('draft', 'finish')] [string] $Stage = 'draft',
  [string[]] $Panels = @('p01', 'p02', 'p03', 'p04')
)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..\..')
$runner = Join-Path $root 'comfy\scripts\Invoke-ComfyWorkflow.ps1'
$out = Join-Path $PSScriptRoot 'panels'
New-Item -ItemType Directory -Force $out | Out-Null

$score = 'score_9, score_8_up, score_7_up, source_anime'
$style = 'afternoon sunlight, dappled light, clean lineart, cel shading'
$negBase = 'score_6, score_5, score_4, source_pony, source_furry, source_cartoon, 3d, realistic, lowres, bad anatomy, bad hands, extra fingers, blurry, jpeg artifacts, grainy, sketch, monochrome, text, speech bubble, watermark, signature, logo'
# Mira's locked visual prompt (story/characters/test-mira/bible.md)
$mira = '1girl, solo, black hair, short hair, bob cut, blunt bangs, amber eyes, fair skin, oversized dark green hoodie, black pants, brown shoes'
$miraNeg = 'blue hair, purple hair, brown hair, long hair, blush stickers, bare legs'

$panelsDef = [ordered]@{
  p01 = @{ sketch = 'ep01_p01_sketch.png'; seed = 11001; char = $false
           pos = "$score, scenery, no humans, small city park seen from above, high angle, apartment towers, large leafy tree, old iron street lamp, wooden park bench, wooden crate of books beside the bench, paved path, bushes, $style"
           neg = "$negBase, people, 1girl, 1boy" }
  p02 = @{ sketch = 'ep01_p02_sketch.png'; seed = 11002; char = $true
           pos = "$score, $mira, walking along a park footpath, holding a paper lunch bag, full body, from side, wooden park bench, iron street lamp, trees, park, $style"
           neg = "$negBase, $miraNeg" }
  p03 = @{ sketch = 'ep01_p03_sketch.png'; seed = 11003; char = $true
           pos = "$score, $mira, squatting beside a wooden crate of books next to a park bench, holding a small paperback book, looking at the book, from side, full body, park, tree, $style"
           neg = "$negBase, $miraNeg" }
  p04 = @{ sketch = 'ep01_p04_sketch.png'; seed = 11014; char = $false
           pos = "$score, close-up, hand focus, hands holding an open paperback book, white pages, cream paper, printed text lines, long sleeves, oversized dark green hoodie sleeves covering the wrists, outdoors, grass, $style"
           neg = "$negBase, face, bare arms, short sleeves, green pages, colored pages, $miraNeg" }
}

$i = 0
foreach ($p in $Panels) {
  $d = $panelsDef[$p]
  $free = ($i -eq 0)
  if ($Stage -eq 'draft') {
    $set = @{
      '10.image' = $d.sketch; '50.value' = $true; '15.strength' = 0.65; '15.end_percent' = 0.8
      '6.text' = $d.pos; '7.text' = $d.neg; '3.seed' = $d.seed
      '63.embeds' = 'test-mira_pos.ipadpt'; '64.embeds' = 'test-mira_neg.ipadpt'; '44.image' = 'mask_full.png'
      '43.weight' = $(if ($d.char) { 0.3 } else { 0.0 })
      '9.filename_prefix' = "pilot/ep01/${p}_draft"
    }
    $r = & $runner -Workflow (Join-Path $root 'comfy\workflows\panel_draft_api.json') -OutDir $out -TimeoutSec 900 -FreeFirst:$free -Set $set
  } else {
    $draft = Get-ChildItem $out -Filter "${p}_draft_*.png" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if (-not $draft) { throw "No draft found for $p" }
    Copy-Item $draft.FullName "T:\ComfyUI_Storage\input\$($draft.Name)" -Force
    $set = @{ '70.image' = $draft.Name; '6.text' = $d.pos; '7.text' = $d.neg; '31.seed' = $d.seed; '9.filename_prefix' = "pilot/ep01/${p}_final" }
    $r = & $runner -Workflow (Join-Path $root 'comfy\workflows\panel_finish_api.json') -OutDir $out -TimeoutSec 900 -FreeFirst:$free -Set $set
  }
  $file = $r | Select-Object -Last 1
  # provenance sidecar: what made this image
  [ordered]@{
    panel = $p; stage = $Stage; workflow = $(if ($Stage -eq 'draft') { 'panel_draft' } else { 'panel_finish' })
    sketch = $d.sketch; sketch_source = 'synthetic (make_sketch, see sketches/README.md)'
    character = $(if ($d.char) { 'mira' } else { $null }); ipadapter_weight = $(if ($d.char) { 0.3 } else { 0.0 })
    seed = $d.seed; model = 'prefect_pony_v6.fp16.safetensors'; controlnet = 'xinsir union promax, lineart 0.65 / end 0.8'
    prompt = $d.pos; negative = $d.neg; created = (Get-Date).ToString('s')
  } | ConvertTo-Json | Out-File -Encoding utf8 ([IO.Path]::ChangeExtension($file, '.json'))
  "{0} {1}: {2} -> {3}" -f $p, $Stage, $r[0], (Split-Path $file -Leaf)
  $i++
}
