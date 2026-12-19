import type { EquipmentSlot } from "@arise/shared";
import { Types } from "mongoose";
import {
  InventoryItemModel,
  SkillModel,
  type InventoryItemDocument,
  type SkillDocument,
} from "@/models";

/** Lists all Passive and Active skills owned by a player. */
export async function findSkillsByUserId(userId: string): Promise<SkillDocument[]> {
  return SkillModel.find({ userId }).sort({ type: 1, level: -1, name: 1 });
}

/** Lists all inventory items owned by a player. */
export async function findInventoryByUserId(userId: string): Promise<InventoryItemDocument[]> {
  return InventoryItemModel.find({ userId }).sort({ equippedSlot: -1, createdAt: -1 });
}

/** Finds a single inventory item owned by the given user. */
export async function findInventoryItemForUser(
  itemId: string,
  userId: string,
): Promise<InventoryItemDocument | null> {
  if (!Types.ObjectId.isValid(itemId)) {
    return null;
  }
  return InventoryItemModel.findOne({ _id: itemId, userId });
}

/** Unequips any item currently occupying the target equipment slot for a user. */
export async function unequipSlotForUser(userId: string, slot: EquipmentSlot): Promise<void> {
  await InventoryItemModel.updateMany(
    { userId, equippedSlot: slot },
    { $set: { equippedSlot: null } },
  );
}

/** Updates an item's equipped slot (or null to unequip). */
export async function setItemEquippedSlot(
  itemId: string,
  userId: string,
  slot: EquipmentSlot | null,
): Promise<InventoryItemDocument | null> {
  return InventoryItemModel.findOneAndUpdate(
    { _id: itemId, userId },
    { $set: { equippedSlot: slot } },
    { new: true },
  );
}
