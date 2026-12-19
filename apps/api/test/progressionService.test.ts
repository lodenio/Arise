import { DEFAULT_BASE_STATS, HYPERTROPHY_DAILY_QUEST_EXERCISES } from "@arise/shared";
import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PlayerProfileModel, QuestModel } from "../src/models";

vi.mock("@/lib/db", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/repositories/userRepository", () => ({
  findPlayerProfileByUserId: vi.fn(),
}));

vi.mock("@/repositories/questRepository", () => ({
  DEFAULT_DAILY_REWARD_OPTIONS: [],
  createDailyQuest: vi.fn(),
  findLatestDailyQuest: vi.fn(),
  activateQuest: vi.fn(),
  failQuest: vi.fn(),
  saveQuestProgressAndLog: vi.fn(),
  claimQuestRewardAtomically: vi.fn(),
  updatePlayerProgression: vi.fn(),
}));

import * as questRepo from "../src/repositories/questRepository";
import * as userRepo from "../src/repositories/userRepository";
import {
  allocatePlayerStat,
  claimDailyQuestRewards,
  getDailyQuestState,
  logDailyExercise,
  openDailyQuest,
} from "../src/services/progressionService";

function makeProfile(overrides: Record<string, unknown> = {}) {
  return new PlayerProfileModel({
    userId: new mongoose.Types.ObjectId(),
    name: "JinWoo",
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    hp: 100,
    maxHp: 100,
    mp: 10,
    maxMp: 10,
    fatigue: 30,
    remainingPoints: 3,
    streakDays: 2,
    stats: { ...DEFAULT_BASE_STATS },
    ...overrides,
  });
}

function makeQuest(overrides: Record<string, unknown> = {}) {
  const now = new Date("2026-12-19T06:00:00.000Z");
  return new QuestModel({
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
    rewardOptions: [
      { id: "reward-recovery", slotNumber: 1, type: "STATUS_RECOVERY", label: "STATUS RECOVERY" },
      { id: "reward-stats", slotNumber: 2, type: "STAT_POINTS", label: "STAT POINTS", amount: 3 },
      {
        id: "reward-xp",
        slotNumber: 3,
        type: "EXPERIENCE",
        label: "EXPERIENCE POINTS",
        amount: 100,
      },
    ],
    startedAt: now,
    deadlineAt: new Date(now.getTime() + 86_400_000),
    completedAt: null,
    rewardClaimed: false,
    ...overrides,
  });
}

