import {
  applyXpGain,
  allocateStatPoints,
  calculateDerivedVitals,
  getTimerUrgency,
  type AllocateStatPointsInput,
  type ClaimQuestRewardInput,
  type LogExerciseProgressInput,
  type PlayerProfile,
  type Quest,
  type QuestRewardOption,
  type Stats,
  type TimerUrgency,
} from "@arise/shared";
import { ApiHttpError } from "@/lib/apiResponse";
import { connectToDatabase } from "@/lib/db";
import {
  toPlayerProfileDTO,
  toQuestDTO,
  type PlayerProfileDocument,
  type QuestDocument,
} from "@/models";
import {
  activateQuest,
  claimQuestRewardAtomically,
  createDailyQuest,
  failQuest,
  findLatestDailyQuest,
  saveQuestProgressAndLog,
  updatePlayerProgression,
} from "@/repositories/questRepository";
import { findPlayerProfileByUserId } from "@/repositories/userRepository";

const DAILY_COMPLETION_BONUS_XP = 60;
const BASE_UNIT_XP_CAP = 30;

export interface DailyQuestResponse {
  quest: Quest;
  rewardOptions: QuestRewardOption[];
  timerUrgency: TimerUrgency;
  penaltyTriggered: boolean;
}

export interface LogExerciseResponse {
  quest: Quest;
  player: PlayerProfile;
  xpAwarded: number;
  levelsGained: number;
  questJustCompleted: boolean;
}

export interface ClaimRewardResponse {
  quest: Quest;
  player: PlayerProfile;
  levelsGained: number;
  appliedRewards: QuestRewardOption[];
}

function buildDailyQuestView(
  quest: QuestDocument,
  penaltyTriggered: boolean,
  nowMs: number,
): DailyQuestResponse {
  return {
    quest: toQuestDTO(quest),
    rewardOptions: quest.rewardOptions.map((opt) => ({
      id: opt.id,
      slotNumber: opt.slotNumber,
      type: opt.type,
      label: opt.label,
      ...(opt.amount !== undefined ? { amount: opt.amount } : {}),
      ...(opt.skillId !== undefined ? { skillId: opt.skillId } : {}),
    })),
    timerUrgency: getTimerUrgency(nowMs, quest.deadlineAt.getTime()),
    penaltyTriggered,
  };
}

async function requirePlayerProfile(userId: string): Promise<PlayerProfileDocument> {
  const profile = await findPlayerProfileByUserId(userId);
  if (!profile) {
    throw new ApiHttpError("PROFILE_NOT_FOUND", "Player profile not found.", 404);
  }
  return profile;
}

function toPlainStats(stats: Stats): Stats {
  return {
    strength: stats.strength,
    vitality: stats.vitality,
    agility: stats.agility,
    intelligence: stats.intelligence,
    sense: stats.sense,
  };
}

function applyXpAndVitals(
  profile: PlayerProfileDocument,
  gainedXp: number,
): {
  level: number;
  xp: number;
  xpToNextLevel: number;
  levelsGained: number;
  remainingPoints: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
} {
  const xpResult = applyXpGain(profile.level, profile.xp, gainedXp);
  const vitals = calculateDerivedVitals(xpResult.level, toPlainStats(profile.stats));

  // Restore full HP/MP whenever the player levels up
  const hp = xpResult.levelsGained > 0 ? vitals.maxHp : Math.min(profile.hp, vitals.maxHp);
  const mp = xpResult.levelsGained > 0 ? vitals.maxMp : Math.min(profile.mp, vitals.maxMp);

  return {
    level: xpResult.level,
    xp: xpResult.xp,
    xpToNextLevel: xpResult.xpToNextLevel,
    levelsGained: xpResult.levelsGained,
    remainingPoints: profile.remainingPoints + xpResult.statPointsAwarded,
    hp,
    maxHp: vitals.maxHp,
    mp,
    maxMp: vitals.maxMp,
  };
}

/**
 * Fetches today's Daily Quest or rolls a fresh 24-hour hypertrophy quest if missing/expired.
 */
