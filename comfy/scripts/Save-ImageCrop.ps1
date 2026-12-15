# Saves a crop of an image. Box is normalised 0-1 from the top-left (the QC report format):
#   .\Save-ImageCrop.ps1 -In panel.png -Out crop.png -X 0.3 -Y 0.5 -W 0.35 -H 0.25 [-Scale 1]
param(
    [Parameter(Mandatory)] [string] $In,
    [Parameter(Mandatory)] [string] $Out,
    [double] $X = 0, [double] $Y = 0, [double] $W = 1, [double] $H = 1,
    [double] $Scale = 1
)
Add-Type -AssemblyName System.Drawing
$src = New-Object System.Drawing.Bitmap (Resolve-Path $In).Path
try {
    # Decimal literals matter: [Math]::Max(0, 0.4) picks the integer overload in PowerShell and returns 0.
    $rx = [int]([Math]::Max(0.0, $X) * $src.Width); $ry = [int]([Math]::Max(0.0, $Y) * $src.Height)
    $rw = [Math]::Min([int]([Math]::Min(1.0 - $X, $W) * $src.Width), $src.Width - $rx)
    $rh = [Math]::Min([int]([Math]::Min(1.0 - $Y, $H) * $src.Height), $src.Height - $ry)
    # Direct pixel copy of the region (DrawImage with a source rectangle ignored the offset on these PNGs).
    $bmp = $src.Clone((New-Object System.Drawing.Rectangle $rx, $ry, $rw, $rh), [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $ow = $rw; $oh = $rh
    if ($Scale -ne 1) {
        $ow = [int]($rw * $Scale); $oh = [int]($rh * $Scale)
        $scaled = New-Object System.Drawing.Bitmap $bmp, $ow, $oh
        $bmp.Dispose(); $bmp = $scaled
    }
    $full = [IO.Path]::GetFullPath($Out)
    New-Item -ItemType Directory -Force (Split-Path $full) | Out-Null
    $bmp.Save($full, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
    "{0}  ({1}x{2} from {3}x{4})" -f $Out, $ow, $oh, $src.Width, $src.Height
} finally { $src.Dispose() }
