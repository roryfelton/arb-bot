#!/bin/bash

echo "🚀 Polymarket Arb Bot - Quick Deploy Script"
echo "==========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo ""

# Backend setup
echo "📦 Setting up backend..."
cd arb-bot-backend || exit 1

if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your settings!"
fi

echo "Installing backend dependencies..."
npm install

echo ""
echo "🚀 Starting backend server..."
npm start &
BACKEND_PID=$!
echo "Backend running on PID: $BACKEND_PID"

sleep 3

cd ..

# Frontend setup
echo ""
echo "📦 Setting up frontend..."
cd arb-bot-frontend || exit 1

if [ ! -f ".env.local" ]; then
    echo "VITE_API_URL=http://localhost:3001" > .env.local
fi

echo "Installing frontend dependencies..."
npm install

echo ""
echo "🚀 Starting frontend server..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "==========================================="
echo "✅ Bot is running!"
echo "==========================================="
echo ""
echo "📊 Frontend: http://localhost:5173"
echo "🔧 Backend: http://localhost:3001"
echo ""
echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "To stop the servers:"
echo "  kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "⚠️  IMPORTANT: Currently in PAPER TRADING mode"
echo "   Edit arb-bot-backend/.env to change settings"
echo ""

# Wait for user interrupt
wait
