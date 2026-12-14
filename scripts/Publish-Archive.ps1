# Verify and sync the local main branch with the designated project repository.
Set-StrictMode -Version Latest
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=New-Object System.Text.UTF8Encoding($false)
try {
    $root=Split-Path -Parent $PSScriptRoot
    Set-Location -LiteralPath $root
    if (!(Test-Path -LiteralPath '.git' -PathType Container)) { throw '请在完整的 Git 仓库中运行。' }
    $git=(Get-Command git.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
    foreach ($k in 'GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_COMMON_DIR') {
        if ([Environment]::GetEnvironmentVariable($k)) {throw "请在没有设置 $k 的窗口中运行。"}
    }
    function Invoke-ProjectGit {
        & $git -c core.quotepath=false -c push.followTags=false -c http.postBuffer=268435456 @args
        if ($LASTEXITCODE -ne 0) {throw 'Git 操作失败，请核对上方提示。'}
    }
    $url='https://github.com/minsaiwaka/-Game-Of-Mental-Balance.git'
    if ((Invoke-ProjectGit ls-remote --get-url -- $url) -cne $url) {throw 'Git 配置改写了仓库地址。'}
    if ((Invoke-ProjectGit branch --show-current) -cne 'main') {throw '请先切换到 main。'}
    $changed=@(Invoke-ProjectGit status --porcelain --untracked-files=normal)
    if ($changed.Count) {
        $changed | Select-Object -First 16 | ForEach-Object {Write-Host $_}
        throw '请先检查并提交需要上传的修改。'
    }
    $local=Invoke-ProjectGit rev-parse --verify 'refs/heads/main'
    & node.exe scripts/archive.cjs verify
    if ($LASTEXITCODE -ne 0) {throw '未通过素材校验。'}
    function Get-RemoteHead {
        $ref=@(Invoke-ProjectGit ls-remote --heads -- $url refs/heads/main)
        if ($ref.Count -ne 1) {throw '无法读取 GitHub main。'}
        return ($ref[0] -split '\s+')[0]
    }
    $remote=Get-RemoteHead
    if ($remote -ceq $local) {Write-Host "GitHub 备份已同步。$local" -ForegroundColor Green;exit 0}
    Invoke-ProjectGit fetch --no-tags --no-write-fetch-head $url refs/heads/main
    & $git merge-base --is-ancestor $remote $local
    if ($LASTEXITCODE -ne 0) {throw '远端已有其他更新，请先合并后再同步。'}
    Write-Host "目标仓库  $url"
    Write-Host "本地提交  $local"
    Invoke-ProjectGit log --oneline "$remote..$local" -10
    if ((Read-Host '输入 PUSH 将上述提交推送到公开仓库，直接回车取消') -cne 'PUSH') {Write-Host '已取消。';exit 0}
    Invoke-ProjectGit push --no-follow-tags -- $url "$local`:refs/heads/main"
    if ((Get-RemoteHead) -cne $local) {throw '远端提交与预期不符，请核对。'}
    Write-Host "GitHub 备份已同步。$local" -ForegroundColor Green
    exit 0
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
