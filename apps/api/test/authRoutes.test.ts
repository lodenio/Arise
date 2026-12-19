import { DEFAULT_BASE_STATS } from "@arise/shared";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/services/authService", () => ({
  registerPlayer: vi.fn(),
  loginPlayer: vi.fn(),
  refreshSession: vi.fn(),
  logoutPlayer: vi.fn(),
  getCurrentPlayer: vi.fn(),
}));

import { POST as loginPost } from "../src/app/api/auth/login/route";
import { POST as logoutPost } from "../src/app/api/auth/logout/route";
import { POST as refreshPost } from "../src/app/api/auth/refresh/route";
import { POST as registerPost } from "../src/app/api/auth/register/route";
import { GET as meGet } from "../src/app/api/me/route";
import { signAccessToken } from "../src/lib/auth";
import { authCredentialLimiter, authRefreshLimiter } from "../src/lib/http";
import * as authService from "../src/services/authService";

const MOCK_PLAYER = {
  id: "player-1",
  name: "Hunter01",
  job: "NONE",
  title: "NONE",
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  hp: 100,
  maxHp: 100,
  mp: 10,
  maxMp: 10,
  fatigue: 0,
  remainingPoints: 0,
  gold: 0,
  streakDays: 0,
  stats: DEFAULT_BASE_STATS,
};

describe("auth & /me API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authCredentialLimiter.reset();
    authRefreshLimiter.reset();
    process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/arise_test";
    process.env.JWT_ACCESS_SECRET = "test-access-secret-minimum-32-chars!";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret-minimum-32-chars";
    process.env.CORS_ALLOWED_ORIGINS = "http://localhost:8081";
  });

  it("POST /api/auth/register validates JSON, Zod schema, and creates player (201)", async () => {
    const badJsonReq = new Request("http://localhost:3001/api/auth/register", {
      method: "POST",
      body: "{bad-json",
      headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.1" },
    });
    const badJsonRes = await registerPost(badJsonReq);
    expect(badJsonRes.status).toBe(400);

    const badSchemaReq = new Request("http://localhost:3001/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email: "bad", password: "123", playerName: "A" }),
      headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.1" },
    });
    const badSchemaRes = await registerPost(badSchemaReq);
    expect(badSchemaRes.status).toBe(400);

    vi.mocked(authService.registerPlayer).mockResolvedValueOnce({
      tokens: { accessToken: "acc", refreshToken: "ref" },
      player: MOCK_PLAYER,
    });

    const validReq = new Request("http://localhost:3001/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email: "hunter@example.com",
        password: "StrongPassword123!",
        playerName: "Hunter01",
      }),
      headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.1" },
    });
    const validRes = await registerPost(validReq);
    expect(validRes.status).toBe(201);
    await expect(validRes.json()).resolves.toMatchObject({
      ok: true,
      data: { player: { name: "Hunter01" } },
    });
  });

  it("enforces rate limiting with 429 and Retry-After on repeated login attempts", async () => {
    vi.mocked(authService.loginPlayer).mockResolvedValue({
      tokens: { accessToken: "acc", refreshToken: "ref" },
      player: MOCK_PLAYER,
    });

    for (let i = 0; i < 10; i++) {
      const req = new Request("http://localhost:3001/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "hunter@example.com", password: "StrongPassword123!" }),
        headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.9" },
      });
      const res = await loginPost(req);
      expect(res.status).toBe(200);
    }

    const blockedReq = new Request("http://localhost:3001/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "hunter@example.com", password: "StrongPassword123!" }),
      headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.9" },
    });
    const blockedRes = await loginPost(blockedReq);
    expect(blockedRes.status).toBe(429);
    expect(Number(blockedRes.headers.get("Retry-After"))).toBeGreaterThan(0);
  });

  it("POST /api/auth/refresh returns fresh tokens", async () => {
    vi.mocked(authService.refreshSession).mockResolvedValueOnce({
      accessToken: "new-acc",
      refreshToken: "new-ref",
    });

    const req = new Request("http://localhost:3001/api/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken: "old-ref" }),
      headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.2" },
    });
    const res = await refreshPost(req);
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      ok: true,
      data: { tokens: { accessToken: "new-acc", refreshToken: "new-ref" } },
    });
  });

  it("protects /api/me and /api/auth/logout with Bearer JWT", async () => {
    const unauthMe = await meGet(new Request("http://localhost:3001/api/me"));
    expect(unauthMe.status).toBe(401);

    const token = await signAccessToken("user-99", process.env.JWT_ACCESS_SECRET);

    vi.mocked(authService.getCurrentPlayer).mockResolvedValueOnce(MOCK_PLAYER);
    const authedMe = await meGet(
      new Request("http://localhost:3001/api/me", {
        headers: { authorization: `Bearer ${token}` },
      }),
    );
    expect(authedMe.status).toBe(200);
    expect(authService.getCurrentPlayer).toHaveBeenCalledWith("user-99");

    vi.mocked(authService.logoutPlayer).mockResolvedValueOnce();
    const logoutRes = await logoutPost(
      new Request("http://localhost:3001/api/auth/logout", {
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
      }),
    );
    expect(logoutRes.status).toBe(200);
    expect(authService.logoutPlayer).toHaveBeenCalledWith("user-99");
  });
});
