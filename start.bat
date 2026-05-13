@echo off
echo.
echo ==========================================
echo     ESOF Client Master -- Quick Start
echo ==========================================
echo.

:: Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% neq 0 (
  echo [ERROR] Node.js not found.
  echo         Download from: https://nodejs.org (v16 or higher)
  pause
  exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VER=%%i
echo [OK] Node.js %NODE_VER% detected

:: Install deps if missing
if not exist "node_modules\" (
  echo.
  echo [INFO] Installing dependencies (first run - takes ~1 min)...
  npm install --legacy-peer-deps
  echo [OK] Dependencies installed
) else (
  echo [OK] node_modules found - skipping install
)

echo.
echo [STARTING] ESOF Client Master...
echo           App will open at: http://localhost:3000
echo.
echo           Press Ctrl+C to stop the server.
echo.

npm start
pause
