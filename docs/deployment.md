# Deployment Guide

## Local Development (Docker + Node.js)

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- pnpm (optional, recommended)

### Quick Start (One Command)
```bash
./setup.sh
```

This script will:
1. Start PostgreSQL in Docker
2. Install all dependencies
3. Setup the database schema
4. Seed demo data

### Manual Start

#### 1. Start PostgreSQL
```bash
docker-compose up -d postgres
```

#### 2. Setup Backend
```bash
cd services/backend
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npx tsx src/scripts/seed.ts
npm run dev
```

#### 3. Start Customer Menu
```bash
cd apps/customer-menu
npm install
npm run dev
```

#### 4. Start Admin Dashboard
```bash
cd apps/admin-dashboard
npm install
npm run dev
```

## URLs After Starting

| Service | URL |
|---------|-----|
| Backend API | http://localhost:3000 |
| Customer Menu | http://localhost:5173 |
| Admin Dashboard | http://localhost:3001 |
| AR Demo | Open `ar-poc/index.html` on mobile |
| Landing Page | Open `apps/landing-page/index.html` |

## Default Login
```
Email: demo@tajlbari.com
Password: password123
```

## Demo Restaurant Data
The seed script creates:
- 1 restaurant: "مطعم التجربة"
- 4 categories: المقبلات, الأطباق الرئيسية, الحلويات, المشروبات
- 4 dishes (including Pizza Pepperoni with AR enabled)
- 3 tables with QR codes

## Production Deployment

### Docker (Recommended)
```bash
docker-compose -f docker-compose.yml up --build
```

### Environment Variables
```
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=your-super-secret-key
FRONTEND_URL=https://yourdomain.com
PORT=3000
NODE_ENV=production
```

### Database Migrations
```bash
cd services/backend
npx prisma migrate deploy
```

## Troubleshooting

### PostgreSQL Connection Error
Make sure Docker is running and PostgreSQL is healthy:
```bash
docker-compose ps
docker-compose logs postgres
```

### Port Already in Use
Change ports in respective `vite.config.ts` or `.env` files.

### CORS Issues
Update `FRONTEND_URL` in backend `.env` to match your frontend URL.

### Mobile AR Not Working
AR.js requires HTTPS on mobile (except localhost). Use ngrok for testing:
```bash
npx ngrok http 5173
```
