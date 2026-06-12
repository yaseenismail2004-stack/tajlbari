import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create demo restaurant
  const restaurant = await prisma.restaurant.create({
    data: {
      name: 'مطعم التجربة',
      description: 'مطعم تجريبي لتجربة تجلبري',
      address: 'الرياض، السعودية',
      phone: '+966 50 000 0000',
      brandColors: { primary: '#FF6B35', secondary: '#2B2D42' },
      subscriptionPlan: 'PREMIUM',
      status: 'TRIAL',
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  });

  // Create demo user (note: use register API to create real users with proper bcrypt)
  // For demo purposes, the user should register via POST /api/v1/auth/register
  // Example: { email: "demo@tajlbari.com", password: "password123", name: "مدير المطعم" }

  // Create categories
  const categories = await prisma.$transaction([
    prisma.category.create({ data: { name: 'المقبلات', restaurantId: restaurant.id, sortOrder: 0 } }),
    prisma.category.create({ data: { name: 'الأطباق الرئيسية', restaurantId: restaurant.id, sortOrder: 1 } }),
    prisma.category.create({ data: { name: 'الحلويات', restaurantId: restaurant.id, sortOrder: 2 } }),
    prisma.category.create({ data: { name: 'المشروبات', restaurantId: restaurant.id, sortOrder: 3 } }),
  ]);

  // Create demo dishes
  await prisma.dish.createMany({
    data: [
      {
        name: 'بيتزا بيبروني',
        description: 'عجينة طازجة، صلصة مارينارا، جبنة موزاريلا، بيبروني إيطالي',
        price: 49.00,
        size: 'وسط',
        calories: 850,
        ingredients: ['عجينة', 'صلصة طماطم', 'موزاريلا', 'بيبروني'],
        images: ['https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400'],
        arEnabled: true,
        restaurantId: restaurant.id,
        categoryId: categories[1].id,
      },
      {
        name: 'برجر لحم أنغوس',
        description: 'لحم أنغوس 200غ، جبنة شيدر، خس، طماطم، صلصة خاصة',
        price: 59.00,
        size: '200غ',
        calories: 950,
        ingredients: ['لحم أنغوس', 'خبز بريوش', 'شيدر', 'خس', 'طماطم'],
        images: ['https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400'],
        arEnabled: true,
        restaurantId: restaurant.id,
        categoryId: categories[1].id,
      },
      {
        name: 'سلطة سيزر',
        description: 'خس رومين، دجاج مشوي، جبنة بارميزان، خبز محمص، صلصة سيزر',
        price: 39.00,
        size: 'كبير',
        calories: 450,
        ingredients: ['خس رومين', 'دجاج', 'بارميزان', 'خبز محمص'],
        images: ['https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400'],
        arEnabled: false,
        restaurantId: restaurant.id,
        categoryId: categories[0].id,
      },
      {
        name: 'تشيز كيك',
        description: 'تشيز كيك نيويورك مع صوص توت بري',
        price: 29.00,
        size: 'شريحة',
        calories: 420,
        ingredients: ['جبنة كريم', 'بسكويت', 'توت بري'],
        images: ['https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400'],
        arEnabled: false,
        restaurantId: restaurant.id,
        categoryId: categories[2].id,
      },
    ],
  });

  // Create tables
  await prisma.table.createMany({
    data: [
      { tableNumber: '1', restaurantId: restaurant.id },
      { tableNumber: '2', restaurantId: restaurant.id },
      { tableNumber: '3', restaurantId: restaurant.id },
    ],
  });

  console.log('✅ Seed completed!');
  console.log('Restaurant:', restaurant.id);
  console.log('Login: demo@tajlbari.com / password123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
