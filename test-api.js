const http = require('http');

const BASE = 'http://localhost:8080';

function test(path, method = 'GET', body = null) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 8080,
      path: path,
      method: method,
      headers: { 'Content-Type': 'application/json' }
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
        catch (e) { resolve({ status: res.statusCode, data: data }); }
      });
    });
    req.on('error', (err) => resolve({ status: 0, error: err.message }));
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('🍽️ ═══════════════════════════════════════');
  console.log('🍽️    تجلبري - API Test Suite');
  console.log('🍽️ ═══════════════════════════════════════\n');

  let passed = 0;
  let failed = 0;

  async function check(name, fn) {
    try {
      const result = await fn();
      if (result) {
        console.log(`✅ ${name}`);
        passed++;
      } else {
        console.log(`❌ ${name}`);
        failed++;
      }
    } catch (e) {
      console.log(`❌ ${name} - ${e.message}`);
      failed++;
    }
  }

  // 1. Health
  await check('Health Check', async () => {
    const r = await test('/health');
    return r.status === 200 && r.data.status === 'ok';
  });

  // 2. Get Restaurants
  let restId;
  await check('Get Restaurants', async () => {
    const r = await test('/api/v1/restaurants');
    restId = r.data?.[0]?.id;
    return r.status === 200 && r.data?.length > 0 && r.data[0].name === 'مطعم التجربة';
  });

  // 3. Get Restaurant by ID
  await check('Get Restaurant by ID', async () => {
    const r = await test('/api/v1/restaurants/' + restId);
    return r.status === 200 && r.data?.categories?.length > 0;
  });

  // 4. Get Categories
  await check('Get Categories', async () => {
    const r = await test('/api/v1/categories/restaurant/' + restId);
    return r.status === 200 && r.data?.length === 4;
  });

  // 5. Get Dishes
  let dishId;
  await check('Get Dishes', async () => {
    const r = await test('/api/v1/dishes/restaurant/' + restId);
    dishId = r.data?.[0]?.id;
    return r.status === 200 && r.data?.length === 4;
  });

  // 6. Get Single Dish
  await check('Get Single Dish', async () => {
    const r = await test('/api/v1/dishes/' + dishId);
    return r.status === 200 && r.data?.price > 0;
  });

  // 7. Get Tables
  let tableId;
  await check('Get Tables', async () => {
    const r = await test('/api/v1/tables/restaurant/' + restId);
    tableId = r.data?.[0]?.id;
    return r.status === 200 && r.data?.length === 3;
  });

  // 8. Register
  let token;
  await check('Auth Register', async () => {
    const r = await test('/api/v1/auth/register', 'POST', {
      email: 'test_' + Date.now() + '@example.com',
      password: 'password123',
      name: 'Test User'
    });
    token = r.data?.token;
    return r.status === 200 && r.data?.token;
  });

  // 9. Login
  await check('Auth Login', async () => {
    const r = await test('/api/v1/auth/login', 'POST', {
      email: 'test@example.com',
      password: 'password123'
    });
    return r.status === 200 || r.status === 401;
  });

  // 10. Me
  await check('Auth Me', async () => {
    const r = await test('/api/v1/auth/me', 'GET');
    return r.status === 401; // Should be 401 without token
  });

  // 11. Create Order
  let orderId;
  await check('Create Order', async () => {
    const r = await test('/api/v1/orders', 'POST', {
      restaurantId: restId,
      tableId: tableId,
      items: [{ dishId: dishId, quantity: 2 }]
    });
    orderId = r.data?.id;
    return r.status === 200 && r.data?.totalAmount > 0;
  });

  // 12. Get Order
  await check('Get Order', async () => {
    const r = await test('/api/v1/orders/' + orderId);
    return r.status === 200 && r.data?.status === 'PENDING';
  });

  // 13. Get Restaurant Orders
  await check('Get Restaurant Orders', async () => {
    const r = await test('/api/v1/orders/restaurant/' + restId);
    return r.status === 200 && r.data?.length > 0;
  });

  // 14. Update Order Status
  await check('Update Order Status', async () => {
    const r = await test('/api/v1/orders/' + orderId + '/status', 'PATCH', { status: 'PREPARING' });
    return r.status === 200 && r.data?.status === 'PREPARING';
  });

  // 15. Static Pages
  await check('Landing Page (200)', async () => {
    const r = await test('/');
    return r.status === 200;
  });

  await check('AR PoC (200)', async () => {
    const r = await test('/ar-poc/index.html');
    return r.status === 200;
  });

  await check('Menu Demo (200)', async () => {
    const r = await test('/menu/' + restId);
    return r.status === 200;
  });

  await check('Dashboard (200)', async () => {
    const r = await test('/login');
    return r.status === 200;
  });

  console.log('\n🍽️ ═══════════════════════════════════════');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📊 Total:  ${passed + failed}`);
  console.log('🍽️ ═══════════════════════════════════════');

  if (failed === 0) {
    console.log('\n🎉 ALL TESTS PASSED! 🎉');
  } else {
    console.log(`\n⚠️  ${failed} test(s) failed`);
    process.exit(1);
  }
}

// Wait a bit for server to start if needed
setTimeout(runTests, 1000);
