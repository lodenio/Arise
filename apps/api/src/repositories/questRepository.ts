import {
  DAILY_QUEST_WARNING,
  DEFAULT_QUEST_WINDOW_MS,
  HYPERTROPHY_DAILY_QUEST_EXERCISES,
  getProgressiveOverloadTarget,
  type ExerciseUnit,
  type PlayerProfile,
  type QuestRewardOption,
  type QuestStatus,
  type StatKey,
} from "@arise/shared";
import { Types } from "mongoose";
import {
  PlayerProfileModel,
  QuestModel,
  WorkoutLogModel,
  type PlayerProfileDocument,
  type QuestDocument,
} from "@/models";

export const DEFAULT_DAILY_REWARD_OPTIONS: ReadonlyArray<QuestRewardOption> = [
  { id: "reward-recovery", slotNumber: 1, type: "STATUS_RECOVERY", label: "STATUS RECOVERY" },
  { id: "reward-stats", slotNumber: 2, type: "STAT_POINTS", label: "STAT POINTS", amount: 3 },
  { id: "reward-xp", slotNumber: 3, type: "EXPERIENCE", label: "EXPERIENCE POINTS", amount: 100 },
];

/** Builds a hypertrophy Daily Quest scaled to the player's current streak and level. */
export async function createDailyQuest(params: {
  userId: string | Types.ObjectId;
  streakDays: number;
  level: number;
  initialStatus?: QuestStatus;
  now?: Date;
}): Promise<QuestDocument> {
  const startedAt = params.now ?? new Date();
  const deadlineAt = new Date(startedAt.getTime() + DEFAULT_QUEST_WINDOW_MS);

  return QuestModel.create({
    userId: params.userId,
    title: "DAILY QUEST",
    subtitle: "GETTING READY TO BECOME POWERFUL",
    category: "DAILY",
    status: params.initialStatus ?? "UNREAD",
    exercises: HYPERTROPHY_DAILY_QUEST_EXERCISES.map((ex) => ({
      ...ex,
      target: getProgressiveOverloadTarget(ex.target, params.streakDays, params.level),
      current: 0,
      completed: false,
    })),
    rewardOptions: DEFAULT_DAILY_REWARD_OPTIONS.map((opt) => ({ ...opt })),
    warningText: DAILY_QUEST_WARNING,
    startedAt,
    deadlineAt,
    completedAt: null,
    rewardClaimed: false,
  });
}

/** Finds the player's most recent Daily Quest. */
export async function findLatestDailyQuest(userId: string): Promise<QuestDocument | null> {
  return QuestModel.findOne({ userId, category: "DAILY" }).sort({ startedAt: -1 });
}

/** Transitions a quest from UNREAD to ACTIVE. */
export async function activateQuest(questId: string): Promise<QuestDocument | null> {
  return QuestModel.findOneAndUpdate(
    { _id: questId, status: "UNREAD" },
    { $set: { status: "ACTIVE" } },
    { new: true },
  );
}

/** Marks an expired incomplete quest as FAILED. */
export async function failQuest(questId: string): Promise<QuestDocument | null> {
  return QuestModel.findOneAndUpdate(
    { _id: questId, status: { $in: ["UNREAD", "ACTIVE"] } },
    { $set: { status: "FAILED" } },
    { new: true },
  );
}

/** Saves an updated Quest document and records an append-only WorkoutLog entry. */
export async function saveQuestProgressAndLog(params: {
  quest: QuestDocument;
  exerciseId: string;
  exerciseName: string;
  primaryStat: StatKey;
  unit: ExerciseUnit;
  delta: number;
  newTotal: number;
  xpAwarded: number;
}): Promise<QuestDocument> {
  const savedQuest = await params.quest.save();
  await WorkoutLogModel.create({
    userId: params.quest.userId,
    questId: params.quest._id,
    exerciseId: params.exerciseId,
    exerciseName: params.exerciseName,
    primaryStat: params.primaryStat,
    unit: params.unit,
    delta: params.delta,
    newTotal: params.newTotal,
    xpAwarded: params.xpAwarded,
    loggedAt: new Date(),
  });
  return savedQuest;
}

/** Atomically marks a completed quest's reward as claimed to prevent double-claims. */
export async function claimQuestRewardAtomically(
  questId: string,
  userId: string,
): Promise<QuestDocument | null> {
  return QuestModel.findOneAndUpdate(
    {
      _id: questId,
      userId: new Types.ObjectId(userId),
      status: "COMPLETED",
      rewardClaimed: false,
    },
    { $set: { rewardClaimed: true } },
    { new: true },
  );
}

/** Updates mutable progression fields on a PlayerProfile document. */
export async function updatePlayerProgression(
  userId: string,
  patch: Partial<
    Pick<
      PlayerProfile,
      | "level"
      | "xp"
      | "xpToNextLevel"
      | "hp"
      | "maxHp"
      | "mp"
      | "maxMp"
      | "fatigue"
      | "remainingPoints"
      | "gold"
      | "streakDays"
      | "stats"
    >
  >,
): Promise<PlayerProfileDocument | null> {
  return PlayerProfileModel.findOneAndUpdate(
    { userId },
    { $set: patch },
    { new: true, runValidators: true },
  );
}
