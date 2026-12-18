import { z } from "zod";
import { StatKeySchema } from "./stats";

/** Quest types represented in the System panels. */
export const QuestCategorySchema = z.enum([
  "DAILY",
  "EMERGENCY",
  "PENALTY",
  "JOB_CHANGE",
  "SECRET",
]);

export type QuestCategory = z.infer<typeof QuestCategorySchema>;

/** Quest lifecycle states. */
export const QuestStatusSchema = z.enum(["UNREAD", "ACTIVE", "COMPLETED", "FAILED"]);

export type QuestStatus = z.infer<typeof QuestStatusSchema>;

/** Three-stage deadline clock color states (Green -> Yellow -> Red). */
export const TimerUrgencySchema = z.enum(["GREEN", "YELLOW", "RED"]);

export type TimerUrgency = z.infer<typeof TimerUrgencySchema>;

/** Muscle-growth-oriented training & recovery categories. */
export const QuestExerciseCategorySchema = z.enum([
  "HYPERTROPHY",
  "NUTRITION",
  "RECOVERY",
  "MOBILITY",
]);

export type QuestExerciseCategory = z.infer<typeof QuestExerciseCategorySchema>;

export const ExerciseUnitSchema = z.enum(["REPS", "SETS", "GRAMS", "KCAL", "HOURS", "MIN"]);

export type ExerciseUnit = z.infer<typeof ExerciseUnitSchema>;

/** Single trackable row inside a Quest Directions panel. */
export const QuestExerciseSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(80),
  category: QuestExerciseCategorySchema,
  primaryStat: StatKeySchema,
  unit: ExerciseUnitSchema,
  current: z.number().min(0).max(100000),
  target: z.number().positive().max(100000),
  completed: z.boolean(),
});

export type QuestExercise = z.infer<typeof QuestExerciseSchema>;

/** Full quest payload synced between Next.js API and Expo client. */
export const QuestSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  subtitle: z.string().min(1).max(160),
  category: QuestCategorySchema,
  status: QuestStatusSchema,
  exercises: z.array(QuestExerciseSchema).min(1),
  warningText: z.string().max(300),
  startedAt: z.string().datetime(),
  deadlineAt: z.string().datetime(),
  completedAt: z.string().datetime().nullable(),
  rewardClaimed: z.boolean(),
});

export type Quest = z.infer<typeof QuestSchema>;

/** Request payload to log incremental progress on a quest exercise. */
export const LogExerciseProgressSchema = z.object({
  exerciseId: z.string().min(1).max(64),
  delta: z.number().positive().max(10000),
});

export type LogExerciseProgressInput = z.infer<typeof LogExerciseProgressSchema>;

/**
 * Hypertrophy-first Daily Quest template:
 * Prioritizes resistance training, protein surplus, and recovery over endurance cardio.
 */
export const HYPERTROPHY_DAILY_QUEST_EXERCISES: ReadonlyArray<
  Omit<QuestExercise, "current" | "completed">
> = [
  {
    id: "push-ups",
    name: "PUSH-UPS",
    category: "HYPERTROPHY",
    primaryStat: "strength",
    unit: "REPS",
    target: 40,
  },
  {
    id: "rows-pull",
    name: "INVERTED ROWS / PULL-UPS",
    category: "HYPERTROPHY",
    primaryStat: "strength",
    unit: "REPS",
    target: 30,
  },
  {
    id: "squats",
    name: "SQUATS",
    category: "HYPERTROPHY",
    primaryStat: "vitality",
    unit: "REPS",
    target: 50,
  },
  {
    id: "curl-ups",
    name: "CURL-UPS",
    category: "HYPERTROPHY",
    primaryStat: "agility",
    unit: "REPS",
    target: 40,
  },
  {
    id: "protein-intake",
    name: "PROTEIN SURPLUS",
    category: "NUTRITION",
    primaryStat: "vitality",
    unit: "GRAMS",
    target: 110,
  },
  {
    id: "recovery-sleep",
    name: "RECOVERY SLEEP",
    category: "RECOVERY",
    primaryStat: "sense",
    unit: "HOURS",
    target: 8,
  },
];

export const DAILY_QUEST_WARNING =
  "WARNING! - FAILING TO COMPLETE THIS DAILY QUEST WILL BRING A PUNISHMENT ASSOCIATED WITH THIS QUEST.";
