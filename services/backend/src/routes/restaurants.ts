import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

const createSchema = z.object({
  name: z.string().min(1),
  logoUrl: z.string().optional(),
  brandColors: z.record(z.string()).optional(),
  description: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
});

router.get('/', async (req, res, next) => {
  try {
    const restaurants = await prisma.restaurant.findMany({ include: { categories: true, dishes: true } });
    res.json(restaurants);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: req.params.id },
      include: { categories: { include: { dishes: true } }, tables: true },
    });
    if (!restaurant) return res.status(404).json({ error: 'Not found' });
    res.json(restaurant);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const restaurant = await prisma.restaurant.create({
      data: { ...data, trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
    });
    res.json(restaurant);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const data = createSchema.partial().parse(req.body);
    const restaurant = await prisma.restaurant.update({ where: { id: req.params.id }, data });
    res.json(restaurant);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.restaurant.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

export default router;
