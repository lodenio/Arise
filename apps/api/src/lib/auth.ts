import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { ApiHttpError } from "./apiResponse";
import { getServerEnv } from "./env";

const BCRYPT_ROUNDS = 12;
const JWT_ISSUER = "arise-api";
const JWT_AUDIENCE = "arise-client";
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL = "7d";

export interface JwtSecretsOverride {
  accessSecret?: string;
  refreshSecret?: string;
}

export interface AccessTokenPayload {
  userId: string;
}

export interface RefreshTokenPayload {
  userId: string;
  tokenVersion: number;
}

function encodeSecret(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

/** Hashes a plaintext password using bcrypt with a cost factor of 12. */
export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
}

/** Verifies a plaintext password against a stored bcrypt hash. */
export async function verifyPassword(plainPassword: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainPassword, hash);
}

/** Signs a short-lived access JWT bound to a specific user ID. */
export async function signAccessToken(userId: string, secretOverride?: string): Promise<string> {
  const secret = secretOverride ?? getServerEnv().JWT_ACCESS_SECRET;

  return new SignJWT({ type: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_TTL)
    .sign(encodeSecret(secret));
}

/** Signs a refresh JWT bound to both user ID and revocable tokenVersion. */
export async function signRefreshToken(
  userId: string,
  tokenVersion: number,
  secretOverride?: string,
): Promise<string> {
  const secret = secretOverride ?? getServerEnv().JWT_REFRESH_SECRET;

  return new SignJWT({ type: "refresh", tv: tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(REFRESH_TOKEN_TTL)
    .sign(encodeSecret(secret));
}

/** Verifies an access JWT and rejects refresh or tampered tokens. */
export async function verifyAccessToken(
  token: string,
  secretOverride?: string,
): Promise<AccessTokenPayload> {
  const secret = secretOverride ?? getServerEnv().JWT_ACCESS_SECRET;

  try {
    const { payload } = await jwtVerify(token, encodeSecret(secret), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    if (payload.type !== "access" || typeof payload.sub !== "string" || payload.sub.length === 0) {
      throw new ApiHttpError("UNAUTHORIZED", "Invalid access token.", 401);
    }

    return { userId: payload.sub };
  } catch (error) {
    if (error instanceof ApiHttpError) {
      throw error;
    }
    throw new ApiHttpError("UNAUTHORIZED", "Invalid or expired access token.", 401);
  }
}

/** Verifies a refresh JWT and rejects access or tampered tokens. */
export async function verifyRefreshToken(
  token: string,
  secretOverride?: string,
): Promise<RefreshTokenPayload> {
  const secret = secretOverride ?? getServerEnv().JWT_REFRESH_SECRET;

  try {
    const { payload } = await jwtVerify(token, encodeSecret(secret), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    if (
      payload.type !== "refresh" ||
      typeof payload.sub !== "string" ||
      payload.sub.length === 0 ||
      typeof payload.tv !== "number"
    ) {
      throw new ApiHttpError("UNAUTHORIZED", "Invalid refresh token.", 401);
    }

    return { userId: payload.sub, tokenVersion: payload.tv };
  } catch (error) {
    if (error instanceof ApiHttpError) {
      throw error;
    }
    throw new ApiHttpError("UNAUTHORIZED", "Invalid or expired refresh token.", 401);
  }
}

/** Extracts a Bearer token from an Authorization header. */
export function extractBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) {
    return null;
  }

  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() || null;
}

/** Enforces authenticated Bearer access token on protected API routes. */
export async function requireAuth(
  request: Request,
  secretOverride?: string,
): Promise<AccessTokenPayload> {
  const token = extractBearerToken(request);
  if (!token) {
    throw new ApiHttpError("UNAUTHORIZED", "Missing Bearer authorization token.", 401);
  }

  return verifyAccessToken(token, secretOverride);
}
