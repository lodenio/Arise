import { z } from "zod";

/** Core attribute keys matching the System Status panel and 5-stat pentagon. */
export const StatKeySchema = z.enum([
  "strength",
  "vitality",
  "agility",
  "intelligence",
  "sense",
]);

export type StatKey = z.infer<typeof StatKeySchema>;

/** Individual stat value boundaries enforced across client and API. */
export const StatValueSchema = z.number().int().min(1).max(9999);

/** Player core attributes displayed on the Status window. */
export const StatsSchema = z.object({
  strength: StatValueSchema,
  vitality: StatValueSchema,
  agility: StatValueSchema,
  intelligence: StatValueSchema,
  sense: StatValueSchema,
});

export type Stats = z.infer<typeof StatsSchema>;

/** Request payload for spending unallocated stat points. */
export const AllocateStatPointsSchema = z.object({
  stat: StatKeySchema,
  points: z.number().int().min(1).max(100),
});

export type AllocateStatPointsInput = z.infer<typeof AllocateStatPointsSchema>;

/** Default Level 1 starting attributes. */
export const DEFAULT_BASE_STATS: Stats = {
  strength: 10,
  vitality: 10,
  agility: 10,
  intelligence: 10,
  sense: 10,
};

/**
 * Synergy connections from the 5-Stat Pentagon reference panel.
 * Agility and Intelligence do not share a direct link.
 */
export const STAT_SYNERGY_LINKS: ReadonlyArray<readonly [StatKey, StatKey]> = [
  ["strength", "vitality"],
  ["strength", "agility"],
  ["vitality", "agility"],
  ["vitality", "sense"],
  ["sense", "intelligence"],
];

export const STAT_BLOCKED_LINKS: ReadonlyArray<readonly [StatKey, StatKey]> = [
  ["agility", "intelligence"],
];