describe("progressionService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rolls a fresh quest and triggers penalty state when an incomplete quest expires", async () => {
    const profile = makeProfile({ streakDays: 5, fatigue: 10 });
    const expiredQuest = makeQuest({
      status: "ACTIVE",
      startedAt: new Date("2026-12-17T06:00:00.000Z"),
      deadlineAt: new Date("2026-12-18T06:00:00.000Z"),
    });
    const freshQuest = makeQuest({ status: "UNREAD" });

    vi.mocked(userRepo.findPlayerProfileByUserId).mockResolvedValueOnce(profile);
    vi.mocked(questRepo.findLatestDailyQuest).mockResolvedValueOnce(expiredQuest);
    vi.mocked(questRepo.createDailyQuest).mockResolvedValueOnce(freshQuest);

    const res = await getDailyQuestState("user-1", new Date("2026-12-19T08:00:00.000Z"));
    expect(res.penaltyTriggered).toBe(true);
    expect(questRepo.failQuest).toHaveBeenCalledWith(String(expiredQuest._id));
    expect(questRepo.updatePlayerProgression).toHaveBeenCalledWith("user-1", {
      streakDays: 0,
      fatigue: 35,
    });
    expect(res.quest.status).toBe("UNREAD");
  });

  it("transitions UNREAD quest to ACTIVE on openDailyQuest", async () => {
    const profile = makeProfile();
    const unreadQuest = makeQuest({ status: "UNREAD" });
    const activeQuest = makeQuest({ _id: unreadQuest._id, status: "ACTIVE" });

    vi.mocked(userRepo.findPlayerProfileByUserId).mockResolvedValueOnce(profile);
    vi.mocked(questRepo.findLatestDailyQuest).mockResolvedValueOnce(unreadQuest);
    vi.mocked(questRepo.activateQuest).mockResolvedValueOnce(activeQuest);

    const res = await openDailyQuest("user-1", new Date("2026-12-19T08:00:00.000Z"));
    expect(res.quest.status).toBe("ACTIVE");
  });

  it("completes final quest exercise, awards completion XP, and levels player up", async () => {
    const profile = makeProfile({ level: 1, xp: 50, remainingPoints: 0 });
    const almostDoneQuest = makeQuest({
      exercises: HYPERTROPHY_DAILY_QUEST_EXERCISES.map((ex) => ({
        ...ex,
        current: ex.id === "push-ups" ? 0 : ex.target,
        completed: ex.id !== "push-ups",
      })),
    });

    vi.mocked(userRepo.findPlayerProfileByUserId).mockResolvedValueOnce(profile);
    vi.mocked(questRepo.findLatestDailyQuest).mockResolvedValueOnce(almostDoneQuest);
    vi.mocked(questRepo.saveQuestProgressAndLog).mockImplementation(async ({ quest }) => quest);
    vi.mocked(questRepo.updatePlayerProgression).mockImplementation(async (_uid, patch) =>
      makeProfile({ ...profile.toObject(), ...patch }),
    );

    const res = await logDailyExercise(
      "user-1",
      { exerciseId: "push-ups", delta: 40 },
      new Date("2026-12-19T10:00:00.000Z"),
    );

    expect(res.questJustCompleted).toBe(true);
    expect(res.quest.status).toBe("COMPLETED");
    expect(res.xpAwarded).toBe(90); // 30 base + 60 completion bonus
    expect(res.levelsGained).toBe(1);
    expect(res.player.level).toBe(2);
    expect(res.player.remainingPoints).toBe(5);
    expect(res.player.maxHp).toBeGreaterThan(100);
  });

  it("claims STATUS_RECOVERY + STAT_POINTS and blocks double-claims", async () => {
    const profile = makeProfile({ fatigue: 65, hp: 40, maxHp: 100, remainingPoints: 2 });
    const completedQuest = makeQuest({ status: "COMPLETED" });

    vi.mocked(userRepo.findPlayerProfileByUserId).mockResolvedValue(profile);
    vi.mocked(questRepo.findLatestDailyQuest).mockResolvedValue(completedQuest);
    vi.mocked(questRepo.claimQuestRewardAtomically).mockResolvedValueOnce(
      makeQuest({ _id: completedQuest._id, status: "COMPLETED", rewardClaimed: true }),
    );
    vi.mocked(questRepo.updatePlayerProgression).mockImplementation(async (_uid, patch) =>
      makeProfile({ ...profile.toObject(), ...patch }),
    );

    const claimed = await claimDailyQuestRewards("user-1", {
      questId: String(completedQuest._id),
      rewardIds: ["reward-recovery", "reward-stats"],
      decision: "ACCEPT",
    });

    expect(claimed.player.fatigue).toBe(0);
    expect(claimed.player.hp).toBe(100);
    expect(claimed.player.remainingPoints).toBe(5);

    vi.mocked(questRepo.claimQuestRewardAtomically).mockResolvedValueOnce(null);
    await expect(
      claimDailyQuestRewards("user-1", {
        questId: String(completedQuest._id),
        rewardIds: ["reward-recovery"],
        decision: "ACCEPT",
      }),
    ).rejects.toThrow("Quest rewards were already claimed.");
  });

  it("allocates stat points and updates maxHp when vitality increases", async () => {
    const profile = makeProfile({ remainingPoints: 3 });

    vi.mocked(userRepo.findPlayerProfileByUserId).mockResolvedValue(profile);
    vi.mocked(questRepo.updatePlayerProgression).mockImplementation(async (_uid, patch) =>
      makeProfile({ ...profile.toObject(), ...patch }),
    );

    const res = await allocatePlayerStat("user-1", { stat: "vitality", points: 2 });
    expect(res.player.stats.vitality).toBe(12);
    expect(res.player.stats.intelligence).toBe(10);
    expect(res.player.remainingPoints).toBe(1);
    expect(res.player.maxHp).toBe(130);
    expect(res.player.maxMp).toBe(10);
    expect(Number.isFinite(res.player.mp)).toBe(true);

    await expect(allocatePlayerStat("user-1", { stat: "strength", points: 5 })).rejects.toThrow(
      "Insufficient remaining stat points.",
    );
  });
});
