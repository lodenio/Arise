import { DEFAULT_BASE_STATS, type StatKey, type Stats } from "../schemas/stats";
import type { TimerUrgency } from "../schemas/quest";

export const STAT_POINTS_PER_LEVEL = 5;
export const DEFAULT_QUEST_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * Computes XP required to advance from `level` to `level + 1`.
 * Uses a smooth power curve rounded to the nearest 10 XP.
 */
export function calculateXpForNextLevel(level: number): number {
  if (!Number.isInteger(level) || level < 1) {
    throw new RangeError("Level must be a positive integer.");
  }

  return Math.round((100 * Math.pow(level, 1.5)) / 10) * 10;
}

/**
 * Derives max HP and max MP from level, vitality, and intelligence.
 */
export function calculateDerivedVitals(
  level: number,
  stats: Stats = DEFAULT_BASE_STATS,
): { maxHp: number; maxMp: number } {
  if (!Number.isInteger(level) || level < 1) {
    throw new RangeError("Level must be a positive integer.");
  }

  const maxHp = 100 + (level - 1) * 40 + (stats.vitality - 10) * 15;
  const maxMp = 10 + (level - 1) * 10 + (stats.intelligence - 10) * 8;

  return {
    maxHp: Math.max(100, maxHp),
    maxMp: Math.max(10, maxMp),
  };
}

export interface XpGainResult {
  level: number;
  xp: number;
  xpToNextLevel: number;
  levelsGained: number;
  statPointsAwarded: number;
}

/**
 * Applies XP gain and handles single or multi-level-ups (`YOU LEVELED UP!` x N).
 */
export function applyXpGain(
  currentLevel: number,
  currentXp: number,
  gainedXp: number,
): XpGainResult {
  if (!Number.isInteger(currentLevel) || currentLevel < 1) {
    throw new RangeError("Current level must be a positive integer.");
  }
  if (!Number.isFinite(currentXp) || currentXp < 0) {
    throw new RangeError("Current XP cannot be negative.");
  }
  if (!Number.isFinite(gainedXp) || gainedXp < 0) {
    throw new RangeError("Gained XP cannot be negative.");
  }

  let level = currentLevel;
  let xp = Math.floor(currentXp + gainedXp);
  let levelsGained = 0;

  while (xp >= calculateXpForNextLevel(level)) {
    xp -= calculateXpForNextLevel(level);
    level += 1;
    levelsGained += 1;
  }

  return {
    level,
    xp,
    xpToNextLevel: calculateXpForNextLevel(level),
    levelsGained,
    statPointsAwarded: levelsGained * STAT_POINTS_PER_LEVEL,
  };
}

export interface StatAllocationResult {
  stats: Stats;
  remainingPoints: number;
}

/**
 * Pure validator and allocator for spending stat points on the Status window.
 */
export function allocateStatPoints(
  currentStats: Stats,
  remainingPoints: number,
  statKey: StatKey,
  pointsToSpend: number,
): StatAllocationResult {
  if (!Number.isInteger(pointsToSpend) || pointsToSpend < 1) {
    throw new RangeError("Points to spend must be at least 1.");
  }
  if (!Number.isInteger(remainingPoints) || pointsToSpend > remainingPoints) {
    throw new RangeError("Insufficient remaining stat points.");
  }

  const nextValue = currentStats[statKey] + pointsToSpend;
  if (nextValue > 9999) {
    throw new RangeError("Stat value cannot exceed 9999.");
  }

  return {
    stats: {
      strength: currentStats.strength,
      vitality: currentStats.vitality,
      agility: currentStats.agility,
      intelligence: currentStats.intelligence,
      sense: currentStats.sense,
      [statKey]: nextValue,
    },
    remainingPoints: remainingPoints - pointsToSpend,
  };
}

/**
 * Determines the three-state Alarm Clock glow urgency:
 * GREEN (> 50% time left), YELLOW (20%..50%), RED (<= 20% or expired).
 */
export function getTimerUrgency(
  nowMs: number,
  deadlineMs: number,
  windowMs: number = DEFAULT_QUEST_WINDOW_MS,
): TimerUrgency {
  if (!Number.isFinite(windowMs) || windowMs <= 0) {
    throw new RangeError("Quest window duration must be positive.");
  }

  const remainingMs = deadlineMs - nowMs;
  if (remainingMs <= 0) {
    return "RED";
  }

  const ratio = remainingMs / windowMs;
  if (ratio > 0.5) {
    return "GREEN";
  }
  if (ratio > 0.2) {
    return "YELLOW";
  }
  return "RED";
}

/**
 * Scales hypertrophy exercise targets gradually with consistency & level,
 * capped so daily volume remains sustainable for recovery and muscle growth.
 */
export function getProgressiveOverloadTarget(
  baseTarget: number,
  streakDays: number,
  level: number,
): number {
  if (baseTarget <= 0) {
    throw new RangeError("Base target must be positive.");
  }

  const safeStreak = Math.max(0, Math.floor(streakDays));
  const safeLevel = Math.max(1, Math.floor(level));
  const streakMultiplier = Math.min(0.5, Math.floor(safeStreak / 7) * 0.1);
  const levelMultiplier = Math.min(0.5, (safeLevel - 1) * 0.05);
  const totalMultiplier = 1 + Math.min(0.8, streakMultiplier + levelMultiplier);

  return Math.round(baseTarget * totalMultiplier);
}
