# Local first publication, invoked from the companion .cmd.
param([Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{40}$')][string] $Expected)
Set-StrictMode -Version Latest
$ErrorActionPreference='Stop'
$env:GIT_TERMINAL_PROMPT='1'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
try {
    $root=Split-Path -Parent $PSScriptRoot
    Set-Location -LiteralPath $root
    if (-not (Test-Path -LiteralPath '.git' -PathType Container)) { throw '请保留 Mental-Balance 文件夹内的 .git 目录。' }
    $git=(Get-Command git.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
    foreach ($k in 'GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_COMMON_DIR') {
        if ([Environment]::GetEnvironmentVariable($k)) {throw "请在没有设置 $k 的窗口中运行。"}
    }
    function Invoke-ArchiveGit {
        & $git -c core.quotepath=false -c push.followTags=false @args
        if ($LASTEXITCODE -ne 0) { throw 'Git 操作失败。请查看上方提示并核对地址、仓库权限和网络。' }
    }
    $branch='refs/heads/main'
    $tag='refs/tags/v0.24.0'
    $sha=Invoke-ArchiveGit rev-parse --verify $branch
    $tagSha=Invoke-ArchiveGit rev-parse --verify $tag
    if ($sha -ne $Expected -or $tagSha -ne $Expected -or (Invoke-ArchiveGit rev-parse HEAD) -ne $Expected) {throw '提交或标签已变动。脚本只发布已核对的 0.24.0 归档。'}
    $changes=@(Invoke-ArchiveGit status --porcelain --untracked-files=normal)
    if ($changes.Count -gt 0) { throw '本地有未提交的改动。脚本不会自动收录这些改动。请先检查 git status。' }
    Write-Host ''
    Write-Host '  夜班藥窗  →  精神配平師     /     旧版源码归档' -ForegroundColor Cyan
    Write-Host "  main  +  v0.24.0      $sha"
    Write-Host '  含 0.1.0 至 0.24.0 的说明与当前源码，不含 EXE、个人存档和新版 MV 工程。'
    Write-Host ''
    Write-Host '请先在 Git 托管平台创建空仓库，建议使用私有仓库。粘贴克隆地址，不要填写密码或令牌。'
    Write-Host '例如 https://github.com/OWNER/REPO.git 或 git@gitee.com:OWNER/REPO.git'
    $target=(Read-Host '仓库地址（直接回车取消）').Trim()
    if (!$target) {Write-Host '已取消。';exit 0}
    $valid=$target -cmatch '^(?:https://[a-zA-Z0-9.-]+(?::[0-9]{1,5})?/|ssh://git@[a-zA-Z0-9.-]+(?::[0-9]{1,5})?/|git@[a-zA-Z0-9.-]+:)[a-zA-Z0-9_.-]+(?:/[a-zA-Z0-9_.-]+)+/?$'
    if (!$valid -and $target -match '^[A-Za-z]:\\[^<>|?*"]+\.git$' -and (Test-Path -LiteralPath $target -PathType Container)) {
        $valid=(Invoke-ArchiveGit -C $target rev-parse --is-bare-repository) -eq 'true'
    }
    if (!$valid -or $target -match '(^|/)\.\.?(/|$)') {throw '请使用不含凭据的 HTTPS、SSH 克隆地址或本机裸仓库路径。'}
    $resolved=Invoke-ArchiveGit ls-remote --get-url -- $target
    if ($resolved -cne $target) { throw '本机 Git 配置会改写该地址。已停止，请先核实。' }
    function Test-RemoteArchive {
        $remote=@(Invoke-ArchiveGit ls-remote --refs -- $target)
        if (!$remote.Count) {return $false}
        if (($remote -contains "$Expected`t$branch") -and ($remote -contains "$Expected`t$tag")) {return $true}
        throw '远端已有其它内容。未推送，请使用空仓库。'
    }
    if (Test-RemoteArchive) {Write-Host '已核实，远端已有相同的 main 与 v0.24.0。无需重复上传。' -ForegroundColor Green;exit 0}
    Write-Host "目标仓库    $target" -ForegroundColor Yellow
    Write-Host "将上传已核对的归档提交，分支 main 和标签 v0.24.0。"
    if ((Read-Host '确认上传请输入 PUSH，其他输入均取消') -cne 'PUSH') {Write-Host '已取消。';exit 0}
    Invoke-ArchiveGit push --atomic -- $target "$Expected`:$branch" "$Expected`:$tag"
    if (!(Test-RemoteArchive)) {throw '推送后未能核实远端提交。请检查远端。'}
    Write-Host '上传完成，已核对远端分支和版本标签。' -ForegroundColor Green
    exit 0
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
