import {
  SYSTEM_LAYOUT,
  type EquipmentSlot,
  type InventoryItem,
  type ItemType,
  type PanelVariant,
} from "@arise/shared";

export const INVENTORY_TABS = ["ALL", "EQUIPMENT", "CONSUMABLES", "MATERIALS", "QUEST"] as const;

export type InventoryTab = (typeof INVENTORY_TABS)[number];

const TAB_ITEM_TYPES: Record<Exclude<InventoryTab, "ALL">, ReadonlyArray<ItemType>> = {
  EQUIPMENT: ["DAGGER", "ARMOR"],
  CONSUMABLES: ["POTION", "CONSUMABLE"],
  MATERIALS: ["MATERIAL", "RUNE_STONE"],
  QUEST: ["KEY"],
};

/** Filters inventory items by the selected English Inventory tab. */
export function filterInventoryItems(
  items: ReadonlyArray<InventoryItem>,
  tab: InventoryTab,
): InventoryItem[] {
  if (tab === "ALL") {
    return [...items];
  }
  const allowedTypes = TAB_ITEM_TYPES[tab];
  return items.filter((item) => allowedTypes.includes(item.type));
}

/**
 * Pads inventory items into an 8-column matrix with at least 32 slots (`4 x 8`).
 */
export function buildInventoryGrid(
  items: ReadonlyArray<InventoryItem>,
  minSlots: number = SYSTEM_LAYOUT.inventoryColumns * 4,
): Array<InventoryItem | null> {
  const cols = SYSTEM_LAYOUT.inventoryColumns;
  const totalSlots = Math.max(minSlots, Math.ceil(items.length / cols) * cols);

  return Array.from({ length: totalSlots }, (_, idx) => items[idx] ?? null);
}

/**
 * Chooses EMERALD card theme for S-Rank gear & Rune Stones (`205227.png` / `205404.png`)
 * and BLUE card theme for standard items (`202233.png` / `202828.png`).
 */
export function getInspectionCardVariant(
  item: Pick<InventoryItem, "itemClass" | "type">,
): PanelVariant {
  if (item.itemClass === "S" || item.type === "RUNE_STONE") {
    return "EMERALD";
  }
  return "BLUE";
}

/** Maps an equippable item to its default EquipmentSlot, or null if non-equippable. */
export function resolveDefaultEquipSlot(
  item: Pick<InventoryItem, "type" | "name">,
): EquipmentSlot | null {
  if (item.type === "DAGGER") {
    return "WEAPON_MAIN";
  }
  if (item.type === "ARMOR") {
    const upper = item.name.toUpperCase();
    if (upper.includes("HELMET") || upper.includes("HELM")) {
      return "HELMET";
    }
    if (upper.includes("GAUNTLET") || upper.includes("GLOVE")) {
      return "GAUNTLETS";
    }
    if (upper.includes("BOOT") || upper.includes("GREAVE")) {
      return "BOOTS";
    }
    if (upper.includes("NECK") || upper.includes("AMULET")) {
      return "NECKLACE";
    }
    if (upper.includes("RING")) {
      return "RING";
    }
    return "ARMOR";
  }
  return null;
}
