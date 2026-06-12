#!/bin/bash
set -e

echo "🍽️ ═══════════════════════════════════════"
echo "🍽️    تجلبري - Tajlbari Setup"
echo "🍽️ ═══════════════════════════════════════"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+ first:"
    echo "   https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ required. Found: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) found"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker:"
    echo "   https://docs.docker.com/get-docker/"
    exit 1
fi

echo "✅ Docker found"

# Check if pnpm is installed, fallback to npm
if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
    echo "✅ pnpm found"
else
    PKG_MANAGER="npm"
    echo "⚠️  pnpm not found, using npm"
fi

# Start PostgreSQL
echo ""
echo "📦 Starting PostgreSQL..."
docker-compose up -d postgres

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
for i in {1..30}; do
    if docker-compose exec -T postgres pg_isready -U tajlbari > /dev/null 2>&1; then
        echo "✅ PostgreSQL is ready!"
        break
    fi
    sleep 1
    if [ $i -eq 30 ]; then
        echo "❌ PostgreSQL failed to start"
        exit 1
    fi
done

# Setup Backend
echo ""
echo "🔧 Setting up Backend..."
cd services/backend

if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created .env from .env.example"
fi

echo "📦 Installing backend dependencies..."
$PKG_MANAGER install

echo "🗄️  Generating Prisma client..."
npx prisma generate

echo "🗄️  Pushing database schema..."
npx prisma db push

echo "🌱 Seeding database..."
npx tsx src/scripts/seed.ts

cd ../..

# Setup Customer Menu
echo ""
echo "📱 Setting up Customer Menu..."
cd apps/customer-menu
$PKG_MANAGER install
cd ../..

# Setup Admin Dashboard
echo ""
echo "🖥️  Setting up Admin Dashboard..."
cd apps/admin-dashboard
$PKG_MANAGER install
cd ../..

echo ""
echo "🍽️ ═══════════════════════════════════════"
echo "✅ Setup complete!"
echo "🍽️ ═══════════════════════════════════════"
echo ""
echo "To start the application, run these commands in separate terminals:"
echo ""
echo "  Terminal 1 - Backend API:"
echo "    cd services/backend && $PKG_MANAGER run dev"
echo "    → http://localhost:3000"
echo ""
echo "  Terminal 2 - Customer Menu:"
echo "    cd apps/customer-menu && $PKG_MANAGER run dev"
echo "    → http://localhost:5173"
echo ""
echo "  Terminal 3 - Admin Dashboard:"
echo "    cd apps/admin-dashboard && $PKG_MANAGER run dev"
echo "    → http://localhost:3001"
echo ""
echo "  AR Demo (open on mobile):"
echo "    open ar-poc/index.html"
echo ""
echo "  Default login:"
echo "    Email: demo@tajlbari.com"
echo "    Password: password123"
echo ""
echo "🚀 Happy coding!"