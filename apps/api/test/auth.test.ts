import { describe, expect, it } from "vitest";
import {
  extractBearerToken,
  hashPassword,
  requireAuth,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyPassword,
  verifyRefreshToken,
} from "../src/lib/auth";

const ACCESS_SECRET = "access-secret-key-minimum-32-chars!!";
const REFRESH_SECRET = "refresh-secret-key-minimum-32-chars!";

describe("auth crypto & JWT helpers", () => {
  it("hashes and verifies passwords securely", async () => {
    const hash = await hashPassword("StrongHunterPass!2026");
    expect(hash).not.toBe("StrongHunterPass!2026");
    await expect(verifyPassword("StrongHunterPass!2026", hash)).resolves.toBe(true);
    await expect(verifyPassword("WrongPassword", hash)).resolves.toBe(false);
  });

  it("signs and verifies access & refresh tokens with strict token type isolation", async () => {
    const accessToken = await signAccessToken("user-123", ACCESS_SECRET);
    const refreshToken = await signRefreshToken("user-123", 4, REFRESH_SECRET);

    await expect(verifyAccessToken(accessToken, ACCESS_SECRET)).resolves.toEqual({
      userId: "user-123",
    });
    await expect(verifyRefreshToken(refreshToken, REFRESH_SECRET)).resolves.toEqual({
      userId: "user-123",
      tokenVersion: 4,
    });

    // Reject cross-type and wrong-secret verification attempts
    await expect(verifyRefreshToken(accessToken, ACCESS_SECRET)).rejects.toThrow();
    await expect(verifyAccessToken(refreshToken, REFRESH_SECRET)).rejects.toThrow();
    await expect(verifyAccessToken(accessToken, REFRESH_SECRET)).rejects.toThrow();
  });

  it("extracts Bearer tokens and enforces requireAuth", async () => {
    const token = await signAccessToken("player-42", ACCESS_SECRET);

    const validReq = new Request("http://localhost:3001/api/me", {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(extractBearerToken(validReq)).toBe(token);
    await expect(requireAuth(validReq, ACCESS_SECRET)).resolves.toEqual({ userId: "player-42" });

    const missingReq = new Request("http://localhost:3001/api/me");
    expect(extractBearerToken(missingReq)).toBeNull();
    await expect(requireAuth(missingReq, ACCESS_SECRET)).rejects.toThrow(
      "Missing Bearer authorization token.",
    );
  });
});
