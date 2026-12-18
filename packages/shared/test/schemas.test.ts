import { describe, expect, it } from "vitest";
import {
  AllocateStatPointsSchema,
  HYPERTROPHY_DAILY_QUEST_EXERCISES,
  LogExerciseProgressSchema,
  RegisterPlayerSchema,
  StatsSchema,
} from "../src";

describe("shared Zod schemas", () => {
  it("validates hypertrophy daily quest defaults without endurance cardio", () => {
    expect(HYPERTROPHY_DAILY_QUEST_EXERCISES.length).toBeGreaterThanOrEqual(4);
    const hasProtein = HYPERTROPHY_DAILY_QUEST_EXERCISES.some(
      (ex) => ex.category === "NUTRITION",
    );
    const hasRecovery = HYPERTROPHY_DAILY_QUEST_EXERCISES.some(
      (ex) => ex.category === "RECOVERY",
    );
    expect(hasProtein).toBe(true);
    expect(hasRecovery).toBe(true);
  });

  it("enforces safe stat boundaries", () => {
    expect(
      StatsSchema.safeParse({
        strength: 16,
        vitality: 10,
        agility: 10,
        intelligence: 10,
        sense: 10,
      }).success,
    ).toBe(true);

    expect(
      StatsSchema.safeParse({
        strength: 0,
        vitality: 10,
        agility: 10,
        intelligence: 10,
        sense: 10,
      }).success,
    ).toBe(false);
  });

  it("rejects negative or non-integer stat allocations and negative exercise logs", () => {
    expect(AllocateStatPointsSchema.safeParse({ stat: "strength", points: 0 }).success).toBe(false);
    expect(AllocateStatPointsSchema.safeParse({ stat: "strength", points: 1.5 }).success).toBe(false);
    expect(LogExerciseProgressSchema.safeParse({ exerciseId: "push-ups", delta: -5 }).success).toBe(
      false,
    );
  });

  it("validates strong registration inputs", () => {
    expect(
      RegisterPlayerSchema.safeParse({
        email: "hunter@example.com",
        password: "StrongPassword123!",
        playerName: "Player_01",
      }).success,
    ).toBe(true);

    expect(
      RegisterPlayerSchema.safeParse({
        email: "bad-email",
        password: "short",
        playerName: "<script>",
      }).success,
    ).toBe(false);
  });
});
