#!/bin/bash

echo "========================================"
echo "Stop Rehabilitation Assessment System"
echo "========================================"
echo ""

if [ -f .backend.pid ]; then
    BACKEND_PID=$(cat .backend.pid)
    echo "Stopping backend server (PID: $BACKEND_PID)..."
    kill $BACKEND_PID 2>/dev/null
    rm -f .backend.pid
fi

if [ -f .frontend.pid ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    echo "Stopping frontend server (PID: $FRONTEND_PID)..."
    kill $FRONTEND_PID 2>/dev/null
    rm -f .frontend.pid
fi

pkill -f "rehab-assessment-1.0.0.jar" 2>/dev/null
pkill -f "vite" 2>/dev/null

echo ""
echo "All services stopped."
