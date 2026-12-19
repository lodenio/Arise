import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InventoryItemModel, PlayerProfileModel, SkillModel } from "../src/models";

vi.mock("@/lib/db", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/repositories/userRepository", () => ({
  findPlayerProfileByUserId: vi.fn(),
}));

vi.mock("@/repositories/skillsInventoryRepository", () => ({
  findSkillsByUserId: vi.fn(),
  findInventoryByUserId: vi.fn(),
  findInventoryItemForUser: vi.fn(),
  unequipSlotForUser: vi.fn(),
  setItemEquippedSlot: vi.fn(),
}));

import * as repo from "../src/repositories/skillsInventoryRepository";
import * as userRepo from "../src/repositories/userRepository";
import {
  equipPlayerItem,
  getPlayerInventory,
  getPlayerSkills,
} from "../src/services/skillsInventoryService";

describe("skillsInventoryService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists skills and inventory + gold cleanly", async () => {
    const userId = new mongoose.Types.ObjectId();

    vi.mocked(repo.findSkillsByUserId).mockResolvedValueOnce([
      new SkillModel({
        userId,
        skillKey: "muscularity",
        name: "MUSCULARITY",
        type: "PASSIVE",
        level: 1,
        manaCost: 0,
        description: ["Hypertrophy boost."],
        effects: ["+5% XP"],
      }),
    ]);

    const skillsRes = await getPlayerSkills(String(userId));
    expect(skillsRes.skills).toHaveLength(1);
    expect(skillsRes.skills[0]?.name).toBe("MUSCULARITY");

    vi.mocked(userRepo.findPlayerProfileByUserId).mockResolvedValueOnce(
      new PlayerProfileModel({ userId, name: "JinWoo", gold: 500 }),
    );
    vi.mocked(repo.findInventoryByUserId).mockResolvedValueOnce([
      new InventoryItemModel({
        userId,
        itemKey: "rasakas-fang",
        name: "RASAKA'S FANG",
        itemClass: "C",
        type: "DAGGER",
        attackBonus: 25,
        description: "Venom dagger.",
        effects: [],
      }),
    ]);

    const invRes = await getPlayerInventory(String(userId));
    expect(invRes.gold).toBe(500);
    expect(invRes.items[0]?.name).toBe("RASAKA'S FANG");
  });

  it("equips valid gear into compatible slots and rejects potions or wrong slots", async () => {
    const userId = String(new mongoose.Types.ObjectId());
    const dagger = new InventoryItemModel({
      userId: new mongoose.Types.ObjectId(userId),
      itemKey: "rasakas-fang",
      name: "RASAKA'S FANG",
      itemClass: "C",
      type: "DAGGER",
      attackBonus: 25,
      description: "Venom dagger.",
      effects: [],
    });
    const equippedDagger = new InventoryItemModel({
      ...dagger.toObject(),
      equippedSlot: "WEAPON_MAIN",
    });

    vi.mocked(repo.findInventoryItemForUser).mockResolvedValueOnce(dagger);
    vi.mocked(repo.setItemEquippedSlot).mockResolvedValueOnce(equippedDagger);
    vi.mocked(repo.findInventoryByUserId).mockResolvedValueOnce([equippedDagger]);

    const res = await equipPlayerItem(userId, {
      itemId: String(dagger._id),
      slot: "WEAPON_MAIN",
    });
    expect(repo.unequipSlotForUser).toHaveBeenCalledWith(userId, "WEAPON_MAIN");
    expect(res.equippedItem.equippedSlot).toBe("WEAPON_MAIN");

    // Wrong slot for dagger
    vi.mocked(repo.findInventoryItemForUser).mockResolvedValueOnce(dagger);
    await expect(
      equipPlayerItem(userId, { itemId: String(dagger._id), slot: "HELMET" }),
    ).rejects.toThrow("Item type DAGGER cannot be equipped in slot HELMET.");

    // Non-equippable potion
    const potion = new InventoryItemModel({
      userId: new mongoose.Types.ObjectId(userId),
      itemKey: "rasakas-venom",
      name: "RASAKA'S VENOM",
      itemClass: "A",
      type: "POTION",
      description: "Potion pouch.",
      effects: [],
    });
    vi.mocked(repo.findInventoryItemForUser).mockResolvedValueOnce(potion);
    await expect(
      equipPlayerItem(userId, { itemId: String(potion._id), slot: "HELMET" }),
    ).rejects.toThrow("This item type cannot be equipped.");
  });
});
