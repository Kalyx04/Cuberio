import mongoose, { Schema } from 'mongoose';

const objectSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['TABLE', 'WALL', 'DOOR', 'WINDOW', 'ZONE'],
      required: true,
    },
    variant: String,
    assetId: String,
    name: { type: String, required: true },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    rotation: { type: Number, default: 0 },
    fill: { type: String, default: '#e6ded1' },
    entityId: String,
    tableNumber: String,
    capacity: Number,
    shape: { type: String, enum: ['ROUND', 'SQUARE', 'RECTANGLE'] },
    locked: { type: Boolean, default: false },
  },
  { _id: false },
);
const layoutSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    objects: { type: [objectSchema], default: [] },
    status: { type: String, enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT' },
    revision: { type: Number, default: 1 },
  },
  { timestamps: true },
);
export const Layout = mongoose.model('Layout', layoutSchema);
