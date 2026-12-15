# Tints the masked (white) area of a mask red over its panel, at half size, to check a mask before spending a render.
#   .\Show-MaskPreview.ps1 -Panel panels\m07.png -Mask masks\m07_issue_001_hard.png -Out masks\m07_issue_001_preview.png
param([Parameter(Mandatory)] [string] $Panel, [Parameter(Mandatory)] [string] $Mask, [Parameter(Mandatory)] [string] $Out)
Add-Type -AssemblyName System.Drawing
$s = New-Object System.Drawing.Bitmap (Resolve-Path $Panel).Path
$m = New-Object System.Drawing.Bitmap (Resolve-Path $Mask).Path
$w = [int]($s.Width / 2); $h = [int]($s.Height / 2)
$o = New-Object System.Drawing.Bitmap $s, $w, $h
$sm = New-Object System.Drawing.Bitmap $m, $w, $h
for ($y = 0; $y -lt $h; $y++) { for ($x = 0; $x -lt $w; $x++) {
    if ($sm.GetPixel($x, $y).R -gt 128) { $c = $o.GetPixel($x, $y); $o.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, [int][Math]::Min(255, $c.R * 0.5 + 128), [int]($c.G * 0.5), [int]($c.B * 0.5))) }
} }
$full = [IO.Path]::GetFullPath($Out); $o.Save($full); $o.Dispose(); $sm.Dispose(); $s.Dispose(); $m.Dispose(); $full
