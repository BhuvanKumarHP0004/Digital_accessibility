#!/bin/bash
set -e

# Start backend
cd /home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/backend
pkill -f "uvicorn" 2>/dev/null || true
source venv/bin/activate
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 > /tmp/backend.log 2>&1 &
BACKEND_PID=$!

cleanup() {
    kill $BACKEND_PID 2>/dev/null || true
    pkill -f "uvicorn" 2>/dev/null || true
}
trap cleanup EXIT

# Wait for backend to be healthy
for i in {1..10}; do
    if curl -s http://127.0.0.1:8000/api/health > /dev/null 2>&1; then
        echo "Backend is healthy!"
        break
    fi
    sleep 1
done

# Run screenshot script
cd /home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/frontend
npx tsx scripts/screenshot-remediation-real.ts

echo "Complete!"
