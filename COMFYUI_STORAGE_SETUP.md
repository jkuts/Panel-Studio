# ComfyUI storage setup (Samsung T7)

Set up 2026-11-30. ComfyUI's models, input images and generated output live on the Samsung T7. The app, Python and custom nodes stay on the internal C: drive.

## At a glance

| What | Where |
|---|---|
| ComfyUI app (Comfy Desktop, instance "ComfyUI (1)") | `C:\Users\jubzi\AppData\Local\Comfy-Desktop\ComfyUI-Installs\ComfyUI (1)` |
| Python environment, custom nodes, ControlNet-aux annotator models | inside the install folder above (C:) |
| **Models** | `T:\ComfyUI_Storage\models` |
| **Input images** | `T:\ComfyUI_Storage\input` |
| **Generated output** | `T:\ComfyUI_Storage\output` |
| Temp / previews | ComfyUI default on C: (fast, works without the T7) |
| Config backups, copy logs, checksum report | `T:\ComfyUI_Storage\_backup` |

- **Samsung T7:** drive letter **T:** (fixed), exFAT, readable on Windows and macOS.
- **Internal drive:** 13.4 GB free before → **113.5 GB free** after cleanup.

## Directory structure

```
T:\ComfyUI_Storage\
├── models\
│   ├── checkpoints\        prefect_pony_v6.fp16, Illustrious-XL-v0.1, sd15\juggernaut_reborn
│   ├── clip_vision\        model.safetensors (ViT-H, used by IPAdapter)
│   ├── controlnet\         xinsir Union ProMax (SDXL), v11p sd15 canny
│   ├── ipadapter\          ip-adapter-plus_sdxl_vit-h   ← the IPAdapter node reads THIS folder
│   ├── ipadapters\         (empty; Comfy Desktop's own folder name, keep it)
│   ├── loras\              CakeStylePony
│   ├── t2i_adapter\  vae\  vae_approx\  unet\  diffusion_models\  text_encoders\  clip\
│   ├── embeddings\  upscale_models\  latent_upscale_models\  hypernetworks\  gligen\
│   ├── style_models\  photomaker\  model_patches\  audio_encoders\  configs\  diffusers\
│   └── classifiers\  detection\  background_removal\  frame_interpolation\
│       geometry_estimation\  optical_flow\
├── input\
├── output\
├── temp\                   (unused; temp stays on C:)
└── _backup\                config_*\ (settings backups), robocopy_*.log, verify_*.csv
```

## How it's configured

Comfy Desktop owns the model-path configuration. **Don't edit the generated YAML files.** Desktop rebuilds them from its settings every time it starts.

`C:\Users\jubzi\AppData\Roaming\Comfy Desktop\settings.json`:
```json
"modelsDirs": [ "T:\\ComfyUI_Storage\\models" ],
"inputDir":  "T:\\ComfyUI_Storage\\input",
"outputDir": "T:\\ComfyUI_Storage\\output",
```

From these, Desktop generates `…\Comfy Desktop\instance-model-paths\inst-1792407981609.yaml` with `base_path: 'T:\ComfyUI_Storage\models'` and `is_default: true`. Because of that:
- ComfyUI loads every model type from the T7.
- **New model downloads land on the T7 automatically**, whether from Desktop's model downloader or from ComfyUI Manager.

Nothing else changed. The launch arguments are still `--enable-manager`.

## Daily use

