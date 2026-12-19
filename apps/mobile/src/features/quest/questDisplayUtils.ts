import type { ExerciseUnit, QuestExercise, QuestRewardOption, TimerUrgency } from "@arise/shared";

export interface QuickLogStep {
  readonly delta: number;
  readonly label: string;
}

const UNIT_STEPS_MAP: Record<ExerciseUnit, ReadonlyArray<QuickLogStep>> = {
  REPS: [
    { delta: 5, label: "+5" },
    { delta: 10, label: "+10" },
  ],
  SETS: [
    { delta: 1, label: "+1" },
    { delta: 3, label: "+3" },
  ],
  GRAMS: [
    { delta: 10, label: "+10G" },
    { delta: 25, label: "+25G" },
  ],
  KCAL: [
    { delta: 100, label: "+100" },
    { delta: 300, label: "+300" },
  ],
  HOURS: [
    { delta: 1, label: "+1H" },
    { delta: 4, label: "+4H" },
  ],
  MIN: [
    { delta: 5, label: "+5M" },
    { delta: 15, label: "+15M" },
  ],
};

const UNIT_SUFFIX_MAP: Record<ExerciseUnit, string> = {
  REPS: "",
  SETS: " sets",
  GRAMS: "g",
  KCAL: " kcal",
  HOURS: "h",
  MIN: "m",
};

/** Clock-hand rotation angles matching the Green (12:00) -> Yellow (~5:00) -> Red (~7:30) panels. */
export const CLOCK_HAND_ANGLES: Record<TimerUrgency, number> = {
  GREEN: 0,
  YELLOW: 145,
  RED: 220,
};

/** Returns unit-appropriate quick-log increment buttons for a quest exercise row. */
export function getQuickLogSteps(unit: ExerciseUnit): ReadonlyArray<QuickLogStep> {
  return UNIT_STEPS_MAP[unit];
}

/** Formats `[current/target]` counter string matching `[0/40]`, `[110/110g]`, `[8/8h]`. */
export function formatExerciseCounter(
  exercise: Pick<QuestExercise, "current" | "target" | "unit">,
): string {
  const suffix = UNIT_SUFFIX_MAP[exercise.unit];
  return `[${exercise.current}/${exercise.target}${suffix}]`;
}

/** Formats remaining milliseconds until deadline as `HH : MM : SS`. */
export function formatCountdown(nowMs: number, deadlineMs: number): string {
  const remainingSeconds = Math.max(0, Math.floor((deadlineMs - nowMs) / 1000));
  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(hours)} : ${pad(minutes)} : ${pad(seconds)}`;
}

/** Formats reward slot title matching `REWARD #1. STATUS RECOVERY`. */
export function formatRewardOptionLabel(
  option: Pick<QuestRewardOption, "slotNumber" | "label">,
): string {
  return `REWARD #${option.slotNumber}. ${option.label}`;
}

/** Builds stacked `YOU LEVELED UP!` lines matching the reference multi-level modal. */
export function buildLevelUpAlertLines(levelsGained: number): string[] {
  const count = Math.min(5, Math.max(0, Math.floor(levelsGained)));
  return Array.from({ length: count }, () => "YOU [[green:LEVELED]] UP!");
}

/** Toggles a reward choice while enforcing the selectable reward cap. */
export function toggleRewardSelection(
  currentIds: ReadonlyArray<string>,
  rewardId: string,
  maxChoices: number = 1,
): string[] {
  if (currentIds.includes(rewardId)) {
    return currentIds.filter((id) => id !== rewardId);
  }
  if (maxChoices <= 1) {
    return [rewardId];
  }
  return [...currentIds.slice(-(maxChoices - 1)), rewardId];
}
