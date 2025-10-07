# RESTORE ORIGINAL WORKING APPLICATION
Write-Host "Restoring your original working application..." -ForegroundColor Cyan

$src = "C:\Users\MOM\Downloads\DATA_SYNC_AI\FRONTEND\src"

# Restore the backup
Copy-Item "$src\App.tsx.backup" "$src\App.tsx" -Force
Write-Host "App.tsx restored from backup" -ForegroundColor Green

Write-Host "`nDone. Please refresh your browser (Ctrl+F5)" -ForegroundColor Cyan
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
