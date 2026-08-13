#!/bin/bash
echo "🚀 Starting X Client..."

# Check and kill zombie processes on ports
for port in 5173 8000 3001; do
    pid=$(lsof -ti:$port 2>/dev/null)
    if [ ! -z "$pid" ]; then
        echo "Killing process on port $port (PID: $pid)"
        kill -9 $pid 2>/dev/null
    fi
done

sleep 1

# Start Flask backend
echo "Starting backend on port 8000..."
cd /Users/bugu/code/x-client/server
python3 server.py &
BACKEND_PID=$!

# Start Vite frontend
echo "Starting frontend on port 5173..."
cd /Users/bugu/code/x-client
npx vite --host 127.0.0.1 &
FRONTEND_PID=$!

echo ""
echo "✅ X Client is running!"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for processes
wait
