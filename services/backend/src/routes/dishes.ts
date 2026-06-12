import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

const dishSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  size: z.string().optional(),
  calories: z.number().optional(),
  ingredients: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  model3dUrl: z.string().optional(),
  arEnabled: z.boolean().optional(),
  categoryId: z.string().uuid(),
  restaurantId: z.string().uuid(),
});

router.get('/restaurant/:restaurantId', async (req, res, next) => {
  try {
    const dishes = await prisma.dish.findMany({
      where: { restaurantId: req.params.restaurantId, isActive: true },
      include: { category: true },
    });
    res.json(dishes);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const dish = await prisma.dish.findUnique({ where: { id: req.params.id } });
    if (!dish) return res.status(404).json({ error: 'Not found' });
    res.json(dish);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const data = dishSchema.parse(req.body);
    const dish = await prisma.dish.create({ data });
    res.json(dish);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const data = dishSchema.partial().parse(req.body);
    const dish = await prisma.dish.update({ where: { id: req.params.id }, data });
    res.json(dish);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.dish.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

export default router;
