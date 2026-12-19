import { ExerciseUnitSchema, TimerUrgencySchema } from "@arise/shared";
import { describe, expect, it } from "vitest";
import {
  CLOCK_HAND_ANGLES,
  formatCountdown,
  formatExerciseCounter,
  getQuickLogSteps,
} from "../src/features/quest/questDisplayUtils";

describe("quest display & alarm clock helpers", () => {
  it("formats countdown strings cleanly and clamps expired timers to 00 : 00 : 00", () => {
    const start = 1_000_000;
    const deadline = start + (3 * 3600 + 7 * 60 + 9) * 1000;

    expect(formatCountdown(start, deadline)).toBe("03 : 07 : 09");
    expect(formatCountdown(deadline + 5000, deadline)).toBe("00 : 00 : 00");
  });

  it("provides unit-appropriate quick-log increments for every ExerciseUnit", () => {
    for (const unit of ExerciseUnitSchema.options) {
      const steps = getQuickLogSteps(unit);
      expect(steps.length).toBeGreaterThanOrEqual(2);
      for (const step of steps) {
        expect(step.delta).toBeGreaterThan(0);
        expect(step.label.startsWith("+")).toBe(true);
      }
    }
  });

  it("formats exercise counters and defines clock hand angles for GREEN/YELLOW/RED", () => {
    expect(formatExerciseCounter({ current: 15, target: 40, unit: "REPS" })).toBe("[15/40]");
    expect(formatExerciseCounter({ current: 110, target: 110, unit: "GRAMS" })).toBe("[110/110g]");
    expect(formatExerciseCounter({ current: 8, target: 8, unit: "HOURS" })).toBe("[8/8h]");

    for (const urgency of TimerUrgencySchema.options) {
      expect(typeof CLOCK_HAND_ANGLES[urgency]).toBe("number");
    }
    expect(CLOCK_HAND_ANGLES.GREEN).toBe(0);
    expect(CLOCK_HAND_ANGLES.YELLOW).toBeGreaterThan(CLOCK_HAND_ANGLES.GREEN);
    expect(CLOCK_HAND_ANGLES.RED).toBeGreaterThan(CLOCK_HAND_ANGLES.YELLOW);
  });
});
