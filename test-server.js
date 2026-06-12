const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// In-memory database
const DB = {
  users: {},
  restaurants: {},
  categories: {},
  dishes: {},
  tables: {},
  orders: {},
  tokens: {}
};

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

function seed() {
  const restId = uuid();
  DB.restaurants[restId] = {
    id: restId,
    name: 'مطعم التجربة',
    description: 'مطعم تجريبي لتجربة تجلبري',
    address: 'الرياض، السعودية',
    phone: '+966 50 000 0000',
    logoUrl: null,
    brandColors: { primary: '#FF6B35', secondary: '#2B2D42' },
    subscriptionPlan: 'PREMIUM',
    status: 'TRIAL',
  };

  const cats = ['المقبلات', 'الأطباق الرئيسية', 'الحلويات', 'المشروبات'];
  const catIds = [];
  cats.forEach((name, i) => {
    const cid = uuid();
    DB.categories[cid] = { id: cid, name, sortOrder: i, isActive: true, restaurantId: restId };
    catIds.push(cid);
  });

  const dishesData = [
    {
      name: 'بيتزا بيبروني',
      description: 'عجينة طازجة، صلصة مارينارا، جبنة موزاريلا، بيبروني إيطالي',
      price: 49.0, size: 'وسط', calories: 850,
      ingredients: ['عجينة', 'صلصة طماطم', 'موزاريلا', 'بيبروني'],
      images: ['https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400'],
      arEnabled: true, categoryId: catIds[1],
    },
    {
      name: 'برجر لحم أنغوس',
      description: 'لحم أنغوس 200غ، جبنة شيدر، خس، طماطم، صلصة خاصة',
      price: 59.0, size: '200غ', calories: 950,
      ingredients: ['لحم أنغوس', 'خبز بريوش', 'شيدر', 'خس', 'طماطم'],
      images: ['https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400'],
      arEnabled: true, categoryId: catIds[1],
    },
    {
      name: 'سلطة سيزر',
      description: 'خس رومين، دجاج مشوي، جبنة بارميزان، خبز محمص، صلصة سيزر',
      price: 39.0, size: 'كبير', calories: 450,
      ingredients: ['خس رومين', 'دجاج', 'بارميزان', 'خبز محمص'],
      images: ['https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400'],
      arEnabled: false, categoryId: catIds[0],
    },
    {
      name: 'تشيز كيك',
      description: 'تشيز كيك نيويورك مع صوص توت بري',
      price: 29.0, size: 'شريحة', calories: 420,
      ingredients: ['جبنة كريم', 'بسكويت', 'توت بري'],
      images: ['https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400'],
      arEnabled: false, categoryId: catIds[2],
    },
  ];

  dishesData.forEach(d => {
    const did = uuid();
    DB.dishes[did] = { ...d, id: did, restaurantId: restId, isActive: true, model3dUrl: null, createdAt: Date.now() };
  });

  for (let i = 1; i <= 3; i++) {
    const tid = uuid();
    DB.tables[tid] = {
      id: tid, tableNumber: String(i),
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=https://tajlbari.onrender.com/menu/${restId}?table=${tid}`,
      isActive: true, restaurantId: restId,
    };
  }

  console.log('✅ Seeded restaurant:', restId);
  return restId;
}

const REST_ID = seed();

function getDishesByRestaurant(rid) {
  return Object.values(DB.dishes).filter(d => d.restaurantId === rid && d.isActive);
}

function getCategoriesByRestaurant(rid) {
  const cats = Object.values(DB.categories).filter(c => c.restaurantId === rid);
  cats.sort((a, b) => a.sortOrder - b.sortOrder);
  return cats.map(c => ({
    ...c,
    dishes: Object.values(DB.dishes).filter(d => d.categoryId === c.id && d.isActive)
  }));
}

function getRestaurant(rid) {
  const r = DB.restaurants[rid];
  if (!r) return null;
  return {
    ...r,
    categories: getCategoriesByRestaurant(rid),
    tables: Object.values(DB.tables).filter(t => t.restaurantId === rid)
  };
}

// CORS
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

app.options('*', (req, res) => res.sendStatus(200));

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth
app.post('/api/v1/auth/register', (req, res) => {
  const data = req.body;
  const uid = uuid();
  DB.users[uid] = { id: uid, email: data.email, name: data.name, role: data.role || 'RESTAURANT_OWNER' };
  const token = uuid();
  DB.tokens[token] = uid;
  res.json({ token, user: DB.users[uid] });
});

