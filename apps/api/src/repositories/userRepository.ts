import { DEFAULT_BASE_STATS, calculateXpForNextLevel } from "@arise/shared";
import { ApiHttpError } from "@/lib/apiResponse";
import {
  PlayerProfileModel,
  QuestModel,
  SkillModel,
  UserModel,
  type PlayerProfileDocument,
  type UserDocument,
} from "@/models";
import { createDailyQuest } from "@/repositories/questRepository";

function isMongoDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

/** Finds a user by email and explicitly includes passwordHash for login verification. */
export async function findUserByEmailWithPassword(email: string): Promise<UserDocument | null> {
  return UserModel.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
}

/** Finds a user by ID without exposing passwordHash. */
export async function findUserById(userId: string): Promise<UserDocument | null> {
  return UserModel.findById(userId);
}

/** Finds a player profile belonging to a user ID. */
export async function findPlayerProfileByUserId(
  userId: string,
): Promise<PlayerProfileDocument | null> {
  return PlayerProfileModel.findOne({ userId });
}

/** Atomically increments tokenVersion to invalidate all outstanding refresh tokens. */
export async function incrementTokenVersion(userId: string): Promise<void> {
  await UserModel.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });
}

/**
 * Creates a new user alongside their starter Level 1 PlayerProfile,
 * initial UNREAD Hypertrophy Daily Quest, and starter MUSCULARITY passive skill.
 */
export async function createPlayerAccount(params: {
  email: string;
  passwordHash: string;
  playerName: string;
}): Promise<{ user: UserDocument; profile: PlayerProfileDocument }> {
  let user: UserDocument;
  try {
    user = await UserModel.create({
      email: params.email.trim().toLowerCase(),
      passwordHash: params.passwordHash,
      tokenVersion: 0,
    });
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) {
      throw new ApiHttpError("EMAIL_TAKEN", "An account with this email already exists.", 409);
    }
    throw error;
  }

  try {
    const profile = await PlayerProfileModel.create({
      userId: user._id,
      name: params.playerName,
      job: "NONE",
      title: "NONE",
      level: 1,
      xp: 0,
      xpToNextLevel: calculateXpForNextLevel(1),
      hp: 100,
      maxHp: 100,
      mp: 10,
      maxMp: 10,
      fatigue: 0,
      remainingPoints: 0,
      gold: 0,
      streakDays: 0,
      stats: { ...DEFAULT_BASE_STATS },
    });

    await Promise.all([
      createDailyQuest({
        userId: user._id,
        streakDays: 0,
        level: 1,
        initialStatus: "UNREAD",
      }),
      SkillModel.create({
        userId: user._id,
        skillKey: "muscularity",
        name: "MUSCULARITY",
        type: "PASSIVE",
        level: 1,
        isMaxLevel: false,
        manaCost: 0,
        description: ["Stimulates muscle fiber adaptation during progressive resistance training."],
        effects: ["+5% Strength Training XP", "Tracks lean mass recovery readiness"],
      }),
    ]);

    return { user, profile };
  } catch (error) {
    // Clean up partially provisioned documents if onboarding setup fails mid-flight
    await Promise.allSettled([
      PlayerProfileModel.deleteOne({ userId: user._id }),
      QuestModel.deleteMany({ userId: user._id }),
      SkillModel.deleteMany({ userId: user._id }),
      UserModel.deleteOne({ _id: user._id }),
    ]);
    throw error;
  }
}