export async function getDailyQuestState(
  userId: string,
  now: Date = new Date(),
): Promise<DailyQuestResponse> {
  await connectToDatabase();
  const profile = await requirePlayerProfile(userId);
  const latest = await findLatestDailyQuest(userId);
  const nowMs = now.getTime();

  if (!latest) {
    const created = await createDailyQuest({
      userId,
      streakDays: profile.streakDays,
      level: profile.level,
      initialStatus: "UNREAD",
      now,
    });
    return buildDailyQuestView(created, false, nowMs);
  }

  if (nowMs > latest.deadlineAt.getTime()) {
    let penaltyTriggered = false;
    let nextStreak = profile.streakDays;

    if (latest.status !== "COMPLETED") {
      await failQuest(String(latest._id));
      nextStreak = 0;
      penaltyTriggered = true;
      await updatePlayerProgression(userId, {
        streakDays: 0,
        fatigue: Math.min(100, profile.fatigue + 25),
      });
    }

    const rolled = await createDailyQuest({
      userId,
      streakDays: nextStreak,
      level: profile.level,
      initialStatus: "UNREAD",
      now,
    });
    return buildDailyQuestView(rolled, penaltyTriggered, nowMs);
  }

  return buildDailyQuestView(latest, false, nowMs);
}

/** Marks an UNREAD Daily Quest as ACTIVE when the player inspects Quest Directions. */
export async function openDailyQuest(
  userId: string,
  now: Date = new Date(),
): Promise<DailyQuestResponse> {
  const state = await getDailyQuestState(userId, now);
  if (state.quest.status !== "UNREAD") {
    return state;
  }

  const activated = await activateQuest(state.quest.id);
  if (!activated) {
    return state;
  }

  return buildDailyQuestView(activated, state.penaltyTriggered, now.getTime());
}

/** Logs exercise/nutrition/sleep progress toward the active Daily Quest and awards XP. */
export async function logDailyExercise(
  userId: string,
  input: LogExerciseProgressInput,
  now: Date = new Date(),
): Promise<LogExerciseResponse> {
  await connectToDatabase();
  const profile = await requirePlayerProfile(userId);
  const quest = await findLatestDailyQuest(userId);

  if (!quest) {
    throw new ApiHttpError("QUEST_NOT_FOUND", "No active Daily Quest found.", 404);
  }
  if (now.getTime() > quest.deadlineAt.getTime() || quest.status === "FAILED") {
    throw new ApiHttpError("QUEST_EXPIRED", "This Daily Quest deadline has passed.", 409);
  }

  if (quest.status === "UNREAD") {
    quest.status = "ACTIVE";
  }

  const exercise = quest.exercises.find((item) => item.id === input.exerciseId);
  if (!exercise) {
    throw new ApiHttpError("EXERCISE_NOT_FOUND", "Exercise not found in this quest.", 404);
  }

  const prevEffective = Math.min(exercise.current, exercise.target);
  exercise.current = Number(Math.min(100_000, exercise.current + input.delta).toFixed(2));
  exercise.completed = exercise.current >= exercise.target;
  const nextEffective = Math.min(exercise.current, exercise.target);

  // Award XP strictly for progress within the target window so over-logging cannot farm infinite XP
  const effectiveRatio = Math.max(0, nextEffective - prevEffective) / exercise.target;
  let xpAwarded = Math.round(effectiveRatio * BASE_UNIT_XP_CAP);

  const wasCompleted = quest.status === "COMPLETED";
  const allCompleted = quest.exercises.every((item) => item.completed);
  let questJustCompleted = false;

  if (!wasCompleted && allCompleted) {
    quest.status = "COMPLETED";
    quest.completedAt = now;
    questJustCompleted = true;
    xpAwarded += DAILY_COMPLETION_BONUS_XP;
  }

  const savedQuest = await saveQuestProgressAndLog({
    quest,
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    primaryStat: exercise.primaryStat,
    unit: exercise.unit,
    delta: input.delta,
    newTotal: exercise.current,
    xpAwarded,
  });

  const progression = applyXpAndVitals(profile, xpAwarded);
  const updatedProfile = await updatePlayerProgression(userId, {
    level: progression.level,
    xp: progression.xp,
    xpToNextLevel: progression.xpToNextLevel,
    remainingPoints: progression.remainingPoints,
    hp: progression.hp,
    maxHp: progression.maxHp,
    mp: progression.mp,
    maxMp: progression.maxMp,
    fatigue: Math.min(100, profile.fatigue + 4),
    ...(questJustCompleted ? { streakDays: profile.streakDays + 1 } : {}),
  });

  if (!updatedProfile) {
    throw new ApiHttpError("PROFILE_NOT_FOUND", "Player profile not found.", 404);
  }

  return {
    quest: toQuestDTO(savedQuest),
    player: toPlayerProfileDTO(updatedProfile),
    xpAwarded,
    levelsGained: progression.levelsGained,
    questJustCompleted,
  };
}

