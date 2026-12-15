@echo off
REM One-click render for Windows 11 (RTX 3050 6GB / Ryzen 5 / 12GB RAM).
REM Needs: Node.js 20+, Python 3.10+ (numpy, scipy), FFmpeg on PATH.
setlocal
cd /d "%~dp0"

if not exist node_modules (
  echo [1/5] Installing npm packages...
  call npm install || goto :fail
)

if not exist assets\audio\voices\narrator.mp3 (
  echo.
  echo MISSING VOICE FILES. Put these four files in assets\audio\voices\ :
  echo    narrator.mp3  rafiq_lie.mp3  mother_lie.mp3  rafiq_whisper.mp3
  echo See README.md ^(section "Voice files"^).
  goto :fail
)

echo [2/5] Building audio mix + Bengali lip-sync data...
python -m pip install --quiet numpy scipy || goto :fail
python audio\process.py || goto :fail

echo [3/5] Writing subtitles.srt...
python scripts\make_srt.py || goto :fail

echo [4/5] Rendering preview (fast, half size)...
set CONCURRENCY=2
node scripts\render.mjs preview || goto :fail

echo [5/5] Rendering final 1080x1920 MP4 (H.264 + AAC)...
node scripts\render.mjs final || goto :fail

echo.
echo Done:  output\final.mp4   output\preview.mp4   output\subtitles.srt
exit /b 0

:fail
echo.
echo Render stopped - see the message above.
exit /b 1
