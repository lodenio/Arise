import type {
  EquipInventoryItemInput,
  EquipmentSlot,
  InventoryItem,
  ItemType,
  Skill,
} from "@arise/shared";
import { ApiHttpError } from "@/lib/apiResponse";
import { connectToDatabase } from "@/lib/db";
import { toInventoryItemDTO, toSkillDTO } from "@/models";
import {
  findInventoryByUserId,
  findInventoryItemForUser,
  findSkillsByUserId,
  setItemEquippedSlot,
  unequipSlotForUser,
} from "@/repositories/skillsInventoryRepository";
import { findPlayerProfileByUserId } from "@/repositories/userRepository";

const EQUIPPABLE_SLOTS_BY_TYPE: Partial<Record<ItemType, ReadonlyArray<EquipmentSlot>>> = {
  DAGGER: ["WEAPON_MAIN", "WEAPON_SUB"],
  ARMOR: ["HELMET", "ARMOR", "GAUNTLETS", "BOOTS", "NECKLACE", "RING"],
};

/** Returns the authenticated player's Passive and Active skills. */
export async function getPlayerSkills(userId: string): Promise<{ skills: Skill[] }> {
  await connectToDatabase();
  const docs = await findSkillsByUserId(userId);
  return { skills: docs.map(toSkillDTO) };
}

/** Returns the authenticated player's Inventory items and Gold balance. */
export async function getPlayerInventory(
  userId: string,
): Promise<{ gold: number; items: InventoryItem[] }> {
  await connectToDatabase();
  const [profile, docs] = await Promise.all([
    findPlayerProfileByUserId(userId),
    findInventoryByUserId(userId),
  ]);

  if (!profile) {
    throw new ApiHttpError("PROFILE_NOT_FOUND", "Player profile not found.", 404);
  }

  return {
    gold: profile.gold,
    items: docs.map(toInventoryItemDTO),
  };
}

/** Equips or unequips an inventory item, automatically swapping slot occupants. */
export async function equipPlayerItem(
  userId: string,
  input: EquipInventoryItemInput,
): Promise<{ items: InventoryItem[]; equippedItem: InventoryItem }> {
  await connectToDatabase();

  const item = await findInventoryItemForUser(input.itemId, userId);
  if (!item) {
    throw new ApiHttpError("ITEM_NOT_FOUND", "Inventory item not found.", 404);
  }

  if (input.slot !== null) {
    const allowedSlots = EQUIPPABLE_SLOTS_BY_TYPE[item.type];
    if (!allowedSlots) {
      throw new ApiHttpError("ITEM_NOT_EQUIPPABLE", "This item type cannot be equipped.", 400);
    }
    if (!allowedSlots.includes(input.slot)) {
      throw new ApiHttpError(
        "INVALID_EQUIPMENT_SLOT",
        `Item type ${item.type} cannot be equipped in slot ${input.slot}.`,
        400,
      );
    }
    await unequipSlotForUser(userId, input.slot);
  }

  const updated = await setItemEquippedSlot(input.itemId, userId, input.slot);
  if (!updated) {
    throw new ApiHttpError("ITEM_NOT_FOUND", "Inventory item not found.", 404);
  }

  const allItems = await findInventoryByUserId(userId);
  return {
    items: allItems.map(toInventoryItemDTO),
    equippedItem: toInventoryItemDTO(updated),
  };
}
