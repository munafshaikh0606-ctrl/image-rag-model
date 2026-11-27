@echo off
setlocal EnableDelayedExpansion

set "ROOT=d:\Qano -image generator\image egeneration\image-rag-pipeline"
set "PYTHON=%ROOT%\.venv\Scripts\python.exe"
set "FRONTEND=%ROOT%\frontend"
set "BACK_PORT=8000"
set "FRONT_PORT=3000"
set "BACK_LOG=%ROOT%\backend.log"
set "FRONT_LOG=%ROOT%\frontend.log"
set "BCMD=%TEMP%\rag_back.cmd"
set "FCMD=%TEMP%\rag_front.cmd"
set "VBS=%TEMP%\rag_open.vbs"

:: ── 1. Kill anything already on port 8000 (uvicorn + its python worker) ──────
for /f "tokens=5" %%p in ('netstat -ano 2^>nul ^| findstr ":8000 "') do (
    taskkill /f /pid %%p >nul 2>&1
)
:: Also kill by name as a belt-and-suspenders measure
taskkill /f /im uvicorn.exe >nul 2>&1

:: Kill anything on port 3000
for /f "tokens=5" %%p in ('netstat -ano 2^>nul ^| findstr ":3000 "') do (
    taskkill /f /pid %%p >nul 2>&1
)
taskkill /f /im node.exe >nul 2>&1

timeout /t 2 /nobreak >nul

:: ── 2. Delete stale Vite lock files ──────────────────────────────────────────
del /f /q "%ROOT%\frontend\node_modules\.vite\*.lock" >nul 2>&1
del /f /q "%ROOT%\frontend\.vite-*.lock" >nul 2>&1

:: ── 3. Write backend launcher (NO trailing spaces on any line) ───────────────
(
echo @echo off
echo set PYTHONUNBUFFERED=1
echo set KMP_DUPLICATE_LIB_OK=TRUE
echo cd /d "%ROOT%"
echo "%PYTHON%" -u -m uvicorn app.main:app --host 0.0.0.0 --port %BACK_PORT% --log-level warning
) > "%BCMD%"

:: ── 4. Write frontend launcher ───────────────────────────────────────────────
(
echo @echo off
echo cd /d "%FRONTEND%"
echo npm run dev -- --port %FRONT_PORT%
) > "%FCMD%"

:: ── 5. Launch both (minimised windows, not hidden — avoids file-not-found) ───
start "RAG-Backend"  /min cmd /c "%BCMD%"
start "RAG-Frontend" /min cmd /c "%FCMD%"

:: ── 6. Poll backend /api/health (up to 120 s) ────────────────────────────────
set /a n=0
:poll_back
set /a n+=1
if %n% gtr 60 goto open_browser
timeout /t 2 /nobreak >nul
curl -s -f -o nul http://localhost:%BACK_PORT%/api/health >nul 2>&1
if errorlevel 1 goto poll_back

:: ── 7. Poll frontend (up to 60 s) ────────────────────────────────────────────
set /a n=0
:poll_front
set /a n+=1
if %n% gtr 30 goto open_browser
timeout /t 2 /nobreak >nul
curl -s -f -o nul http://localhost:%FRONT_PORT% >nul 2>&1
if errorlevel 1 goto poll_front

:: ── 8. Open browser silently via VBScript ────────────────────────────────────
:open_browser
(
echo Set sh = CreateObject^("WScript.Shell"^)
echo sh.Run "cmd /c start """" ""http://localhost:%FRONT_PORT%""", 0, False
) > "%VBS%"
wscript //nologo "%VBS%"

del "%VBS%"  >nul 2>&1
del "%BCMD%" >nul 2>&1
del "%FCMD%" >nul 2>&1

endlocal
