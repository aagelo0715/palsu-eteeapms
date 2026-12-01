# ==============================================================================
# PowerShell Packaging Script for Google Cloud VM Deployment
# Creates a clean deployable zip archive excluding node_modules, .next, and git
# ==============================================================================

$SourceDir = Split-Path -Parent $PSScriptRoot
$OutputFile = Join-Path $SourceDir "psu-eteeapms-gcp-deploy.zip"
$TempStage = Join-Path $env:TEMP "psu-eteeapms-stage"

Write-Host "Creating clean deployment package for Google Cloud VM..." -ForegroundColor Cyan

# Clean previous temp and output
if (Test-Path $OutputFile) { Remove-Item $OutputFile -Force }
if (Test-Path $TempStage) { Remove-Item $TempStage -Recurse -Force }

New-Item -ItemType Directory -Path $TempStage | Out-Null

$ExcludeDirs = @("node_modules", ".next", ".git", "scratch", ".system_generated")

Get-ChildItem -Path $SourceDir -Recurse | ForEach-Object {
    $itemPath = $_.FullName
    $skip = $false
    foreach ($exclude in $ExcludeDirs) {
        if ($itemPath -like "*\$exclude*" -or $itemPath -like "*\$exclude") {
            $skip = $true
            break
        }
    }
    if ($_.Name -like "*.zip" -or $_.Name -like "*.tar.gz" -or $_.Name -eq ".env" -or $_.Name -eq ".env.local") {
        $skip = $true
    }

    if (-not $skip) {
        $rel = $itemPath.Substring($SourceDir.Length).TrimStart("\")
        $dest = Join-Path $TempStage $rel
        if ($_.PSIsContainer) {
            if (-not (Test-Path $dest)) {
                New-Item -ItemType Directory -Path $dest -Force | Out-Null
            }
        } else {
            $destDir = Split-Path $dest -Parent
            if (-not (Test-Path $destDir)) {
                New-Item -ItemType Directory -Path $destDir -Force | Out-Null
            }
            Copy-Item -Path $itemPath -Destination $dest -Force
        }
    }
}

Write-Host "Compressing staged files into deployment package..." -ForegroundColor Yellow
Compress-Archive -Path "$TempStage\*" -DestinationPath $OutputFile -CompressionLevel Optimal

# Cleanup temp
Remove-Item $TempStage -Recurse -Force

$fileSize = [math]::Round((Get-Item $OutputFile).Length / 1MB, 2)
Write-Host "============================================================" -ForegroundColor Green
Write-Host "DEPLOYMENT PACKAGE GENERATED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "Archive Location: $OutputFile ($fileSize MB)" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
