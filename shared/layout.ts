import { z } from 'zod';

export const tableShapeSchema = z.enum(['ROUND', 'SQUARE', 'RECTANGLE']);
export const canvasObjectSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['TABLE', 'WALL', 'DOOR', 'WINDOW', 'ZONE']),
  variant: z.string().optional(),
  assetId: z.string().optional(),
  assetPreviewUrl: z.string().url().optional(),
  assetSource: z.enum(['POLYHAVEN', 'KENNEY', 'QUATERNIUS']).optional(),
  name: z.string().min(1),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number().finite().default(0),
  fill: z.string().default('#e6ded1'),
  entityId: z.string().optional(),
  tableNumber: z.string().optional(),
  capacity: z.number().int().min(1).max(30).optional(),
  shape: tableShapeSchema.optional(),
  locked: z.boolean().default(false),
});
export const layoutSchema = z.object({
  name: z.string().min(1).max(100),
  width: z.number().positive().max(10000),
  height: z.number().positive().max(10000),
  objects: z.array(canvasObjectSchema).max(1000),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
});
export type CanvasObject = z.infer<typeof canvasObjectSchema>;
export type LayoutDocument = z.infer<typeof layoutSchema>;
