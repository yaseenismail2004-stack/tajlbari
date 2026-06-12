import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

const orderSchema = z.object({
  tableId: z.string().uuid(),
  restaurantId: z.string().uuid(),
  items: z.array(z.object({
    dishId: z.string().uuid(),
    quantity: z.number().min(1),
    notes: z.string().optional(),
  })),
  notes: z.string().optional(),
});

router.get('/restaurant/:restaurantId', async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { restaurantId: req.params.restaurantId },
      include: { items: { include: { dish: true } }, table: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (err) { next(err); }
});

router.get('/table/:tableId', async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { tableId: req.params.tableId },
      include: { items: { include: { dish: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (err) { next(err); }
});

// Get single order by ID
router.get('/:id', async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: { include: { dish: true } }, table: true },
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const data = orderSchema.parse(req.body);
    let total = 0;
    const items = [];
    for (const item of data.items) {
      const dish = await prisma.dish.findUnique({ where: { id: item.dishId } });
      if (!dish) return res.status(400).json({ error: `Dish ${item.dishId} not found` });
      total += Number(dish.price) * item.quantity;
      items.push({ ...item, price: dish.price });
    }
    const order = await prisma.order.create({
      data: {
        tableId: data.tableId,
        restaurantId: data.restaurantId,
        notes: data.notes,
        totalAmount: total,
        items: { create: items },
      },
      include: { items: { include: { dish: true } }, table: true },
    });
    res.json(order);
  } catch (err) { next(err); }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const schema = z.object({ status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED']) });
    const { status } = schema.parse(req.body);
    const order = await prisma.order.update({ where: { id: req.params.id }, data: { status } });
    res.json(order);
  } catch (err) { next(err); }
});

export default router;