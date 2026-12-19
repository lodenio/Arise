import { z } from "zod";
import { StatsSchema } from "./stats";

/** Solo Leveling rank tiers used for items and challenges. */
export const ItemClassSchema = z.enum(["E", "D", "C", "B", "A", "S"]);

export type ItemClass = z.infer<typeof ItemClassSchema>;

/** Reward kinds shown in the Quest Rewards modal. */
export const RewardTypeSchema = z.enum([
  "STATUS_RECOVERY",
  "STAT_POINTS",
  "RANDOM_BOX",
  "EXPERIENCE",
  "SKILL",
]);

export type RewardType = z.infer<typeof RewardTypeSchema>;

export const QuestRewardOptionSchema = z.object({
  id: z.string().min(1),
  slotNumber: z.number().int().min(1).max(6),
  type: RewardTypeSchema,
  label: z.string().min(1).max(120),
  amount: z.number().int().min(0).optional(),
  skillId: z.string().min(1).optional(),
});

export type QuestRewardOption = z.infer<typeof QuestRewardOptionSchema>;

export const RewardDecisionSchema = z.enum(["ACCEPT", "REFUSE"]);

export type RewardDecision = z.infer<typeof RewardDecisionSchema>;

export const ClaimQuestRewardSchema = z.object({
  questId: z.string().min(1),
  rewardIds: z.array(z.string().min(1)).min(1),
  decision: RewardDecisionSchema,
});

export type ClaimQuestRewardInput = z.infer<typeof ClaimQuestRewardSchema>;

/** Skill classification matching the Skills window. */
export const SkillTypeSchema = z.enum(["PASSIVE", "ACTIVE"]);

export type SkillType = z.infer<typeof SkillTypeSchema>;

export const SkillSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  type: SkillTypeSchema,
  level: z.number().int().min(1).max(99),
  isMaxLevel: z.boolean(),
  manaCost: z.number().int().min(0).max(10000),
  description: z.array(z.string().min(1)),
  effects: z.array(z.string().min(1)),
});

export type Skill = z.infer<typeof SkillSchema>;

/** Eight character equipment slots surrounding the avatar on the wide Status window. */
export const EquipmentSlotSchema = z.enum([
  "HELMET",
  "ARMOR",
  "GAUNTLETS",
  "BOOTS",
  "WEAPON_MAIN",
  "WEAPON_SUB",
  "NECKLACE",
  "RING",
]);

export type EquipmentSlot = z.infer<typeof EquipmentSlotSchema>;

export const ItemTypeSchema = z.enum([
  "KEY",
  "POTION",
  "DAGGER",
  "ARMOR",
  "RUNE_STONE",
  "CONSUMABLE",
  "MATERIAL",
]);

export type ItemType = z.infer<typeof ItemTypeSchema>;

export const ItemEffectSchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().min(1).max(240),
  isDebuff: z.boolean(),
});

export type ItemEffect = z.infer<typeof ItemEffectSchema>;

export const InventoryItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(100),
  itemClass: ItemClassSchema,
  type: ItemTypeSchema,
  attackBonus: z.number().int().min(0).optional(),
  damageReductionPercent: z.number().int().min(0).max(100).optional(),
  statBonuses: StatsSchema.partial().optional(),
  description: z.string().min(1).max(500),
  effects: z.array(ItemEffectSchema),
  quantity: z.number().int().min(1).max(9999),
  equippedSlot: EquipmentSlotSchema.nullable(),
});

export type InventoryItem = z.infer<typeof InventoryItemSchema>;

export const EquipInventoryItemSchema = z.object({
  itemId: z.string().min(1),
  slot: EquipmentSlotSchema.nullable(),
});

export type EquipInventoryItemInput = z.infer<typeof EquipInventoryItemSchema>;
