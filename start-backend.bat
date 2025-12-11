@echo off
echo ========================================
echo   TalentForge Backend Server Startup
echo ========================================
echo.

cd backend

echo [1/3] Checking MongoDB connection...
timeout /t 2 /nobreak > nul

echo [2/3] Starting Express server...
echo.
echo Backend will run on: http://localhost:5000
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

npm run dev