app.post('/api/v1/auth/login', (req, res) => {
  const data = req.body;
  const user = Object.values(DB.users).find(u => u.email === data.email);
  if (user) {
    const token = uuid();
    DB.tokens[token] = user.id;
    res.json({ token, user });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.get('/api/v1/auth/me', (req, res) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const uid = DB.tokens[token];
  const user = DB.users[uid];
  if (user) {
    res.json({ ...user, restaurant: getRestaurant(REST_ID) });
  } else {
    res.status(401).json({ error: 'No token' });
  }
});

// Restaurants
app.get('/api/v1/restaurants', (req, res) => {
  res.json([getRestaurant(REST_ID)]);
});

app.get('/api/v1/restaurants/:id', (req, res) => {
  const r = getRestaurant(req.params.id);
  res.status(r ? 200 : 404).json(r || { error: 'Not found' });
});

// Dishes
app.get('/api/v1/dishes/restaurant/:id', (req, res) => {
  res.json(getDishesByRestaurant(req.params.id));
});

app.get('/api/v1/dishes/:id', (req, res) => {
  const d = DB.dishes[req.params.id];
  res.status(d ? 200 : 404).json(d || { error: 'Not found' });
});

// Categories
app.get('/api/v1/categories/restaurant/:id', (req, res) => {
  res.json(getCategoriesByRestaurant(req.params.id));
});

// Tables
app.get('/api/v1/tables/restaurant/:id', (req, res) => {
  res.json(Object.values(DB.tables).filter(t => t.restaurantId === req.params.id));
});

// Orders
app.post('/api/v1/orders', (req, res) => {
  const data = req.body;
  const oid = uuid();
  const items = data.items || [];
  let total = 0;
  const orderItems = [];
  items.forEach(item => {
    const d = DB.dishes[item.dishId];
    if (d) {
      total += d.price * (item.quantity || 1);
      orderItems.push({ dish: d, quantity: item.quantity || 1, price: d.price, notes: item.notes });
    }
  });
  const tid = data.tableId;
  const table = DB.tables[tid] || { tableNumber: '?' };
  DB.orders[oid] = {
    id: oid, status: 'PENDING', totalAmount: total, notes: data.notes,
    tableId: tid, restaurantId: data.restaurantId, table, items: orderItems, createdAt: Date.now(),
  };
  res.json(DB.orders[oid]);
});

app.get('/api/v1/orders/:id', (req, res) => {
  const o = DB.orders[req.params.id];
  res.status(o ? 200 : 404).json(o || { error: 'Not found' });
});

app.get('/api/v1/orders/restaurant/:id', (req, res) => {
  res.json(Object.values(DB.orders).filter(o => o.restaurantId === req.params.id));
});

app.patch('/api/v1/orders/:id/status', (req, res) => {
  const o = DB.orders[req.params.id];
  if (o) {
    o.status = req.body.status || o.status;
    res.json(o);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

// Static files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'landing-page', 'index.html'));
});

app.get('/menu/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'customer-menu', 'demo.html'));
});

app.get('/dish/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'customer-menu', 'demo.html'));
});

app.get('/ar/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'customer-menu', 'index.html'));
});

app.get('/cart', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'customer-menu', 'demo.html'));
});

app.get('/order-status/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'customer-menu', 'demo.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'admin-dashboard', 'demo.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'admin-dashboard', 'demo.html'));
});

app.get('/dishes', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'admin-dashboard', 'demo.html'));
});

app.get('/categories', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'admin-dashboard', 'demo.html'));
});

app.get('/orders', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'admin-dashboard', 'demo.html'));
});

app.get('/qr', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'admin-dashboard', 'demo.html'));
});

app.get('/food-analyzer', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'food-analyzer', 'index.html'));
});

app.get('/ar-demo', (req, res) => {
  res.sendFile(path.join(__dirname, 'apps', 'customer-menu', 'ar-demo.html'));
});

app.use(express.static(__dirname));

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.path });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, '0.0.0.0', () => {
  console.log('🍽️ ═══════════════════════════════════════');
  console.log('🍽️    تجلبري - Server Running');
  console.log('🍽️ ═══════════════════════════════════════');
  console.log('');
  console.log('📍 URLs:');
  console.log('  🏠 Landing:     http://localhost:' + PORT);
  console.log('  📱 Menu:        http://localhost:' + PORT + '/menu/' + REST_ID);
  console.log('  🖥️  Dashboard:   http://localhost:' + PORT + '/login');
  console.log('  🤖 AI Analyzer: http://localhost:' + PORT + '/food-analyzer');
  console.log('  📊 API Health:  http://localhost:' + PORT + '/health');
  console.log('');
  console.log('🔑 Demo Login:');
  console.log('  Email:    demo@tajlbari.com');
  console.log('  Password: password123');
  console.log('');
  console.log('✅ Server ready on port ' + PORT);
  console.log('');
});