/** Claims (or refuses) rewards for a completed Daily Quest atomically. */
export async function claimDailyQuestRewards(
  userId: string,
  input: ClaimQuestRewardInput,
): Promise<ClaimRewardResponse> {
  await connectToDatabase();
  const profile = await requirePlayerProfile(userId);
  const quest = await findLatestDailyQuest(userId);

  if (!quest || String(quest._id) !== input.questId) {
    throw new ApiHttpError("QUEST_NOT_FOUND", "Daily Quest not found.", 404);
  }
  if (quest.status !== "COMPLETED") {
    throw new ApiHttpError("QUEST_INCOMPLETE", "Complete all quest goals before claiming.", 409);
  }

  const selectedRewards = quest.rewardOptions.filter((opt) => input.rewardIds.includes(opt.id));
  if (input.decision === "ACCEPT" && selectedRewards.length === 0) {
    throw new ApiHttpError("INVALID_REWARD", "Select a valid reward option.", 400);
  }

  const claimedQuest = await claimQuestRewardAtomically(input.questId, userId);
  if (!claimedQuest) {
    throw new ApiHttpError("REWARD_ALREADY_CLAIMED", "Quest rewards were already claimed.", 409);
  }

  if (input.decision === "REFUSE") {
    return {
      quest: toQuestDTO(claimedQuest),
      player: toPlayerProfileDTO(profile),
      levelsGained: 0,
      appliedRewards: [],
    };
  }

  let nextRemainingPoints = profile.remainingPoints;
  let nextFatigue = profile.fatigue;
  let nextHp = profile.hp;
  let nextMp = profile.mp;
  let bonusXp = 0;
  let bonusGold = 0;

  for (const reward of selectedRewards) {
    if (reward.type === "STATUS_RECOVERY") {
      nextFatigue = 0;
      nextHp = profile.maxHp;
      nextMp = profile.maxMp;
    } else if (reward.type === "STAT_POINTS") {
      nextRemainingPoints += reward.amount ?? 3;
    } else if (reward.type === "EXPERIENCE") {
      bonusXp += reward.amount ?? 100;
    } else if (reward.type === "RANDOM_BOX") {
      bonusGold += reward.amount ?? 250;
    }
  }

  const xpProgression = applyXpAndVitals(profile, bonusXp);
  const updatedProfile = await updatePlayerProgression(userId, {
    level: xpProgression.level,
    xp: xpProgression.xp,
    xpToNextLevel: xpProgression.xpToNextLevel,
    remainingPoints:
      nextRemainingPoints + (xpProgression.remainingPoints - profile.remainingPoints),
    fatigue: nextFatigue,
    hp:
      xpProgression.levelsGained > 0 ? xpProgression.maxHp : Math.min(nextHp, xpProgression.maxHp),
    maxHp: xpProgression.maxHp,
    mp:
      xpProgression.levelsGained > 0 ? xpProgression.maxMp : Math.min(nextMp, xpProgression.maxMp),
    maxMp: xpProgression.maxMp,
    gold: profile.gold + bonusGold,
  });

  if (!updatedProfile) {
    throw new ApiHttpError("PROFILE_NOT_FOUND", "Player profile not found.", 404);
  }

  return {
    quest: toQuestDTO(claimedQuest),
    player: toPlayerProfileDTO(updatedProfile),
    levelsGained: xpProgression.levelsGained,
    appliedRewards: selectedRewards,
  };
}

/** Allocates available stat points and updates derived maxHP/maxMP vitals. */
export async function allocatePlayerStat(
  userId: string,
  input: AllocateStatPointsInput,
): Promise<{ player: PlayerProfile }> {
  await connectToDatabase();
  const profile = await requirePlayerProfile(userId);

  let allocation;
  try {
    allocation = allocateStatPoints(
      toPlainStats(profile.stats),
      profile.remainingPoints,
      input.stat,
      input.points,
    );
  } catch (error) {
    if (error instanceof RangeError) {
      throw new ApiHttpError("STAT_ALLOCATION_INVALID", error.message, 400);
    }
    throw error;
  }

  const vitals = calculateDerivedVitals(profile.level, allocation.stats);
  const hpIncrease = Math.max(0, vitals.maxHp - profile.maxHp);
  const mpIncrease = Math.max(0, vitals.maxMp - profile.maxMp);

  const updatedProfile = await updatePlayerProgression(userId, {
    stats: allocation.stats,
    remainingPoints: allocation.remainingPoints,
    maxHp: vitals.maxHp,
    maxMp: vitals.maxMp,
    hp: Math.min(vitals.maxHp, profile.hp + hpIncrease),
    mp: Math.min(vitals.maxMp, profile.mp + mpIncrease),
  });

  if (!updatedProfile) {
    throw new ApiHttpError("PROFILE_NOT_FOUND", "Player profile not found.", 404);
  }

  return { player: toPlayerProfileDTO(updatedProfile) };
}
