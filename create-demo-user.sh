#!/bin/bash
set -e

echo "🍽️ ═══════════════════════════════════════"
echo "🍽️    تجلبري - إنشاء مستخدم تجريبي"
echo "🍽️ ═══════════════════════════════════════"
echo ""

API_URL="http://localhost:3000/api/v1"

# Wait for backend to be ready
echo "⏳ Waiting for backend..."
for i in {1..30}; do
    if curl -s "$API_URL/health" > /dev/null 2>&1; then
        echo "✅ Backend is ready!"
        break
    fi
    sleep 1
    if [ $i -eq 30 ]; then
        echo "❌ Backend not available. Make sure it's running on port 3000"
        exit 1
    fi
done

echo ""
echo "👤 Creating demo user..."

# Register demo user
curl -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@tajlbari.com",
    "password": "password123",
    "name": "مدير المطعم",
    "role": "RESTAURANT_OWNER"
  }'

echo ""
echo "✅ Demo user created!"
echo ""
echo "  Email: demo@tajlbari.com"
echo "  Password: password123"
echo ""
echo "🚀 You can now login at http://localhost:3001"
