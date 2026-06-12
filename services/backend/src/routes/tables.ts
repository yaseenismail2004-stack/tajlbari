import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import QRCode from 'qrcode';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/restaurant/:restaurantId', async (req, res, next) => {
  try {
    const tables = await prisma.table.findMany({ where: { restaurantId: req.params.restaurantId } });
    res.json(tables);
  } catch (err) { next(err); }
});

router.post('/generate', async (req, res, next) => {
  try {
    const schema = z.object({ restaurantId: z.string().uuid(), count: z.number().min(1).max(100) });
    const { restaurantId, count } = schema.parse(req.body);
    const baseUrl = process.env.FRONTEND_URL || 'https://tajlbari.com';
    const tables = [];
    for (let i = 1; i <= count; i++) {
      const table = await prisma.table.create({
        data: { tableNumber: `T${i}`, restaurantId },
      });
      const qrUrl = `${baseUrl}/menu/${restaurantId}?table=${table.id}`;
      const qrDataUrl = await QRCode.toDataURL(qrUrl, { width: 400, margin: 2 });
      const updated = await prisma.table.update({
        where: { id: table.id },
        data: { qrCodeUrl: qrDataUrl },
      });
      tables.push(updated);
    }
    res.json(tables);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.table.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

export default router;