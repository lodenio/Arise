import {
  HYPERTROPHY_DAILY_QUEST_EXERCISES,
  InventoryItemSchema,
  PlayerProfileSchema,
  QuestSchema,
  SkillSchema,
} from "@arise/shared";
import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import {
  InventoryItemModel,
  PlayerProfileModel,
  QuestModel,
  SkillModel,
  UserModel,
  WorkoutLogModel,
  toInventoryItemDTO,
  toPlayerProfileDTO,
  toQuestDTO,
  toSkillDTO,
} from "../src/models";

describe("Mongoose models & DTO mappers", () => {
  it("hides passwordHash on User schema selection and JSON serialization", () => {
    const user = new UserModel({
      email: "Player@Example.com",
      passwordHash: "$2b$12$hashedvalue",
    });

    expect(user.validateSync()).toBeUndefined();
    expect(user.email).toBe("player@example.com");
    expect(UserModel.schema.path("passwordHash").options.select).toBe(false);

    const json = user.toJSON() as Record<string, unknown>;
    expect(json.passwordHash).toBeUndefined();
  });

  it("validates PlayerProfile defaults, bounds, and shared DTO mapping", () => {
    const profile = new PlayerProfileModel({
      userId: new mongoose.Types.ObjectId(),
      name: "JinWoo",
    });

    expect(profile.validateSync()).toBeUndefined();
    const dto = toPlayerProfileDTO(profile);
    expect(() => PlayerProfileSchema.parse(dto)).not.toThrow();

    const invalid = new PlayerProfileModel({
      userId: new mongoose.Types.ObjectId(),
      name: "JinWoo",
      stats: {
        strength: 0,
        vitality: 10,
        agility: 10,
        intelligence: 10,
        sense: 10,
      },
    });
    expect(invalid.validateSync()).toBeDefined();
  });

  it("validates Quest exercises and maps cleanly to shared QuestSchema", () => {
    const now = new Date();
    const quest = new QuestModel({
      userId: new mongoose.Types.ObjectId(),
      title: "DAILY QUEST",
      subtitle: "GETTING READY TO BECOME POWERFUL",
      category: "DAILY",
      status: "ACTIVE",
      exercises: HYPERTROPHY_DAILY_QUEST_EXERCISES.map((ex) => ({
        ...ex,
        current: 0,
        completed: false,
      })),
      startedAt: now,
      deadlineAt: new Date(now.getTime() + 86_400_000),
    });

    expect(quest.validateSync()).toBeUndefined();
    expect(() => QuestSchema.parse(toQuestDTO(quest))).not.toThrow();

    const emptyQuest = new QuestModel({
      userId: new mongoose.Types.ObjectId(),
      title: "EMPTY",
      subtitle: "INVALID",
      category: "DAILY",
      exercises: [],
      startedAt: now,
      deadlineAt: now,
    });
    expect(emptyQuest.validateSync()).toBeDefined();
  });

  it("validates Skill, InventoryItem, and WorkoutLog models", () => {
    const userId = new mongoose.Types.ObjectId();

    const skill = new SkillModel({
      userId,
      skillKey: "muscularity",
      name: "MUSCULARITY",
      type: "PASSIVE",
      level: 1,
      manaCost: 0,
      description: ["Increases hypertrophy recovery efficiency."],
      effects: ["+5% Strength Training XP"],
    });
    expect(skill.validateSync()).toBeUndefined();
    expect(() => SkillSchema.parse(toSkillDTO(skill))).not.toThrow();

    const item = new InventoryItemModel({
      userId,
      itemKey: "red-knights-helmet",
      name: "RED KNIGHT'S HELMET",
      itemClass: "S",
      type: "ARMOR",
      damageReductionPercent: 15,
      statBonuses: { vitality: 20, strength: 20 },
      description: "Armor earned through relentless training.",
      effects: [
        { name: "IRON WILL", description: "+15% Physical Damage Reduction", isDebuff: false },
      ],
      equippedSlot: "HELMET",
    });
    expect(item.validateSync()).toBeUndefined();
    expect(() => InventoryItemSchema.parse(toInventoryItemDTO(item))).not.toThrow();

    const log = new WorkoutLogModel({
      userId,
      questId: new mongoose.Types.ObjectId(),
      exerciseId: "push-ups",
      exerciseName: "PUSH-UPS",
      primaryStat: "strength",
      unit: "REPS",
      delta: 15,
      newTotal: 15,
      xpAwarded: 25,
    });
    expect(log.validateSync()).toBeUndefined();
  });
});
