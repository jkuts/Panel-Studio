# Shot 4c: the real import, typed out on camera. The prompt is shortened so no user folder shows.
$Host.UI.RawUI.WindowTitle = "Panel Studio"
Set-Location (Join-Path $PSScriptRoot "..\..\app")
Clear-Host
Start-Sleep -Milliseconds 1200
Write-Host "PS panel-studio\app> " -NoNewline
foreach ($c in "npm run import:margin-notes".ToCharArray()) { Write-Host $c -NoNewline; Start-Sleep -Milliseconds 70 }
Start-Sleep -Milliseconds 500
Write-Host ""
npm run import:margin-notes
Start-Sleep -Seconds 5
