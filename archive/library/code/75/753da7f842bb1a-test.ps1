param([Parameter(Mandatory=$true)][string]$Godot)
$ErrorActionPreference='Stop'
$projectRoot=Split-Path -Parent $PSScriptRoot
$testData=Join-Path $projectRoot '.test-user'
New-Item -ItemType Directory -Path $testData -Force | Out-Null
$env:APPDATA=$testData
foreach($suite in @('parity','portrait','edge','storage','names','layout','flow','physician','audio','atmosphere')) {
    & $Godot --headless --path $projectRoot --script "res://tests/$suite.gd"
    if($LASTEXITCODE -ne 0){throw "Failed suite: $suite"}
}
