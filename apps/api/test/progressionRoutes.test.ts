import { DEFAULT_BASE_STATS } from "@arise/shared";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/services/progressionService", () => ({
  getDailyQuestState: vi.fn(),
  openDailyQuest: vi.fn(),
  logDailyExercise: vi.fn(),
  claimDailyQuestRewards: vi.fn(),
  allocatePlayerStat: vi.fn(),
}));

import { POST as allocatePost } from "../src/app/api/player/stats/allocate/route";
import { POST as claimPost } from "../src/app/api/quests/daily/claim/route";
import { POST as logPost } from "../src/app/api/quests/daily/log/route";
import { POST as openPost } from "../src/app/api/quests/daily/open/route";
import { GET as dailyGet } from "../src/app/api/quests/daily/route";
import { signAccessToken } from "../src/lib/auth";
import * as progressionService from "../src/services/progressionService";

const MOCK_QUEST = {
  id: "quest-1",
  title: "DAILY QUEST",
  subtitle: "GETTING READY TO BECOME POWERFUL",
  category: "DAILY" as const,
  status: "ACTIVE" as const,
  exercises: [
    {
      id: "push-ups",
      name: "PUSH-UPS",
      category: "HYPERTROPHY" as const,
      primaryStat: "strength" as const,
      unit: "REPS" as const,
      current: 10,
      target: 40,
      completed: false,
    },
  ],
  warningText: "WARNING!",
  startedAt: "2026-12-19T00:00:00.000Z",
  deadlineAt: "2026-12-20T00:00:00.000Z",
  completedAt: null,
  rewardClaimed: false,
};

const MOCK_PLAYER = {
  id: "player-1",
  name: "JinWoo",
  job: "NONE",
  title: "NONE",
  level: 1,
  xp: 20,
  xpToNextLevel: 100,
  hp: 100,
  maxHp: 100,
  mp: 10,
  maxMp: 10,
  fatigue: 4,
  remainingPoints: 3,
  gold: 0,
  streakDays: 0,
  stats: DEFAULT_BASE_STATS,
};

describe("daily quest & stat progression HTTP routes", () => {
  let token: string;

  beforeEach(async () => {
    vi.clearAllMocks();
    process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/arise_test";
    process.env.JWT_ACCESS_SECRET = "test-access-secret-minimum-32-chars!";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret-minimum-32-chars";
    token = await signAccessToken("user-77", process.env.JWT_ACCESS_SECRET);
  });

  it("rejects unauthenticated requests across all progression endpoints", async () => {
    const res1 = await dailyGet(new Request("http://localhost:3001/api/quests/daily"));
    const res2 = await openPost(
      new Request("http://localhost:3001/api/quests/daily/open", { method: "POST" }),
    );
    const res3 = await logPost(
      new Request("http://localhost:3001/api/quests/daily/log", { method: "POST" }),
    );
    const res4 = await claimPost(
      new Request("http://localhost:3001/api/quests/daily/claim", { method: "POST" }),
    );
    const res5 = await allocatePost(
      new Request("http://localhost:3001/api/player/stats/allocate", { method: "POST" }),
    );

    expect([res1.status, res2.status, res3.status, res4.status, res5.status]).toEqual([
      401, 401, 401, 401, 401,
    ]);
  });

  it("GET /api/quests/daily and POST /api/quests/daily/open call progressionService", async () => {
    vi.mocked(progressionService.getDailyQuestState).mockResolvedValueOnce({
      quest: MOCK_QUEST,
      rewardOptions: [],
      timerUrgency: "GREEN",
      penaltyTriggered: false,
    });

    const getRes = await dailyGet(
      new Request("http://localhost:3001/api/quests/daily", {
        headers: { authorization: `Bearer ${token}` },
      }),
    );
    expect(getRes.status).toBe(200);
    expect(progressionService.getDailyQuestState).toHaveBeenCalledWith("user-77");

    vi.mocked(progressionService.openDailyQuest).mockResolvedValueOnce({
      quest: MOCK_QUEST,
      rewardOptions: [],
      timerUrgency: "GREEN",
      penaltyTriggered: false,
    });

    const openRes = await openPost(
      new Request("http://localhost:3001/api/quests/daily/open", {
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
      }),
    );
    expect(openRes.status).toBe(200);
    expect(progressionService.openDailyQuest).toHaveBeenCalledWith("user-77");
  });

  it("POST /api/quests/daily/log validates payload and logs exercise progress", async () => {
    const badRes = await logPost(
      new Request("http://localhost:3001/api/quests/daily/log", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ exerciseId: "push-ups", delta: -10 }),
      }),
    );
    expect(badRes.status).toBe(400);

    vi.mocked(progressionService.logDailyExercise).mockResolvedValueOnce({
      quest: MOCK_QUEST,
      player: MOCK_PLAYER,
      xpAwarded: 15,
      levelsGained: 0,
      questJustCompleted: false,
    });

    const goodRes = await logPost(
      new Request("http://localhost:3001/api/quests/daily/log", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ exerciseId: "push-ups", delta: 10 }),
      }),
    );
    expect(goodRes.status).toBe(200);
    expect(progressionService.logDailyExercise).toHaveBeenCalledWith("user-77", {
      exerciseId: "push-ups",
      delta: 10,
    });
  });

  it("POST /api/quests/daily/claim and /api/player/stats/allocate validate and forward calls", async () => {
    vi.mocked(progressionService.claimDailyQuestRewards).mockResolvedValueOnce({
      quest: { ...MOCK_QUEST, status: "COMPLETED", rewardClaimed: true },
      player: MOCK_PLAYER,
      levelsGained: 0,
      appliedRewards: [
        { id: "reward-stats", slotNumber: 2, type: "STAT_POINTS", label: "STAT POINTS", amount: 3 },
      ],
    });

    const claimRes = await claimPost(
      new Request("http://localhost:3001/api/quests/daily/claim", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({
          questId: "quest-1",
          rewardIds: ["reward-stats"],
          decision: "ACCEPT",
        }),
      }),
    );
    expect(claimRes.status).toBe(200);

    const badAllocRes = await allocatePost(
      new Request("http://localhost:3001/api/player/stats/allocate", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ stat: "luck", points: 1 }),
      }),
    );
    expect(badAllocRes.status).toBe(400);

    vi.mocked(progressionService.allocatePlayerStat).mockResolvedValueOnce({
      player: MOCK_PLAYER,
    });

    const allocRes = await allocatePost(
      new Request("http://localhost:3001/api/player/stats/allocate", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ stat: "strength", points: 2 }),
      }),
    );
    expect(allocRes.status).toBe(200);
    expect(progressionService.allocatePlayerStat).toHaveBeenCalledWith("user-77", {
      stat: "strength",
      points: 2,
    });
  });
});
