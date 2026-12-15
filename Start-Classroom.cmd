@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-classroom.ps1" -InstallModel -Classroom -OpenTeacherPage
if errorlevel 1 pause
