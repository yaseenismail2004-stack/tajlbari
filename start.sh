#!/bin/bash
set -e

echo "🍽️ ═══════════════════════════════════════"
echo "🍽️    تجلبري - Tajlbari Start"
echo "🍽️ ═══════════════════════════════════════"
echo ""

# Check if pnpm is installed, fallback to npm
if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
else
    PKG_MANAGER="npm"
fi

# Start PostgreSQL if not running
if ! docker-compose ps | grep -q "tajlbari-postgres"; then
    echo "📦 Starting PostgreSQL..."
    docker-compose up -d postgres
    sleep 3
fi

echo ""
echo "🚀 Starting all services..."
echo ""

# Terminal 1: Backend
osascript -e 'tell app "Terminal" to do script "cd '$(pwd)'/services/backend && '$PKG_MANAGER' run dev"' 2>/dev/null || \
    gnome-terminal -- bash -c "cd $(pwd)/services/backend && $PKG_MANAGER run dev; exec bash" 2>/dev/null || \
    xterm -e "cd $(pwd)/services/backend && $PKG_MANAGER run dev" 2>/dev/null || \
    echo "⚠️  Please open a new terminal and run: cd services/backend && $PKG_MANAGER run dev"

# Terminal 2: Customer Menu
osascript -e 'tell app "Terminal" to do script "cd '$(pwd)'/apps/customer-menu && '$PKG_MANAGER' run dev"' 2>/dev/null || \
    gnome-terminal -- bash -c "cd $(pwd)/apps/customer-menu && $PKG_MANAGER run dev; exec bash" 2>/dev/null || \
    xterm -e "cd $(pwd)/apps/customer-menu && $PKG_MANAGER run dev" 2>/dev/null || \
    echo "⚠️  Please open a new terminal and run: cd apps/customer-menu && $PKG_MANAGER run dev"

# Terminal 3: Admin Dashboard
osascript -e 'tell app "Terminal" to do script "cd '$(pwd)'/apps/admin-dashboard && '$PKG_MANAGER' run dev"' 2>/dev/null || \
    gnome-terminal -- bash -c "cd $(pwd)/apps/admin-dashboard && $PKG_MANAGER run dev; exec bash" 2>/dev/null || \
    xterm -e "cd $(pwd)/apps/admin-dashboard && $PKG_MANAGER run dev" 2>/dev/null || \
    echo "⚠️  Please open a new terminal and run: cd apps/admin-dashboard && $PKG_MANAGER run dev"

echo ""
echo "✅ All services started!"
echo ""
echo "  📊 API:        http://localhost:3000"
echo "  📱 Menu:       http://localhost:5173"
echo "  🖥️  Dashboard:  http://localhost:3001"
echo "  🍕 AR Demo:     file://$(pwd)/ar-poc/index.html"
echo ""
echo "  Default login:"
echo "    demo@tajlbari.com / password123"
echo ""
echo "🚀 Enjoy!"