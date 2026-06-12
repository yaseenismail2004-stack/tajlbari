const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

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
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=http://localhost:8080/menu/${restId}?table=${tid}`,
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

function serveStaticFile(filePath, res) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
    '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
    '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  };
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType, 'Access-Control-Allow-Origin': '*' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API routes
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }));
    return;
  }

  if (pathname === '/api/v1/auth/register' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body || '{}');
      const uid = uuid();
      DB.users[uid] = { id: uid, email: data.email, name: data.name, role: data.role || 'RESTAURANT_OWNER' };
      const token = uuid();
      DB.tokens[token] = uid;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ token, user: DB.users[uid] }));
    });
    return;
  }

  if (pathname === '/api/v1/auth/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body || '{}');
      const user = Object.values(DB.users).find(u => u.email === data.email);
      if (user) {
        const token = uuid();
        DB.tokens[token] = user.id;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ token, user }));
      } else {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid credentials' }));
      }
    });
    return;
  }

  if (pathname === '/api/v1/auth/me' && req.method === 'GET') {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const uid = DB.tokens[token];
    const user = DB.users[uid];
    if (user) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ...user, restaurant: getRestaurant(REST_ID) }));
    } else {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'No token' }));
    }
    return;
  }

  if (pathname === '/api/v1/restaurants' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([getRestaurant(REST_ID)]));
    return;
  }

  if (pathname.startsWith('/api/v1/restaurants/') && req.method === 'GET') {
    const rid = pathname.split('/').pop();
    const r = getRestaurant(rid);
    res.writeHead(r ? 200 : 404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(r || { error: 'Not found' }));
    return;
  }

  if (pathname.startsWith('/api/v1/dishes/restaurant/') && req.method === 'GET') {
    const rid = pathname.split('/').pop();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(getDishesByRestaurant(rid)));
    return;
  }

  if (pathname.startsWith('/api/v1/dishes/') && req.method === 'GET') {
    const did = pathname.split('/').pop();
    const d = DB.dishes[did];
    res.writeHead(d ? 200 : 404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(d || { error: 'Not found' }));
    return;
  }

  if (pathname.startsWith('/api/v1/categories/restaurant/') && req.method === 'GET') {
    const rid = pathname.split('/').pop();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(getCategoriesByRestaurant(rid)));
    return;
  }

  if (pathname.startsWith('/api/v1/tables/restaurant/') && req.method === 'GET') {
    const rid = pathname.split('/').pop();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(Object.values(DB.tables).filter(t => t.restaurantId === rid)));
    return;
  }

  if (pathname === '/api/v1/orders' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body || '{}');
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
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(DB.orders[oid]));
    });
    return;
  }

  if (pathname.startsWith('/api/v1/orders/') && req.method === 'GET') {
    const oid = pathname.split('/').pop();
    const o = DB.orders[oid];
    res.writeHead(o ? 200 : 404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(o || { error: 'Not found' }));
    return;
  }

  if (pathname.startsWith('/api/v1/orders/restaurant/') && req.method === 'GET') {
    const rid = pathname.split('/').pop();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(Object.values(DB.orders).filter(o => o.restaurantId === rid)));
    return;
  }

  if (pathname.includes('/orders/') && pathname.includes('/status') && req.method === 'PATCH') {
    const parts = pathname.split('/');
    const oid = parts[parts.indexOf('orders') + 1];
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body || '{}');
      const o = DB.orders[oid];
      if (o) {
        o.status = data.status || o.status;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(o));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found' }));
      }
    });
    return;
  }

  // Static files for frontend
  if (pathname === '/' || pathname === '/index.html') {
    serveStaticFile(path.join(__dirname, 'apps', 'landing-page', 'index.html'), res);
    return;
  }

  if (pathname.startsWith('/menu/')) {
    serveStaticFile(path.join(__dirname, 'apps', 'customer-menu', 'demo.html'), res);
    return;
  }

  if (pathname.startsWith('/dish/')) {
    serveStaticFile(path.join(__dirname, 'apps', 'customer-menu', 'demo.html'), res);
    return;
  }

  if (pathname.startsWith('/ar/')) {
    serveStaticFile(path.join(__dirname, 'apps', 'customer-menu', 'index.html'), res);
    return;
  }

  if (pathname.startsWith('/cart')) {
    serveStaticFile(path.join(__dirname, 'apps', 'customer-menu', 'demo.html'), res);
    return;
  }

  if (pathname.startsWith('/order-status/')) {
    serveStaticFile(path.join(__dirname, 'apps', 'customer-menu', 'demo.html'), res);
    return;
  }

  if (pathname.startsWith('/dashboard') || pathname.startsWith('/login') || 
      pathname.startsWith('/dishes') || pathname.startsWith('/categories') || 
      pathname.startsWith('/orders') || pathname.startsWith('/qr')) {
    serveStaticFile(path.join(__dirname, 'apps', 'admin-dashboard', 'demo.html'), res);
    return;
  }

  if (pathname.startsWith('/food-analyzer') || pathname.startsWith('/analyze')) {
    serveStaticFile(path.join(__dirname, 'apps', 'food-analyzer', 'index.html'), res);
    return;
  }

  if (pathname.startsWith('/ar-demo')) {
    serveStaticFile(path.join(__dirname, 'apps', 'customer-menu', 'ar-demo.html'), res);
    return;
  }

  // Serve static assets
  const filePath = path.join(__dirname, pathname.replace(/^\//, ''));
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    serveStaticFile(filePath, res);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found', path: pathname }));
});

const PORT = process.env.PORT || 8080;
const HOST = process.env.RENDER_EXTERNAL_URL || ('http://localhost:' + PORT);
server.listen(PORT, '0.0.0.0', () => {
  console.log('🍽️ ═══════════════════════════════════════');
  console.log('🍽️    تجلبري - Server Running');
  console.log('🍽️ ═══════════════════════════════════════');
  console.log('');
  console.log('📍 URLs:');
  console.log('  🏠 Landing:     ' + HOST);
  console.log('  📱 Menu:        ' + HOST + '/menu/' + REST_ID);
  console.log('  🖥️  Dashboard:   ' + HOST + '/login');
  console.log('  🥽 AR Demo:      ' + HOST + '/ar-poc/index.html');
  console.log('  🤖 AI Analyzer: ' + HOST + '/food-analyzer');
  console.log('  📊 API Health:  ' + HOST + '/health');
  console.log('');
  console.log('🔑 Demo Login:');
  console.log('  Email:    demo@tajlbari.com');
  console.log('  Password: password123');
  console.log('');
  console.log('✅ Server ready on port ' + PORT);
  console.log('');
});
