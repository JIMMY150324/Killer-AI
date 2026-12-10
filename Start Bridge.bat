@echo off
title StudioRelay Bridge
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0bridge\bridge.ps1"
