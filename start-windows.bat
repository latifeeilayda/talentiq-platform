@echo off
setlocal
cd /d "%~dp0"
set "APP_PORT=3003"

where docker >nul 2>nul
if errorlevel 1 (
  echo Docker Desktop is required. Install and start Docker Desktop, then run this file again.
  pause
  exit /b 1
)
docker compose up --build
if errorlevel 1 (
  echo.
  echo TalentIQ could not start. Review the Docker output above.
  pause
  exit /b 1
)
