# Data Sync AI - Fix Frontend Routing
# This script safely updates App.tsx and removes backup files

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Data Sync AI - Frontend Routing Fix" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

$frontendDir = "C:\Users\MOM\Downloads\DATA_SYNC_AI\FRONTEND\src"

# Step 1: Backup current App.tsx
Write-Host "[1/4] Backing up current App.tsx..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
Copy-Item "$frontendDir\App.tsx" "$frontendDir\App_OLD_$timestamp.tsx"
Write-Host "  Backup created: App_OLD_$timestamp.tsx" -ForegroundColor Green

# Step 2: Replace App.tsx with the new version
Write-Host "[2/4] Updating App.tsx with proper routing..." -ForegroundColor Yellow
Copy-Item "$frontendDir\App_NEW.tsx" "$frontendDir\App.tsx" -Force
Write-Host "  App.tsx updated successfully!" -ForegroundColor Green

# Step 3: Remove backup files
Write-Host "[3/4] Removing backup files..." -ForegroundColor Yellow
$backupFiles = @(
    "$frontendDir\pages\RuleConfigurationWorkflow.tsx.BACKUP",
    "$frontendDir\pages\Validate.tsx.backup"
)

foreach ($file in $backupFiles) {
    if (Test-Path $file) {
        Remove-Item $file -Force
        Write-Host "  Deleted: $(Split-Path $file -Leaf)" -ForegroundColor Green
    } else {
        Write-Host "  Not found: $(Split-Path $file -Leaf)" -ForegroundColor Gray
    }
}

# Step 4: Clean up
Write-Host "[4/4] Cleaning up..." -ForegroundColor Yellow
if (Test-Path "$frontendDir\App_NEW.tsx") {
    Remove-Item "$frontendDir\App_NEW.tsx" -Force
    Write-Host "  Removed temporary App_NEW.tsx" -ForegroundColor Green
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  CHANGES APPLIED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "WHAT WAS CHANGED:" -ForegroundColor Yellow
Write-Host "  1. App.tsx now uses separate page components" -ForegroundColor White
Write-Host "  2. Added routes for:" -ForegroundColor White
Write-Host "     - /rule-configurations" -ForegroundColor White
Write-Host "     - /data-validations" -ForegroundColor White
Write-Host "  3. Removed inline components" -ForegroundColor White
Write-Host "  4. Deleted backup files" -ForegroundColor White
Write-Host ""
Write-Host "NEXT STEPS:" -ForegroundColor Yellow
Write-Host "  1. Restart your frontend dev server (Ctrl+C then npm run dev)" -ForegroundColor White
Write-Host "  2. Login and click 'Rule Configuration'" -ForegroundColor White
Write-Host "  3. You should now see the proper file upload page" -ForegroundColor White
Write-Host "  4. Upload a file to see the 6-step workflow in Validate.tsx" -ForegroundColor White
Write-Host ""
Write-Host "BACKUP LOCATION:" -ForegroundColor Yellow
Write-Host "  Your old App.tsx is saved as: App_OLD_$timestamp.tsx" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
