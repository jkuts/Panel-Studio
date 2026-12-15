# Builds dist/index.html: the preview page with every panel embedded as a data: URL,
# because the claude.ai artifact frame only shows images from data:/blob: URLs.
# Fonts still load from fonts/ (publish that folder beside the built page).
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src  = Join-Path $here 'index.html'
$out  = Join-Path $here 'dist'
New-Item -ItemType Directory -Force $out | Out-Null

$entries = foreach ($f in Get-ChildItem (Join-Path $here 'web') -Filter 'm*.jpg' | Sort-Object Name) {
    if ($f.BaseName -notmatch '^m(\d{2})$') { continue }
    $n = [int]$Matches[1]
    $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($f.FullName))
    "$n`:`"data:image/jpeg;base64,$b64`""
}
$inject = "<script>window.PANEL_IMGS={" + ($entries -join ',') + "};</script>`n<script>"

$html = [IO.File]::ReadAllText($src)
$i = $html.IndexOf('<script>')
if ($i -lt 0) { throw 'No <script> tag found in index.html' }
$html = $html.Substring(0, $i) + $inject + $html.Substring($i + '<script>'.Length)
[IO.File]::WriteAllText((Join-Path $out 'index.html'), $html, (New-Object Text.UTF8Encoding $false))

# Copy the fonts so dist/ also works on its own (local preview server).
Copy-Item (Join-Path $here 'fonts') $out -Recurse -Force

$size = (Get-Item (Join-Path $out 'index.html')).Length / 1MB
"Built dist/index.html: {0} panels, {1:N2} MB" -f @($entries).Count, $size
