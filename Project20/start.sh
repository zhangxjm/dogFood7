#!/bin/bash

echo "========================================"
echo "Live Commerce Platform - Startup Script"
echo "========================================"
echo ""

echo "[1/4] Checking backend dependencies..."
if [ ! -d "backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd backend && npm install
    cd ..
else
    echo "Backend dependencies already installed."
fi
echo ""

echo "[2/4] Checking frontend dependencies..."
if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend && npm install
    cd ..
else
    echo "Frontend dependencies already installed."
fi
echo ""

echo "[3/4] Starting backend server on port 3000..."
osascript -e 'tell app "Terminal" to do script "cd $(pwd)/backend && node src/server.js"' 2>/dev/null || \
xterm -e "cd backend && node src/server.js" &
echo "Backend server started."
echo ""

echo "Waiting 3 seconds for backend to initialize..."
sleep 3
echo ""

echo "[4/4] Starting frontend dev server on port 5173..."
osascript -e 'tell app "Terminal" to do script "cd $(pwd)/frontend && npm run dev"' 2>/dev/null || \
xterm -e "cd frontend && npm run dev" &
echo "Frontend dev server started."
echo ""

echo "========================================"
echo "All services started successfully!"
echo "========================================"
echo ""
echo "Access URLs:"
echo "  Backend API: http://localhost:3000/api"
echo "  Frontend:    http://localhost:5173"
echo ""
