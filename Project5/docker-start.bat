@echo off
echo ========================================
echo Start with Docker Compose
echo ========================================
echo.

docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not installed or not running
    echo Please install Docker Desktop and start it
    pause
    exit /b 1
)

cd backend
if not exist data mkdir data
call mvn clean package -DskipTests
cd ..

echo.
echo Building and starting containers...
docker-compose up -d --build

echo.
echo ========================================
echo Docker Services Started!
echo ========================================
echo.
echo Access URLs:
echo - Frontend: http://localhost:8081
echo - Backend API: http://localhost:8080/api
echo - API Docs: http://localhost:8080/doc.html
echo.
echo To stop: docker-compose down
echo To view logs: docker-compose logs -f
echo.
pause
