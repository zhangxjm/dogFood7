@echo off
echo ========================================
echo Live Commerce Platform - Startup Script
echo ========================================
echo.

echo [1/4] Checking backend dependencies...
if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    cd backend && npm install
    cd ..
) else (
    echo Backend dependencies already installed.
)
echo.

echo [2/4] Checking frontend dependencies...
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend && npm install
    cd ..
) else (
    echo Frontend dependencies already installed.
)
echo.

echo [3/4] Starting backend server on port 3000...
start "Backend Server" cmd /k "cd backend && node src/server.js"
echo Backend server started.
echo.

echo Waiting 3 seconds for backend to initialize...
timeout /t 3 /nobreak > nul
echo.

echo [4/4] Starting frontend dev server on port 5173...
start "Frontend Dev Server" cmd /k "cd frontend && npm run dev"
echo Frontend dev server started.
echo.

echo ========================================
echo All services started successfully!
echo ========================================
echo.
echo Access URLs:
echo   Backend API: http://localhost:3000/api
echo   Frontend:    http://localhost:5173
echo.
echo Press any key to close this window...
pause > nul
