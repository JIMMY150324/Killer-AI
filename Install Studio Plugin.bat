@echo off
set "DEST=%LOCALAPPDATA%\Roblox\Plugins"
if not exist "%DEST%" mkdir "%DEST%"
copy /Y "%~dp0plugin\StudioRelay.lua" "%DEST%\StudioRelay.lua" >nul
if errorlevel 1 (echo Could not copy the plugin.) else (echo StudioRelay plugin installed to %DEST%. Restart Roblox Studio if it is open.)
pause
