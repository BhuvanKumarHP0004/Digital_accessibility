#!/bin/bash
set -e

# Start backend
cd /home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/backend
pkill -f "uvicorn" 2>/dev/null || true
source venv/bin/activate
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 > /tmp/backend_ast.log 2>&1 &
BACKEND_PID=$!

cleanup() {
    kill $BACKEND_PID 2>/dev/null || true
    pkill -f "uvicorn" 2>/dev/null || true
}
trap cleanup EXIT

for i in {1..10}; do
    if curl -s http://127.0.0.1:8000/api/health > /dev/null 2>&1; then
        echo "Backend is ready!"
        break
    fi
    sleep 1
done

cd /home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/frontend
npm run build
npx tsx scripts/test-assistant-keyboard.ts
echo "Done!"
