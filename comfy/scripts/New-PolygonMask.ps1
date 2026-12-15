# Makes a correction mask from a polygon: white = area to edit, black = keep.
# Writes a hard mask (for the image editor) and a feathered one (for compositing the result back,
# so the edit blends into the untouched original with no seam).
#   .\New-PolygonMask.ps1 -Width 1024 -Height 1536 -Points '235,205 535,315 ...' -Out masks\m06_issue_001 [-Feather 14]
param(
    [Parameter(Mandatory)] [int] $Width,
    [Parameter(Mandatory)] [int] $Height,
    [Parameter(Mandatory)] [string] $Points,
    [Parameter(Mandatory)] [string] $Out,
    [int] $Feather = 14,
    # Areas to keep untouched inside the polygon (e.g. fingers over a cover): polygons separated by '|', grown by 4 px.
    [string] $Exclude = ''
)
Add-Type -AssemblyName System.Drawing
$excl = @(foreach ($poly in ($Exclude -split '\|' | Where-Object { $_.Trim() })) {
    , @(foreach ($p in ($poly.Trim() -split '\s+')) { $xy = $p -split ','; New-Object System.Drawing.PointF ([float]$xy[0]), ([float]$xy[1]) })
})
Add-Type -AssemblyName System.Drawing
$pts = foreach ($p in ($Points -split '\s+' | Where-Object { $_ })) { $xy = $p -split ','; New-Object System.Drawing.PointF ([float]$xy[0]), ([float]$xy[1]) }
$base = [IO.Path]::GetFullPath($Out); New-Item -ItemType Directory -Force (Split-Path $base) | Out-Null

function New-Mask([float] $grow) {
    $b = New-Object System.Drawing.Bitmap $Width, $Height
    $g = [System.Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'; $g.Clear([System.Drawing.Color]::Black)
    $g.FillPolygon([System.Drawing.Brushes]::White, [System.Drawing.PointF[]]$pts)
    if ($grow -gt 0) { $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::White), ($grow * 2); $pen.LineJoin = 'Round'; $g.DrawPolygon($pen, [System.Drawing.PointF[]]$pts) }
    $kpen = New-Object System.Drawing.Pen ([System.Drawing.Color]::Black), 8; $kpen.LineJoin = 'Round'
    foreach ($e in $excl) { $g.FillPolygon([System.Drawing.Brushes]::Black, [System.Drawing.PointF[]]$e); $g.DrawPolygon($kpen, [System.Drawing.PointF[]]$e) }
    $g.Dispose(); return $b
}
# Hard mask, grown a little so the editor has room at the edges.
$hard = New-Mask 6; $hard.Save("$base`_hard.png", [System.Drawing.Imaging.ImageFormat]::Png)
# Feathered mask: the polygon shrunk by half the feather, then blurred by down/up-scaling.
$soft = New-Mask 0
$f = [Math]::Max(2, $Feather)
$small = New-Object System.Drawing.Bitmap $soft, ([int]($Width / $f * 2)), ([int]($Height / $f * 2))
$blur = New-Object System.Drawing.Bitmap $Width, $Height
$g = [System.Drawing.Graphics]::FromImage($blur); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($small, 0, 0, $Width, $Height); $g.Dispose()
$blur.Save("$base`_soft.png", [System.Drawing.Imaging.ImageFormat]::Png)
$hard.Dispose(); $soft.Dispose(); $small.Dispose(); $blur.Dispose()
"$base`_hard.png"; "$base`_soft.png"
