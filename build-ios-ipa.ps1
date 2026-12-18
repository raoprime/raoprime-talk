<#
.SYNOPSIS
One-click cloud builder for Raoprime Talk iOS (.ipa) using GitHub Actions macOS runner.
#>
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "=== Raoprime Talk iOS .ipa Cloud Builder ===" -ForegroundColor Cyan

# 1. Ensure GitHub CLI is authenticated
$authCheck = gh auth status 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "`nGitHub login required (1-time setup so free macOS runner can compile .ipa):" -ForegroundColor Yellow
    gh auth login --hostname github.com --git-protocol https --web
    if ($LASTEXITCODE -ne 0) {
        throw "GitHub authentication cancelled or failed."
    }
}

# 2. Ensure Git remote 'origin' exists
$originUrl = git remote get-url origin 2>$null
if (-not $originUrl) {
    Write-Host "`nCreating GitHub repository 'raoprime-talk' and pushing latest iOS + Liquid Glass code..." -ForegroundColor Cyan
    gh repo create raoprime-talk --private --source=. --remote=origin --push
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to create or push GitHub repository."
    }
} else {
    Write-Host "`nPushing latest commits to $originUrl..." -ForegroundColor Cyan
    git add -A
    $changes = git status --porcelain
    if ($changes) {
        git commit -m "Update Raoprime Talk iOS & Apple Liquid Glass"
    }
    git push -u origin main
}

# 3. Trigger macOS Xcode IPA workflow & wait for completion
Write-Host "`nTriggering GitHub Actions 'Build iOS IPA' workflow on macos-15..." -ForegroundColor Cyan
gh workflow run build-ios-ipa.yml --ref main
Start-Sleep -Seconds 5

$runId = gh run list --workflow=build-ios-ipa.yml --branch=main --limit=1 --json databaseId --jq ".[0].databaseId"
if (-not $runId) {
    throw "Could not find triggered workflow run."
}

Write-Host "Watching workflow run #$runId (this usually takes 4-6 minutes)..." -ForegroundColor Yellow
gh run watch $runId --exit-status

# 4. Download built .ipa artifact locally
$outDir = Join-Path $PSScriptRoot "dist\ios"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
gh run download $runId --name RaoprimeTalk-unsigned-ipa --dir $outDir

$ipaFile = Join-Path $outDir "RaoprimeTalk-unsigned.ipa"
if (Test-Path $ipaFile) {
    Write-Host "`nSUCCESS! Your iOS .ipa is ready at:" -ForegroundColor Green
    Write-Host "  $ipaFile" -ForegroundColor White
    Write-Host "`nInstall onto iPhone using Sideloadly (https://sideloadly.io/) or AltStore." -ForegroundColor Cyan
} else {
    Write-Host "`nDownload completed. Files in ${outDir}:" -ForegroundColor Green
    Get-ChildItem $outDir
}
