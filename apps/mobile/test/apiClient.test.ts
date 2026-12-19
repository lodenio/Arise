import { DEFAULT_BASE_STATS } from "@arise/shared";
import { describe, expect, it, vi } from "vitest";
import { AriseApiError, createAriseApiClient, resolveApiBaseUrl } from "../src/services/api/client";
import { createMemoryStorageAdapter, createTokenStore } from "../src/services/api/tokenStore";

const MOCK_PLAYER = {
  id: "player-1",
  name: "JinWoo",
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

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("mobile secure tokenStore & API client", () => {
  it("stores, reads, and clears auth tokens", async () => {
    const store = createTokenStore(Promise.resolve(createMemoryStorageAdapter()));
    expect(await store.getTokens()).toBeNull();

    await store.setTokens({ accessToken: "acc-1", refreshToken: "ref-1" });
    expect(await store.getTokens()).toEqual({ accessToken: "acc-1", refreshToken: "ref-1" });

    await store.clearTokens();
    expect(await store.getTokens()).toBeNull();
  });

  it("persists tokens on login and refreshes automatically once on 401", async () => {
    const store = createTokenStore(Promise.resolve(createMemoryStorageAdapter()));

    const fetchMock = vi
      .fn<typeof fetch>()
      // 1. Login response
      .mockResolvedValueOnce(
        jsonResponse(
          {
            ok: true,
            data: {
              tokens: { accessToken: "acc-old", refreshToken: "ref-old" },
              player: MOCK_PLAYER,
            },
          },
          200,
        ),
      )
      // 2. First /api/me returns 401 expired
      .mockResolvedValueOnce(
        jsonResponse({ ok: false, error: { code: "UNAUTHORIZED", message: "Expired" } }, 401),
      )
      // 3. /api/auth/refresh rotates tokens
      .mockResolvedValueOnce(
        jsonResponse(
          {
            ok: true,
            data: { tokens: { accessToken: "acc-new", refreshToken: "ref-new" } },
          },
          200,
        ),
      )
      // 4. Retried /api/me succeeds with new token
      .mockResolvedValueOnce(jsonResponse({ ok: true, data: { player: MOCK_PLAYER } }, 200));

    const client = createAriseApiClient({
      baseUrl: "http://127.0.0.1:3001",
      tokenStore: store,
      fetchImpl: fetchMock,
    });

    await client.login({ email: "hunter@example.com", password: "StrongPassword123!" });
    expect(await store.getTokens()).toEqual({ accessToken: "acc-old", refreshToken: "ref-old" });

    const me = await client.getMe();
    expect(me.player.name).toBe("JinWoo");
    expect(await store.getTokens()).toEqual({ accessToken: "acc-new", refreshToken: "ref-new" });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("clears tokens when refresh fails and throws AriseApiError", async () => {
    const store = createTokenStore(Promise.resolve(createMemoryStorageAdapter()));
    await store.setTokens({ accessToken: "acc-old", refreshToken: "ref-revoked" });

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        jsonResponse({ ok: false, error: { code: "UNAUTHORIZED", message: "Expired" } }, 401),
      )
      .mockResolvedValueOnce(
        jsonResponse({ ok: false, error: { code: "UNAUTHORIZED", message: "Revoked" } }, 401),
      );

    const client = createAriseApiClient({
      baseUrl: "http://127.0.0.1:3001",
      tokenStore: store,
      fetchImpl: fetchMock,
    });

    await expect(client.getMe()).rejects.toThrow(AriseApiError);
    expect(await store.getTokens()).toBeNull();
  });

  it("derives LAN API URL from Expo Metro hostUri when env is loopback", () => {
    expect(
      resolveApiBaseUrl({
        explicitUrl: "http://127.0.0.1:3001",
        hostUri: "10.164.85.236:8081",
      }),
    ).toBe("http://10.164.85.236:3001");

    expect(
      resolveApiBaseUrl({
        explicitUrl: "https://api.arise.dev/",
        hostUri: "10.164.85.236:8081",
      }),
    ).toBe("https://api.arise.dev");

    expect(resolveApiBaseUrl({ explicitUrl: undefined, hostUri: null })).toBe(
      "http://127.0.0.1:3001",
    );
  });
});
