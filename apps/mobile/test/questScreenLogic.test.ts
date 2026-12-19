import { describe, expect, it } from "vitest";
import {
  buildLevelUpAlertLines,
  formatRewardOptionLabel,
  toggleRewardSelection,
} from "../src/features/quest/questDisplayUtils";

describe("quest screen & rewards logic", () => {
  it("formats reward labels matching REWARD #N. LABEL", () => {
    expect(formatRewardOptionLabel({ slotNumber: 1, label: "STATUS RECOVERY" })).toBe(
      "REWARD #1. STATUS RECOVERY",
    );
    expect(formatRewardOptionLabel({ slotNumber: 2, label: "STAT POINTS" })).toBe(
      "REWARD #2. STAT POINTS",
    );
  });

  it("builds stacked YOU LEVELED UP! alert lines with upper cap", () => {
    expect(buildLevelUpAlertLines(0)).toEqual([]);
    expect(buildLevelUpAlertLines(3)).toEqual([
      "YOU [[green:LEVELED]] UP!",
      "YOU [[green:LEVELED]] UP!",
      "YOU [[green:LEVELED]] UP!",
    ]);
    expect(buildLevelUpAlertLines(12)).toHaveLength(5);
  });

  it("toggles single and multi-choice reward selections cleanly", () => {
    expect(toggleRewardSelection([], "r1", 1)).toEqual(["r1"]);
    expect(toggleRewardSelection(["r1"], "r2", 1)).toEqual(["r2"]);
    expect(toggleRewardSelection(["r2"], "r2", 1)).toEqual([]);

    expect(toggleRewardSelection(["r1"], "r2", 2)).toEqual(["r1", "r2"]);
    expect(toggleRewardSelection(["r1", "r2"], "r3", 2)).toEqual(["r2", "r3"]);
  });
});
