import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/restaurant/:restaurantId', async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { restaurantId: req.params.restaurantId },
      orderBy: { sortOrder: 'asc' },
      include: { dishes: { where: { isActive: true } } },
    });
    res.json(categories);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const schema = z.object({ name: z.string().min(1), restaurantId: z.string().uuid(), sortOrder: z.number().optional() });
    const data = schema.parse(req.body);
    const category = await prisma.category.create({ data });
    res.json(category);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const category = await prisma.category.update({ where: { id: req.params.id }, data: req.body });
    res.json(category);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.category.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

export default router;