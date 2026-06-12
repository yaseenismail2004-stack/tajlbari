# تجلبري (Tajlbari) - AR Smart Menu for Restaurants

## 🚀 Quick Start (Local Deployment)

### 1. Clone & Setup
```bash
git clone <repo-url>
cd tajlbari
./setup.sh
```

This will:
- ✅ Start PostgreSQL in Docker
- ✅ Install all dependencies
- ✅ Setup database schema
- ✅ Seed demo data

### 2. Create Demo User
```bash
./create-demo-user.sh
```

### 3. Start All Services

**Terminal 1 - Backend API:**
```bash
cd services/backend
npm run dev
```

**Terminal 2 - Customer Menu:**
```bash
cd apps/customer-menu
npm run dev
```

**Terminal 3 - Admin Dashboard:**
```bash
cd apps/admin-dashboard
npm run dev
```

## 🌐 URLs

| Service | URL | Description |
|---------|-----|-------------|
| **API** | http://localhost:3000 | Backend API + Health check |
| **Menu** | http://localhost:5173 | Customer menu (PWA) |
| **Dashboard** | http://localhost:3001 | Restaurant admin panel |
| **Landing** | `apps/landing-page/index.html` | Product landing page |
| **AR Demo** | `ar-poc/index.html` | AR.js demo (open on mobile) |

## 🔑 Demo Login

```
Email: demo@tajlbari.com
Password: password123
```

## 📱 Try the AR Demo

1. Open `ar-poc/index.html` on your **mobile phone**
2. Allow camera access
3. Point camera at [Hiro Marker](https://raw.githubusercontent.com/AR-js-org/AR.js/master/data/images/hiro.png)
4. See the 3D pizza appear! 🍕

## 🏗️ Project Structure

```
tajlbari/
├── apps/
│   ├── customer-menu/     # React PWA for customers
│   ├── admin-dashboard/   # React admin panel
│   └── landing-page/      # Product landing page
├── services/
│   └── backend/           # Express + Prisma API
├── ar-poc/                # Standalone AR demo
├── docs/                  # API docs & deployment guide
├── docker-compose.yml     # PostgreSQL setup
├── setup.sh              # One-command setup
├── create-demo-user.sh   # Create demo user
└── run-local.sh          # Local deployment guide
```

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Vite
- **Backend**: Node.js + Express + Prisma ORM
- **Database**: PostgreSQL
- **AR**: AR.js + A-Frame + Three.js
- **Deployment**: Docker + Docker Compose

## 📖 Documentation

- [API Documentation](docs/api.md)
- [Deployment Guide](docs/deployment.md)
- [AR Demo Guide](ar-poc/README.md)

## 🎯 Features

### Customer Menu (PWA)
- 📱 Scan QR → Open menu instantly
- 🖼️ Browse dishes with photos & details
- 🥽 AR button → See 3D model on table
- 🛒 Cart with quantity & notes
- 📤 Submit order to kitchen
- 📊 Track order status in real-time

### Admin Dashboard
- 📊 Dashboard with stats
- 🍽️ CRUD dishes (with AR toggle)
- 📁 Manage categories
- 📋 Real-time order management
- 🏷️ Generate QR codes for tables
- 🔐 JWT authentication

## 🧪 Demo Restaurant Data

The seed creates:
- **Restaurant**: "مطعم التجربة"
- **Categories**: المقبلات, الأطباق الرئيسية, الحلويات, المشروبات
- **Dishes**: 4 dishes including Pizza Pepperoni (AR-enabled)
- **Tables**: 3 tables with QR codes

## 🚢 Docker Deployment

```bash
# Start everything (PostgreSQL + Backend)
docker-compose up

# Or just PostgreSQL
docker-compose up -d postgres
```

## 📝 Environment Variables

Copy `services/backend/.env.example` to `services/backend/.env` and update:

```
DATABASE_URL=postgresql://tajlbari:tajlbari@localhost:5432/tajlbari
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:5173
PORT=3000
```

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch
3. Make your changes
4. Submit a PR

## 📜 License

MIT License - Open Source

---

**🍽️ Made with ❤️ in Saudi Arabia**
