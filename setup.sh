#!/bin/bash
echo "========================================"
echo "   UdharBook - Mac/Linux Setup Script"
echo "========================================"
echo ""

echo "[1/4] Backend dependencies..."
cd backend && npm install && cd ..

echo "[2/4] Frontend dependencies..."
cd frontend && npm install && cd ..

echo ""
echo "========================================"
echo "✅ Setup complete!"
echo "========================================"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend && npm run dev"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd frontend && npm run dev"
echo ""
echo "Browser: http://localhost:5173"
