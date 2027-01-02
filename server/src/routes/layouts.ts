import { Router } from 'express';
import { layoutSchema } from '../../../shared/layout.js';
import { Layout } from '../models/Layout.js';

export const layoutsRouter = Router();
layoutsRouter.get('/', async (req, res, next) => {
  try {
    res.json(await Layout.find({ ownerId: req.userId }).sort({ updatedAt: -1 }).lean());
  } catch (error) {
    next(error);
  }
});
layoutsRouter.get('/:id', async (req, res, next) => {
  try {
    const item = await Layout.findOne({ _id: req.params.id, ownerId: req.userId }).lean();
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
    const item = await Layout.create({ ...parsed.data, ownerId: req.userId });
    return res.status(201).json(item);
  } catch (error) {
    next(error);
  }
});
layoutsRouter.put('/:id', async (req, res, next) => {
  try {
    const expectedRevision = req.body?.expectedRevision;
    if (!Number.isInteger(expectedRevision) || expectedRevision < 1)
      return res.status(400).json({ error: 'expectedRevision is required' });
    const { expectedRevision: _ignored, ...payload } = req.body;
    const parsed = layoutSchema.safeParse(payload);
    if (!parsed.success)
      return res
        .status(400)
        .json({ error: 'Invalid layout', details: parsed.error.flatten() });
    const item = await Layout.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.userId, revision: expectedRevision },
      { $set: parsed.data, $inc: { revision: 1 } },
      { new: true, runValidators: true },
    );
    if (!item) {
      const exists = await Layout.exists({ _id: req.params.id, ownerId: req.userId });
      if (exists)
        return res.status(409).json({ error: 'Layout revision conflict' });
      return res.status(404).json({ error: 'Layout not found' });
    }
    if (item.revision !== expectedRevision + 1) {
      return res.status(409).json({ error: 'Layout revision conflict' });
    }
    return res.json(item);
  } catch (error) {
    next(error);
  }
});
