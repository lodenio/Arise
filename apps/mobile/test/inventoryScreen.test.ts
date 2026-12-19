import type { InventoryItem } from "@arise/shared";
import { describe, expect, it } from "vitest";
import {
  INVENTORY_TABS,
  buildInventoryGrid,
  filterInventoryItems,
  getInspectionCardVariant,
  resolveDefaultEquipSlot,
} from "../src/features/inventory/inventoryUtils";

const SAMPLE_ITEMS: InventoryItem[] = [
  {
    id: "1",
    name: "RASAKA'S FANG",
    itemClass: "C",
    type: "DAGGER",
    attackBonus: 25,
    description: "Venom dagger.",
    effects: [],
    quantity: 1,
    equippedSlot: null,
  },
  {
    id: "2",
    name: "RED KNIGHT'S HELMET",
    itemClass: "S",
    type: "ARMOR",
    damageReductionPercent: 15,
    description: "High-rank helmet.",
    effects: [],
    quantity: 1,
    equippedSlot: "HELMET",
  },
  {
    id: "3",
    name: "RASAKA'S VENOM",
    itemClass: "A",
    type: "POTION",
    description: "Purified venom.",
    effects: [],
    quantity: 1,
    equippedSlot: null,
  },
  {
    id: "4",
    name: "DOMINATOR'S TOUCH",
    itemClass: "A",
    type: "RUNE_STONE",
    description: "Break to learn skill.",
    effects: [],
    quantity: 1,
    equippedSlot: null,
  },
  {
    id: "5",
    name: "DUNGEON KEY",
    itemClass: "E",
    type: "KEY",
    description: "Instant dungeon key.",
    effects: [],
    quantity: 1,
    equippedSlot: null,
  },
];

describe("Inventory grid & inspection helpers", () => {
  it("filters items across English category tabs", () => {
    expect(INVENTORY_TABS).toEqual(["ALL", "EQUIPMENT", "CONSUMABLES", "MATERIALS", "QUEST"]);
    expect(filterInventoryItems(SAMPLE_ITEMS, "ALL")).toHaveLength(5);
    expect(filterInventoryItems(SAMPLE_ITEMS, "EQUIPMENT").map((i) => i.id)).toEqual(["1", "2"]);
    expect(filterInventoryItems(SAMPLE_ITEMS, "CONSUMABLES").map((i) => i.id)).toEqual(["3"]);
    expect(filterInventoryItems(SAMPLE_ITEMS, "MATERIALS").map((i) => i.id)).toEqual(["4"]);
    expect(filterInventoryItems(SAMPLE_ITEMS, "QUEST").map((i) => i.id)).toEqual(["5"]);
  });

  it("pads inventory items to an 8-column matrix of at least 32 slots", () => {
    const grid = buildInventoryGrid(SAMPLE_ITEMS);
    expect(grid).toHaveLength(32);
    expect(grid[0]?.name).toBe("RASAKA'S FANG");
    expect(grid[5]).toBeNull();
  });

  it("selects EMERALD for S-rank / Rune Stones, BLUE otherwise, and resolves equip slots", () => {
    expect(getInspectionCardVariant(SAMPLE_ITEMS[0]!)).toBe("BLUE");
    expect(getInspectionCardVariant(SAMPLE_ITEMS[1]!)).toBe("EMERALD");
    expect(getInspectionCardVariant(SAMPLE_ITEMS[3]!)).toBe("EMERALD");

    expect(resolveDefaultEquipSlot(SAMPLE_ITEMS[0]!)).toBe("WEAPON_MAIN");
    expect(resolveDefaultEquipSlot(SAMPLE_ITEMS[1]!)).toBe("HELMET");
    expect(resolveDefaultEquipSlot(SAMPLE_ITEMS[2]!)).toBeNull();
  });
});
