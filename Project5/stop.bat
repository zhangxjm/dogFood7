@echo off
echo ========================================
echo Stop Rehabilitation Assessment System
echo ========================================
echo.

echo Stopping Java processes...
taskkill /F /FI "WINDOWTITLE eq Rehab-Backend" 2>nul
taskkill /F /FI "WINDOWTITLE eq Rehab-Frontend" 2>nul
taskkill /F /IM java.exe 2>nul
taskkill /F /IM node.exe 2>nul

echo.
echo All services stopped.
echo.
pause
