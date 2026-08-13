#!/bin/bash
set -e

echo "Starting X Client..."

# Load environment variables
if [ -f .env ]; then
    export $(grep -v '^#' .env | xargs)
fi

# Start Python Flask server
echo "Starting Python API server on port 8000..."
python3 server.py &
PYTHON_PID=$!
echo "Python PID: $PYTHON_PID"

# Wait for Python server to start
for i in $(seq 1 10); do
    if curl -s http://localhost:8000/auth/status > /dev/null 2>&1; then
        echo "✓ Python server is running"
        break
    fi
    if [ $i -eq 10 ]; then
        echo "✗ Python server failed to start"
        exit 1
    fi
    sleep 1
done

# Start Vite dev server
echo "Starting Vite dev server on port 5173..."
cd /Users/bugu/code/x-client
npx vite --host 127.0.0.1 --port 5173 &
VITE_PID=$!
echo "Vite PID: $VITE_PID"

sleep 2

echo ""
echo "======================================"
echo "X Client is running!"
echo "======================================"
echo "Frontend: http://localhost:5173"
echo "Backend API: http://localhost:8000"
echo "======================================"

# Wait for all processes
wait
