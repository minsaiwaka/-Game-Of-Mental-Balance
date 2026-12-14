param([Parameter(Mandatory=$true)][string]$Godot)
$ErrorActionPreference='Stop'
$projectRoot=Split-Path -Parent $PSScriptRoot
$buildTemp=Join-Path $projectRoot '.build-temp'
New-Item -ItemType Directory -Path $buildTemp -Force | Out-Null
$env:TEMP=$buildTemp
$env:TMP=$buildTemp
& $Godot --headless --path $projectRoot --editor --import --quit
if($LASTEXITCODE -ne 0){throw 'Asset import failed'}
& $Godot --headless --path $projectRoot --export-release 'Windows Desktop'
if($LASTEXITCODE -ne 0){throw 'Export failed'}
