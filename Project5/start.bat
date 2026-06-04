@echo off
echo ========================================
echo Rehabilitation Assessment System - Start
echo ========================================
echo.

echo [1/3] Checking Java environment...
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Java is not installed or not in PATH
    echo Please install JDK 11 or higher
    pause
    exit /b 1
)
echo OK: Java environment detected

echo.
echo [2/3] Checking Maven environment...
mvn -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Maven is not installed or not in PATH
    echo Please install Maven 3.6 or higher
    pause
    exit /b 1
)
echo OK: Maven environment detected

echo.
echo [3/3] Checking Node.js environment...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 16 or higher
    pause
    exit /b 1
)
echo OK: Node.js environment detected

echo.
echo ========================================
echo Building Backend...
echo ========================================
cd backend
if not exist data mkdir data
call mvn clean package -DskipTests
if %errorlevel% neq 0 (
    echo ERROR: Backend build failed
    pause
    exit /b 1
)
echo Backend build completed successfully

echo.
echo ========================================
echo Starting Backend Server...
echo ========================================
start "Rehab-Backend" cmd /c "java -jar target\rehab-assessment-1.0.0.jar"
echo Backend server starting in background on port 8080

echo.
echo ========================================
echo Building Frontend...
echo ========================================
cd ..\frontend
call npm config set registry https://registry.npmmirror.com
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Frontend dependencies install failed
    pause
    exit /b 1
)
echo Frontend dependencies installed

echo.
echo ========================================
echo Starting Frontend Dev Server...
echo ========================================
start "Rehab-Frontend" cmd /c "npm run dev"
echo Frontend dev server starting in background on port 5173

echo.
echo ========================================
echo System Startup Complete!
echo ========================================
echo.
echo Please wait 30-60 seconds for services to fully start.
echo.
echo Access URLs:
echo - Frontend: http://localhost:5173
echo - Backend API: http://localhost:8080/api
echo - API Docs: http://localhost:8080/doc.html
echo.
echo Default Accounts:
echo - Elder User: elder01 / elder123
echo - Doctor: doctor01 / doctor123
echo - Admin: admin01 / admin123
echo.
echo Press any key to exit this window (services continue running)...
pause >nul
