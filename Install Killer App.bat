@echo off
title Killer app
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0app\install-app.ps1" %*
echo.
pause
