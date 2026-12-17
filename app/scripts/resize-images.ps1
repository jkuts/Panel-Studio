# Resizes images to web JPEGs for the app. Input: a JSON file with [{ src, dest, width }].
# Skips a dest that is newer than its src. Prints one line per image: dest|width|height.
param([Parameter(Mandatory)] [string] $List)
Add-Type -AssemblyName System.Drawing
$enc = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$p = New-Object Drawing.Imaging.EncoderParameters 1
$p.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]84)
foreach ($job in (Get-Content -Raw -Encoding UTF8 $List | ConvertFrom-Json)) {
    if (-not (Test-Path $job.src)) { throw "Missing source: $($job.src)" }
    New-Item -ItemType Directory -Force (Split-Path $job.dest) | Out-Null
    if ((Test-Path $job.dest) -and ((Get-Item $job.dest).LastWriteTime -gt (Get-Item $job.src).LastWriteTime)) {
        $i = [Drawing.Image]::FromFile($job.dest); "$($job.dest)|$($i.Width)|$($i.Height)"; $i.Dispose(); continue
    }
    $s = [Drawing.Bitmap]::new($job.src)
    # Optional crop: { x, y, w, h } in source pixels (cuts one cell out of a sheet).
    $r = if ($job.crop) { New-Object Drawing.Rectangle $job.crop.x, $job.crop.y, $job.crop.w, $job.crop.h } else { New-Object Drawing.Rectangle 0, 0, $s.Width, $s.Height }
    $w = [int]$job.width; $h = [int][Math]::Round($r.Height * $w / $r.Width)
    $b = New-Object Drawing.Bitmap $w, $h
    $g = [Drawing.Graphics]::FromImage($b); $g.InterpolationMode = 'HighQualityBicubic'
    $g.DrawImage($s, (New-Object Drawing.Rectangle 0, 0, $w, $h), $r, [Drawing.GraphicsUnit]::Pixel)
    $b.Save($job.dest, $enc, $p); $g.Dispose(); $b.Dispose(); $s.Dispose()
    "$($job.dest)|$w|$h"
}
