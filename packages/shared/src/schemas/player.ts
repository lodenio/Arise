import { z } from "zod";
import { StatsSchema } from "./stats";

/** Player identity & progression status rendered in the Status window. */
export const PlayerProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).max(40),
  job: z.string().min(1).max(40),
  title: z.string().min(1).max(60),
  level: z.number().int().min(1).max(999),
  xp: z.number().int().min(0),
  xpToNextLevel: z.number().int().positive(),
  hp: z.number().int().min(0),
  maxHp: z.number().int().positive(),
  mp: z.number().int().min(0),
  maxMp: z.number().int().positive(),
  fatigue: z.number().int().min(0).max(100),
  remainingPoints: z.number().int().min(0),
  gold: z.number().int().min(0),
  streakDays: z.number().int().min(0),
  stats: StatsSchema,
});

export type PlayerProfile = z.infer<typeof PlayerProfileSchema>;

/** Initial player registration/onboarding payload (validated strictly server-side). */
export const RegisterPlayerSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(10).max(128),
  playerName: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .regex(/^[A-Za-z0-9 _-]+$/, "Player name may only contain letters, numbers, spaces, _ or -"),
});

export type RegisterPlayerInput = z.infer<typeof RegisterPlayerSchema>;

export const LoginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(128),
});

export type LoginInput = z.infer<typeof LoginSchema>;
