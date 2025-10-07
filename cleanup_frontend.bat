@echo off
echo ====================================
echo FRONTEND CLEANUP SCRIPT
echo ====================================
echo.
echo This will:
echo 1. Move unused App.tsx variants to ARCHIVE folder
echo 2. Move unused validation pages to ARCHIVE folder
echo 3. Keep only active files
echo.
pause

REM Create archive folder
mkdir "src\ARCHIVE" 2>nul
mkdir "src\ARCHIVE\old_apps" 2>nul
mkdir "src\ARCHIVE\old_pages" 2>nul

REM Archive duplicate App files
echo.
echo Archiving duplicate App files...
move "src\App.NEW.tsx" "src\ARCHIVE\old_apps\" 2>nul
move "src\App.tsx.backup" "src\ARCHIVE\old_apps\" 2>nul
move "src\App_complete.tsx" "src\ARCHIVE\old_apps\" 2>nul
move "src\App_simple.tsx" "src\ARCHIVE\old_apps\" 2>nul
move "src\App_working.tsx" "src\ARCHIVE\old_apps\" 2>nul
move "src\main_simple.tsx" "src\ARCHIVE\old_apps\" 2>nul

REM Archive duplicate validation pages
echo Archiving duplicate validation pages...
move "src\pages\DataValidations.tsx" "src\ARCHIVE\old_pages\" 2>nul
move "src\pages\ValidateDataValidation.tsx" "src\ARCHIVE\old_pages\" 2>nul
move "src\pages\Validate.tsx.backup" "src\ARCHIVE\old_pages\" 2>nul
move "src\pages\RuleConfigurationWorkflow.tsx.BACKUP" "src\ARCHIVE\old_pages\" 2>nul

REM Archive duplicate CSS
move "src\index.css.backup" "src\ARCHIVE\old_apps\" 2>nul

echo.
echo ====================================
echo CLEANUP COMPLETE!
echo ====================================
echo.
echo Archived files moved to src\ARCHIVE
echo Active files remain in place
echo.
pause
