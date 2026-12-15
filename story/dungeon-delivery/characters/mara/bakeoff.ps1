<#
  Style bake-off for Mara's turnaround: same pose template, same character, three model setups.
  A = Prefect Pony (current)   B = Manhwa Style Illustrious   C = Manhwa Style Illustrious + manhwa-style LoRA
#>
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')
$runner = Join-Path $root 'comfy\scripts\Invoke-ComfyWorkflow.ps1'
$out = Join-Path $PSScriptRoot 'bakeoff'
New-Item -ItemType Directory -Force $out | Out-Null
$tmp = Join-Path $env:TEMP 'mara_turnaround_lora_api.json'

# turnaround workflow + a LoRA slot (node 20) between the checkpoint and everything else
$w = Get-Content -Raw (Join-Path $root 'comfy\workflows\character_turnaround_api.json') | ConvertFrom-Json
$w | Add-Member -NotePropertyName '20' -NotePropertyValue ([pscustomobject]@{ class_type = 'LoraLoader'; inputs = [pscustomobject]@{ model = @('4', 0); clip = @('4', 1); lora_name = 'manhwa-style.safetensors'; strength_model = 0.0; strength_clip = 0.0 } }) -Force
$w.'21'.inputs.clip = @('20', 1)
$w.'3'.inputs.model = @('20', 0)
$w | ConvertTo-Json -Depth 20 | Out-File -Encoding utf8 $tmp

$mara = 'solo, 1girl, petite, slim, black hair, short hair, bob cut, blunt bangs, dark brown eyes, pointed chin, mustard yellow rain cape, hood down, dark shirt, narrow dark brown trousers, brown ankle boots, canvas messenger bag, crossbody strap'
$sheet = 'reference sheet, character sheet, three views, from front, from side, from behind, full body, standing, white background, simple background'
$negCommon = 'lowres, bad anatomy, bad hands, extra fingers, blurry, jpeg artifacts, text, speech bubble, watermark, signature, logo, scenery, detailed background, extra figures, head only, portrait, close-up, chibi, long hair, amber eyes, yellow eyes, nsfw, nude'

$setups = @(
  @{ id = 'A_pony';         ckpt = 'prefect_pony_v6.fp16.safetensors'; lora = 0.0
     pos = "score_9, score_8_up, score_7_up, source_anime, $sheet, $mara, clean lineart, flat colors"
     neg = "score_6, score_5, score_4, source_pony, source_furry, source_cartoon, 3d, realistic, $negCommon" }
  @{ id = 'B_manhwa';       ckpt = 'ManhwaStyleSDXLillusrious_NSFW+_v2.safetensors'; lora = 0.0
     pos = "masterpiece, best quality, webtoon, $sheet, $mara, clean lineart, flat colors"
     neg = "worst quality, low quality, 3d, realistic, $negCommon" }
  @{ id = 'C_manhwa_lora';  ckpt = 'ManhwaStyleSDXLillusrious_NSFW+_v2.safetensors'; lora = 0.8
     pos = "masterpiece, best quality, manhwa_style, webtoon, $sheet, $mara, clean lineart, flat colors"
     neg = "worst quality, low quality, 3d, realistic, $negCommon" }
)
$seeds = 5101, 5102

foreach ($s in $setups) {
  $first = $true
  foreach ($seed in $seeds) {
    $set = @{ '4.ckpt_name' = $s.ckpt; '20.strength_model' = $s.lora; '20.strength_clip' = $s.lora
              '6.text' = $s.pos; '7.text' = $s.neg; '3.seed' = $seed
              '9.filename_prefix' = "dungeon/characters/mara_bakeoff_$($s.id)_$seed" }
    $r = & $runner -Workflow $tmp -OutDir $out -TimeoutSec 900 -FreeFirst:$first -Set $set
    "{0} seed {1}: {2}" -f $s.id, $seed, $r[0]
    $first = $false
  }
}
