import type { LoginInput, PlayerProfile, RegisterPlayerInput } from "@arise/shared";
import { ApiHttpError } from "@/lib/apiResponse";
import {
  hashPassword,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken,
} from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { toPlayerProfileDTO } from "@/models";
import {
  createPlayerAccount,
  findPlayerProfileByUserId,
  findUserByEmailWithPassword,
  findUserById,
  incrementTokenVersion,
} from "@/repositories/userRepository";

// Dummy bcrypt hash used to equalize response time when login email does not exist
const DUMMY_BCRYPT_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO9N2j8W0sZ1d7h5wY6y5nG2r1s3T4u5e";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthSessionResult {
  tokens: AuthTokens;
  player: PlayerProfile;
}

async function issueTokens(userId: string, tokenVersion: number): Promise<AuthTokens> {
  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(userId),
    signRefreshToken(userId, tokenVersion),
  ]);
  return { accessToken, refreshToken };
}

/** Registers a new player account and initializes starter quest/skill data. */
export async function registerPlayer(input: RegisterPlayerInput): Promise<AuthSessionResult> {
  await connectToDatabase();

  const passwordHash = await hashPassword(input.password);
  const { user, profile } = await createPlayerAccount({
    email: input.email,
    passwordHash,
    playerName: input.playerName,
  });

  const tokens = await issueTokens(String(user._id), user.tokenVersion);
  return {
    tokens,
    player: toPlayerProfileDTO(profile),
  };
}

/** Authenticates an existing player and returns fresh access + refresh JWTs. */
export async function loginPlayer(input: LoginInput): Promise<AuthSessionResult> {
  await connectToDatabase();

  const user = await findUserByEmailWithPassword(input.email);
  if (!user) {
    await verifyPassword(input.password, DUMMY_BCRYPT_HASH);
    throw new ApiHttpError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  const passwordValid = await verifyPassword(input.password, user.passwordHash);
  if (!passwordValid) {
    throw new ApiHttpError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  const profile = await findPlayerProfileByUserId(String(user._id));
  if (!profile) {
    throw new ApiHttpError("PROFILE_NOT_FOUND", "Player profile could not be loaded.", 404);
  }

  const tokens = await issueTokens(String(user._id), user.tokenVersion);
  return {
    tokens,
    player: toPlayerProfileDTO(profile),
  };
}

/** Issues a new token pair if the refresh token matches the user's live tokenVersion. */
export async function refreshSession(refreshToken: string): Promise<AuthTokens> {
  await connectToDatabase();

  const payload = await verifyRefreshToken(refreshToken);
  const user = await findUserById(payload.userId);
  if (!user || user.tokenVersion !== payload.tokenVersion) {
    throw new ApiHttpError("UNAUTHORIZED", "Session has been revoked.", 401);
  }

  return issueTokens(String(user._id), user.tokenVersion);
}

/** Revokes all active refresh tokens for a user. */
export async function logoutPlayer(userId: string): Promise<void> {
  await connectToDatabase();
  await incrementTokenVersion(userId);
}

/** Loads the authenticated player's current Status DTO. */
export async function getCurrentPlayer(userId: string): Promise<PlayerProfile> {
  await connectToDatabase();

  const profile = await findPlayerProfileByUserId(userId);
  if (!profile) {
    throw new ApiHttpError("PROFILE_NOT_FOUND", "Player profile not found.", 404);
  }

  return toPlayerProfileDTO(profile);
}
