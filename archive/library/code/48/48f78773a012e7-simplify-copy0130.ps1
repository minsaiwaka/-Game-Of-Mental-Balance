Add-Type -AssemblyName Microsoft.VisualBasic
$reviewFolder = Join-Path $PSScriptRoot '../outputs/精神配平师-中文文案审稿-0.13.0'
$reviewFiles = Get-ChildItem -LiteralPath $reviewFolder -Filter '*.md' -File
$utf8Review = New-Object System.Text.UTF8Encoding($false)
foreach ($reviewFile in $reviewFiles) {
    $reviewText = [System.IO.File]::ReadAllText($reviewFile.FullName)
    $simplifiedReview = [Microsoft.VisualBasic.Strings]::StrConv($reviewText, [Microsoft.VisualBasic.VbStrConv]::SimplifiedChinese, 2052)
    [System.IO.File]::WriteAllText($reviewFile.FullName, $simplifiedReview, $utf8Review)
}
Write-Output ('Converted Markdown files: ' + $reviewFiles.Count)
