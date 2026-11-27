@echo off
:: ============================================================
::  AI IMAGE RAG — One-Click Launcher
::
::  Double-click this file.
::  • No command-prompt windows appear
::  • Backend (FastAPI :8000) starts silently
::  • Frontend (React :3000) starts silently
::  • Browser opens automatically when both are ready
::
::  Logs written to:
::    backend.log   — FastAPI / uvicorn output
::    frontend.log  — Vite dev server output
:: ============================================================

set "ROOT=d:\Qano -image generator\image egeneration\image-rag-pipeline"
set "VBS=%TEMP%\rag_launch.vbs"

:: Write a VBScript that re-runs start_silent.bat with window hidden (mode 0)
(
  echo Set sh = CreateObject^("WScript.Shell"^)
  echo sh.Run "cmd /c ""%ROOT%\start_silent.bat""", 0, False
) > "%VBS%"

wscript //nologo "%VBS%"
del "%VBS%" >nul 2>&1
:: This window closes immediately — start_silent.bat runs fully hidden
