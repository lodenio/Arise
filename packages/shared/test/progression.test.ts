import { describe, expect, it } from "vitest";
import {
  DEFAULT_BASE_STATS,
  DEFAULT_QUEST_WINDOW_MS,
  STAT_POINTS_PER_LEVEL,
  allocateStatPoints,
  applyXpGain,
  calculateDerivedVitals,
  calculateXpForNextLevel,
  getProgressiveOverloadTarget,
  getTimerUrgency,
} from "../src";

describe("progression formulas", () => {
  it("computes monotonically increasing XP thresholds", () => {
    const lvl1 = calculateXpForNextLevel(1);
    const lvl2 = calculateXpForNextLevel(2);
    const lvl10 = calculateXpForNextLevel(10);

    expect(lvl1).toBe(100);
    expect(lvl2).toBeGreaterThan(lvl1);
    expect(lvl10).toBeGreaterThan(lvl2);
  });

  it("handles single and multi-level-ups cleanly", () => {
    const single = applyXpGain(1, 20, 80);
    expect(single.level).toBe(2);
    expect(single.xp).toBe(0);
    expect(single.levelsGained).toBe(1);
    expect(single.statPointsAwarded).toBe(STAT_POINTS_PER_LEVEL);

    const multi = applyXpGain(1, 0, 450);
    expect(multi.levelsGained).toBeGreaterThanOrEqual(2);
    expect(multi.statPointsAwarded).toBe(multi.levelsGained * STAT_POINTS_PER_LEVEL);
    expect(multi.xp).toBeLessThan(multi.xpToNextLevel);
  });

  it("rejects invalid XP or level inputs", () => {
    expect(() => calculateXpForNextLevel(0)).toThrow(RangeError);
    expect(() => applyXpGain(1, 0, -5)).toThrow(RangeError);
  });

  it("allocates stat points within bounds and deducts remaining points", () => {
    const result = allocateStatPoints(DEFAULT_BASE_STATS, 5, "strength", 3);
    expect(result.stats.strength).toBe(13);
    expect(result.remainingPoints).toBe(2);

    expect(() => allocateStatPoints(DEFAULT_BASE_STATS, 2, "vitality", 3)).toThrow(
      "Insufficient remaining stat points.",
    );
  });

  it("derives HP and MP from level, vitality, and intelligence", () => {
    const base = calculateDerivedVitals(1, DEFAULT_BASE_STATS);
    expect(base).toEqual({ maxHp: 100, maxMp: 10 });

    const higher = calculateDerivedVitals(10, {
      ...DEFAULT_BASE_STATS,
      vitality: 20,
      intelligence: 15,
    });
    expect(higher.maxHp).toBeGreaterThan(base.maxHp);
    expect(higher.maxMp).toBeGreaterThan(base.maxMp);
  });

  it("maps remaining time to GREEN -> YELLOW -> RED alarm clock states", () => {
    const start = 1_000_000;
    const deadline = start + DEFAULT_QUEST_WINDOW_MS;

    expect(getTimerUrgency(start + DEFAULT_QUEST_WINDOW_MS * 0.2, deadline)).toBe("GREEN");
    expect(getTimerUrgency(start + DEFAULT_QUEST_WINDOW_MS * 0.6, deadline)).toBe("YELLOW");
    expect(getTimerUrgency(start + DEFAULT_QUEST_WINDOW_MS * 0.9, deadline)).toBe("RED");
    expect(getTimerUrgency(deadline + 1000, deadline)).toBe("RED");
  });

  it("scales hypertrophy targets gradually with a safe upper cap", () => {
    expect(getProgressiveOverloadTarget(40, 0, 1)).toBe(40);
    expect(getProgressiveOverloadTarget(40, 14, 5)).toBe(56);
    expect(getProgressiveOverloadTarget(40, 500, 99)).toBe(72);
  });
});
