Add-Type -AssemblyName Microsoft.VisualBasic
$gameRoot = Join-Path $PSScriptRoot 'dist'
$gameFiles = @(Get-ChildItem -LiteralPath $gameRoot -File | Where-Object { $_.Extension -in @('.html','.js','.css','.json') -and $_.Name -ne 'fonts.css' }) + @(Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'data') -File -Filter '*.json')
foreach ($gameFile in $gameFiles) {
    $gameText = [System.IO.File]::ReadAllText($gameFile.FullName)
    $gameConverted = [regex]::Replace($gameText, '[\u3400-\u9FFF]+', [System.Text.RegularExpressions.MatchEvaluator]{ param($gameMatch) [Microsoft.VisualBasic.Strings]::StrConv($gameMatch.Value, [Microsoft.VisualBasic.VbStrConv]::TraditionalChinese, 2052) })
    $gameConverted = $gameConverted.Replace('柜','櫃').Replace('抑郁','抑鬱').Replace('解郁','解鬱').Replace('游戲','遊戲').Replace('并','並').Replace('里','裡').Replace('屬于','屬於').Replace('用于','用於').Replace('制劑','製劑').Replace('癥狀','症狀')
    [System.IO.File]::WriteAllText($gameFile.FullName, $gameConverted, [System.Text.UTF8Encoding]::new($false))
}
Write-Output 'Converted Chinese UI and data to Traditional Chinese; other scripts preserved.'
