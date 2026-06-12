#!/bin/bash

echo "🍽️ ═══════════════════════════════════════"
echo "🍽️    تجلبري - Local Deployment"
echo "🍽️ ═══════════════════════════════════════"
echo ""
echo "This will start all services for local development."
echo ""

# Check if already running
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Backend is already running on port 3000"
fi

if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Customer menu is already running on port 5173"
fi

if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Admin dashboard is already running on port 3001"
fi

echo ""
echo "📋 Steps to run:"
echo ""
echo "1. Make sure PostgreSQL is running:"
echo "   docker-compose up -d postgres"
echo ""
echo "2. In Terminal 1, run Backend:"
echo "   cd services/backend && npm run dev"
echo ""
echo "3. In Terminal 2, run Customer Menu:"
echo "   cd apps/customer-menu && npm run dev"
echo ""
echo "4. In Terminal 3, run Admin Dashboard:"
echo "   cd apps/admin-dashboard && npm run dev"
echo ""
echo "5. Create demo user (in another terminal):"
echo "   ./create-demo-user.sh"
echo ""
echo "📍 URLs:"
echo "   API:        http://localhost:3000"
echo "   Menu:       http://localhost:5173"
echo "   Dashboard:  http://localhost:3001"
echo "   Landing:    Open apps/landing-page/index.html"
echo "   AR Demo:    Open ar-poc/index.html (on mobile)"
echo ""
echo "🚀 Run ./setup.sh first if you haven't set up yet!"
