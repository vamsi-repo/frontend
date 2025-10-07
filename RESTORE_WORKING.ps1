# RESTORE WORKING APPLICATION
Write-Host "Restoring your working application..." -ForegroundColor Yellow

$src = "C:\Users\MOM\Downloads\DATA_SYNC_AI\FRONTEND\src"

# Restore App.tsx
Copy-Item "$src\App_working.tsx" "$src\App.tsx" -Force
Write-Host "✓ Restored App.tsx" -ForegroundColor Green

# Restore index.css if needed
if (Test-Path "$src\index.css.backup") {
    Copy-Item "$src\index.css.backup" "$src\index.css" -Force
    Write-Host "✓ Restored index.css" -ForegroundColor Green
}

Write-Host "`nApplication restored! Restart your dev server." -ForegroundColor Cyan
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
