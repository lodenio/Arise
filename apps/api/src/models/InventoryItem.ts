import {
  EquipmentSlotSchema,
  ItemClassSchema,
  ItemTypeSchema,
  type EquipmentSlot,
  type InventoryItem,
  type ItemClass,
  type ItemEffect,
  type ItemType,
  type Stats,
} from "@arise/shared";
import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface InventoryItemDocument extends Document {
  userId: Types.ObjectId;
  itemKey: string;
  name: string;
  itemClass: ItemClass;
  type: ItemType;
  attackBonus?: number;
  damageReductionPercent?: number;
  statBonuses?: Partial<Stats>;
  description: string;
  effects: ItemEffect[];
  quantity: number;
  equippedSlot: EquipmentSlot | null;
  createdAt: Date;
  updatedAt: Date;
}

const ItemEffectSubSchema = new Schema<ItemEffect>(
  {
    name: { type: String, required: true, maxlength: 80 },
    description: { type: String, required: true, maxlength: 240 },
    isDebuff: { type: Boolean, required: true, default: false },
  },
  { _id: false },
);

const StatBonusesSubSchema = new Schema<Partial<Stats>>(
  {
    strength: { type: Number, min: 0, max: 9999 },
    vitality: { type: Number, min: 0, max: 9999 },
    agility: { type: Number, min: 0, max: 9999 },
    intelligence: { type: Number, min: 0, max: 9999 },
    sense: { type: Number, min: 0, max: 9999 },
  },
  { _id: false },
);

const InventoryItemSchema = new Schema<InventoryItemDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    itemKey: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    itemClass: {
      type: String,
      required: true,
      enum: ItemClassSchema.options,
    },
    type: {
      type: String,
      required: true,
      enum: ItemTypeSchema.options,
    },
    attackBonus: { type: Number, min: 0 },
    damageReductionPercent: { type: Number, min: 0, max: 100 },
    statBonuses: { type: StatBonusesSubSchema, default: undefined },
    description: { type: String, required: true, maxlength: 500 },
    effects: { type: [ItemEffectSubSchema], required: true, default: [] },
    quantity: { type: Number, required: true, default: 1, min: 1, max: 9999 },
    equippedSlot: {
      type: String,
      enum: EquipmentSlotSchema.options,
      default: null,
    },
  },
  { timestamps: true },
);

InventoryItemSchema.index({ userId: 1, equippedSlot: 1 });
InventoryItemSchema.index({ userId: 1, itemClass: 1 });

/** Maps a Mongoose InventoryItem document into the shared InventoryItem DTO contract. */
export function toInventoryItemDTO(doc: InventoryItemDocument): InventoryItem {
  const bonuses: Partial<Stats> | undefined = doc.statBonuses
    ? {
        ...(doc.statBonuses.strength !== undefined ? { strength: doc.statBonuses.strength } : {}),
        ...(doc.statBonuses.vitality !== undefined ? { vitality: doc.statBonuses.vitality } : {}),
        ...(doc.statBonuses.agility !== undefined ? { agility: doc.statBonuses.agility } : {}),
        ...(doc.statBonuses.intelligence !== undefined
          ? { intelligence: doc.statBonuses.intelligence }
          : {}),
        ...(doc.statBonuses.sense !== undefined ? { sense: doc.statBonuses.sense } : {}),
      }
    : undefined;

  return {
    id: String(doc._id),
    name: doc.name,
    itemClass: doc.itemClass,
    type: doc.type,
    ...(doc.attackBonus !== undefined ? { attackBonus: doc.attackBonus } : {}),
    ...(doc.damageReductionPercent !== undefined
      ? { damageReductionPercent: doc.damageReductionPercent }
      : {}),
    ...(bonuses && Object.keys(bonuses).length > 0 ? { statBonuses: bonuses } : {}),
    description: doc.description,
    effects: doc.effects.map((effect) => ({
      name: effect.name,
      description: effect.description,
      isDebuff: effect.isDebuff,
    })),
    quantity: doc.quantity,
    equippedSlot: doc.equippedSlot,
  };
}

export const InventoryItemModel: Model<InventoryItemDocument> =
  (mongoose.models.InventoryItem as Model<InventoryItemDocument> | undefined) ??
  mongoose.model<InventoryItemDocument>("InventoryItem", InventoryItemSchema);
