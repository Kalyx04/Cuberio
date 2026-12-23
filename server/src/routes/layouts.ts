import { Router } from 'express';
import { layoutSchema } from '../../../shared/layout.js';
import { Layout } from '../models/Layout.js';

export const layoutsRouter = Router();
layoutsRouter.get('/', async (_req, res, next) => {
  try {
    res.json(await Layout.find().sort({ updatedAt: -1 }).lean());
  } catch (error) {
    next(error);
  }
});
layoutsRouter.get('/:id', async (req, res, next) => {
  try {
    const item = await Layout.findById(req.params.id).lean();
    if (!item) return res.status(404).json({ error: 'Layout not found' });
    return res.json(item);
  } catch (error) {
    next(error);
  }
});
layoutsRouter.post('/', async (req, res, next) => {
  try {
    const parsed = layoutSchema.safeParse(req.body);
    if (!parsed.success)
      return res
        .status(400)
        .json({ error: 'Invalid layout', details: parsed.error.flatten() });
    const item = await Layout.create(parsed.data);
    return res.status(201).json(item);
  } catch (error) {
    next(error);
  }
});
layoutsRouter.put('/:id', async (req, res, next) => {
  try {
    const parsed = layoutSchema.safeParse(req.body);
    if (!parsed.success)
      return res
        .status(400)
        .json({ error: 'Invalid layout', details: parsed.error.flatten() });
    const item = await Layout.findByIdAndUpdate(
      req.params.id,
      { ...parsed.data, $inc: { revision: 1 } },
      { new: true, runValidators: true },
    );
    if (!item) return res.status(404).json({ error: 'Layout not found' });
    return res.json(item);
  } catch (error) {
    next(error);
  }
});
