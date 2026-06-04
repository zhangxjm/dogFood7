#!/bin/bash

echo "========================================"
echo "Rehabilitation Assessment System - Start"
echo "========================================"
echo ""

echo "[1/3] Checking Java environment..."
if ! command -v java &> /dev/null; then
    echo "ERROR: Java is not installed or not in PATH"
    echo "Please install JDK 11 or higher"
    exit 1
fi
echo "OK: Java environment detected"

echo ""
echo "[2/3] Checking Maven environment..."
if ! command -v mvn &> /dev/null; then
    echo "ERROR: Maven is not installed or not in PATH"
    echo "Please install Maven 3.6 or higher"
    exit 1
fi
echo "OK: Maven environment detected"

echo ""
echo "[3/3] Checking Node.js environment..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed or not in PATH"
    echo "Please install Node.js 16 or higher"
    exit 1
fi
echo "OK: Node.js environment detected"

echo ""
echo "========================================"
echo "Building Backend..."
echo "========================================"
cd backend
mkdir -p data
mvn clean package -DskipTests
if [ $? -ne 0 ]; then
    echo "ERROR: Backend build failed"
    exit 1
fi
echo "Backend build completed successfully"

echo ""
echo "========================================"
echo "Starting Backend Server..."
echo "========================================"
nohup java -jar target/rehab-assessment-1.0.0.jar > backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend server started with PID $BACKEND_PID on port 8080"

echo ""
echo "========================================"
echo "Building Frontend..."
echo "========================================"
cd ../frontend
npm config set registry https://registry.npmmirror.com
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Frontend dependencies install failed"
    kill $BACKEND_PID
    exit 1
fi
echo "Frontend dependencies installed"

echo ""
echo "========================================"
echo "Starting Frontend Dev Server..."
echo "========================================"
nohup npm run dev > frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend dev server started with PID $FRONTEND_PID on port 5173"

echo ""
echo "========================================"
echo "System Startup Complete!"
echo "========================================"
echo ""
echo "Please wait 30-60 seconds for services to fully start."
echo ""
echo "Access URLs:"
echo "  - Frontend: http://localhost:5173"
echo "  - Backend API: http://localhost:8080/api"
echo "  - API Docs: http://localhost:8080/doc.html"
echo ""
echo "Default Accounts:"
echo "  - Elder User: elder01 / elder123"
echo "  - Doctor: doctor01 / doctor123"
echo "  - Admin: admin01 / admin123"
echo ""
echo "To stop services, run: ./stop.sh"
echo "PIDs: Backend=$BACKEND_PID, Frontend=$FRONTEND_PID"
echo "$BACKEND_PID" > .backend.pid
echo "$FRONTEND_PID" > .frontend.pid