1. **Plug in the T7 first.** It should appear as **T:**.
2. Open **Comfy Desktop** and start **ComfyUI (1)**.
3. To add a model, save or move the file into the matching `T:\ComfyUI_Storage\models\<type>\` folder **from Windows**, then restart ComfyUI or press **R** in the ComfyUI window to refresh the model lists.
4. When you're done, close ComfyUI, then use **Safely Remove Hardware** before unplugging. exFAT has no journal, so cutting power mid-write can corrupt files.

### Using the T7 on the Mac
- It mounts as `/Volumes/T7`. Your Mac files and ComfyUI_Storage sit side by side.
- macOS writes hidden `._filename` files on exFAT. If you copy anything into `ComfyUI_Storage` from the Mac, clean them up afterwards, or ComfyUI will list broken `._model.safetensors` entries:
  ```bash
  dot_clean -m /Volumes/T7/ComfyUI_Storage
  ```
- Always eject before unplugging.

## Performance note: use a USB 3 connection

**Resolved 2026-12-01:** with a different USB-C cable the T7 reads at **~385 MB/s** (USB 3.0, 5 Gbps), and Pony loads in ~17 s. The cause was the cable: two ports and two adapters all gave 38 MB/s until the cable was swapped. If speeds drop back to ~38 MB/s, check the cable first: many USB-C charging cables only carry USB 2.0 data.

At setup, the T7 read at **~37 MB/s** (USB 2.0 speed). The adapter was blamed first, but the cable turned out to be the cause.
- Effect: the first time a big model loads, it takes minutes (Pony 6.5 GB ≈ 3 min). After that, renders are as fast as before (~30 s).
- **Fix:** use the USB-C-to-A cable that came with the T7, a USB-C port directly, or a USB-C-to-A adapter rated **5 or 10 Gbps** (USB 3.1/3.2). Expected speed is 400–1,000 MB/s.
- To check the speed, run this in PowerShell and look for several hundred MB/s:
  ```powershell
  $f='T:\ComfyUI_Storage\models\checkpoints\sd15\juggernaut_reborn.safetensors'; $s=[IO.File]::OpenRead($f); $b=New-Object byte[] 16MB; $t=[Diagnostics.Stopwatch]::StartNew(); $r=0; while($r -lt 1GB -and ($n=$s.Read($b,0,$b.Length))){ $r+=$n }; $s.Close(); '{0:N0} MB/s' -f ($r/1MB/$t.Elapsed.TotalSeconds)
  ```
  (Read a file that hasn't been loaded recently, or Windows' cache inflates the number.)

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Model lists empty, "model not found" in workflows | The T7 isn't connected, or got a different letter. Plug it in, check it's **T:** in File Explorer, restart ComfyUI. |
| Renders suddenly save to `C:\…\ComfyUI-Shared\output`, or saved embeds/drafts "not found" | **Comfy Desktop fell back to its default folders** because it started (or re-checked) while the T7 was unplugged. It rewrites `settings.json`: input/output → `ComfyUI-Shared`, and puts an empty `ComfyUI-Shared\models` first in `modelsDirs`. Fix: close Desktop, set `modelsDirs` back to `["T:\\ComfyUI_Storage\\models"]` and `inputDir`/`outputDir` back to `T:\ComfyUI_Storage\…`, start Desktop. **Prevent it: plug the T7 in before opening Comfy Desktop, and close Desktop before unplugging.** (Seen 2026-12-01.) |
| ComfyUI won't start without the T7 | Expected: the output folder lives on T:. Connect the T7. Nothing is damaged. |
| T7 shows up as another letter | Disk Management → right-click the T7 → *Change Drive Letter and Paths* → **T:**. Or in an admin PowerShell: `Get-Partition \| Where-Object { (Get-Disk -Number $_.DiskNumber).FriendlyName -eq 'Samsung PSSD T7' } \| Set-Partition -NewDriveLetter T` |
| A new model doesn't appear | Restart ComfyUI. ComfyUI caches folder contents, and on exFAT a file *moved* into a folder doesn't always trigger a refresh. |
| IPAdapter model missing | It must be in `models\ipadapter\` (singular). `ipadapters\` isn't read by the IPAdapter node. |
| Weird `._something.safetensors` entries | Mac metadata files. Run `dot_clean -m /Volumes/T7/ComfyUI_Storage` on the Mac, or delete the `._*` files on Windows. |
| Very slow first render | USB 2.0 link. See the performance note above. |

## Rollback (go back to C:)

1. Close Comfy Desktop.
2. Copy the models back to C: (about 23 GB; needs that much free space):
   ```powershell
   robocopy "T:\ComfyUI_Storage\models" "$env:LOCALAPPDATA\Comfy-Desktop\ComfyUI-Shared\models" /E /COPY:DT /DCOPY:T /XC /XN /XO
   robocopy "T:\ComfyUI_Storage\input"  "$env:LOCALAPPDATA\Comfy-Desktop\ComfyUI-Shared\input"  /E /COPY:DT /DCOPY:T /XC /XN /XO
   robocopy "T:\ComfyUI_Storage\output" "$env:LOCALAPPDATA\Comfy-Desktop\ComfyUI-Shared\output" /E /COPY:DT /DCOPY:T /XC /XN /XO
   ```
3. Restore the original settings. Either copy `settings.json` from `T:\ComfyUI_Storage\_backup\config_20261130_214750\` (or `…\Comfy Desktop\settings.json.pre-phase4`) over `…\Comfy Desktop\settings.json`, or edit `modelsDirs`, `inputDir` and `outputDir` back to the `ComfyUI-Shared\…` paths.
4. Start Comfy Desktop. It regenerates the model-path YAML from the restored settings.

## Change log (2026-11-30)

| Phase | Change |
|---|---|
| 2 | T7 drive letter D: → **T:** (letter only; no data touched). Created `T:\ComfyUI_Storage\`. |
| 3 | Backed up Desktop config (`settings.json`, `installations.json`, model-path YAMLs) to T7 and to `…\Comfy Desktop\_storage_migration_backup_20261130_214750`. Robocopy of models (9 files), CakeStylePony LoRA, input (13), output (87): 22.7 GB, 0 failures. SHA-256 verified: 111/111 identical. |
| 4 | `settings.json` pointed at T: for models, input, output. |
| 5 | Verified on T7 only: all model types listed, workflow loads, test renders (with and without IPAdapter) saved to T:, survives restart and re-plug. Fixed IPAdapter folder (`ipadapters` → `ipadapter`). |
| 6 | Deleted from C: (each file checksum-matched to its T7 twin first): model copies in Downloads (8), install-folder model duplicates (6), old `ComfyUI-Shared\models` (8). Plus approved cleanup: crash dumps, old installers, Unity log, Temp, ProtoPie archives, Comfy installer cache, Recycle Bin, hibernation off (`powercfg /h on` restores it). |

**Kept on purpose:**
- the old `ComfyUI-Shared\input` and `output` folders on C: (0.1 GB, an extra copy of your images)
- the page file
- Python, custom nodes and Chrome's on-device AI model
- the ProtoPie project folder on the Desktop

**Later the same day:** Unreal Engine 5.7 and Unity were uninstalled, and their leftover files removed (engine folder, Epic launcher cache, Unity package cache, Hub leftovers, the `Section_1` Unreal project): another 32.5 GB. **C: free: 146 GB.**
