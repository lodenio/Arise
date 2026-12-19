import type {
  AllocateStatPointsInput,
  ClaimQuestRewardInput,
  EquipInventoryItemInput,
  InventoryItem,
  LogExerciseProgressInput,
  LoginInput,
  PlayerProfile,
  Quest,
  QuestRewardOption,
  RegisterPlayerInput,
  Skill,
  TimerUrgency,
} from "@arise/shared";
import { defaultTokenStore, type AuthTokens, type TokenStore } from "./tokenStore";

export class AriseApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "AriseApiError";
    this.code = code;
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface AuthSessionResponse {
  tokens: AuthTokens;
  player: PlayerProfile;
}

export interface DailyQuestStateResponse {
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

export interface AriseApiClientOptions {
  baseUrl?: string;
  tokenStore?: TokenStore;
  fetchImpl?: typeof fetch;
}

function normalizeBaseUrl(rawUrl?: string): string {
  const url = rawUrl ?? process.env.EXPO_PUBLIC_API_URL ?? "http://127.0.0.1:3001";
  return url.replace(/\/+$/, "");
}

/**
 * Typed HTTP client for the Arise backend with single-flight 401 refresh rotation.
 */
export function createAriseApiClient(options: AriseApiClientOptions = {}) {
  const baseUrl = normalizeBaseUrl(options.baseUrl);
  const tokenStore = options.tokenStore ?? defaultTokenStore;
  const fetchFn = options.fetchImpl ?? fetch;

  let activeRefreshPromise: Promise<AuthTokens | null> | null = null;

  async function rawFetch<T>(
    path: string,
    init: RequestInit,
    accessToken?: string,
  ): Promise<{ status: number; envelope: ApiEnvelope<T> }> {
    const headers = new Headers(init.headers);
    if (init.body !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetchFn(`${baseUrl}${path}`, {
      ...init,
      headers,
    });

    const envelope = (await response.json()) as ApiEnvelope<T>;
    return { status: response.status, envelope };
  }

  async function refreshTokensSingleFlight(): Promise<AuthTokens | null> {
    if (activeRefreshPromise) {
      return activeRefreshPromise;
    }

    activeRefreshPromise = (async () => {
      const current = await tokenStore.getTokens();
      if (!current) {
        return null;
      }

      const { status, envelope } = await rawFetch<{ tokens: AuthTokens }>("/api/auth/refresh", {
        method: "POST",
        body: JSON.stringify({ refreshToken: current.refreshToken }),
      });

      if (status >= 200 && status < 300 && envelope.ok && envelope.data) {
        await tokenStore.setTokens(envelope.data.tokens);
        return envelope.data.tokens;
      }

      await tokenStore.clearTokens();
      return null;
    })();

    try {
      return await activeRefreshPromise;
    } finally {
      activeRefreshPromise = null;
    }
  }

  async function request<T>(
    path: string,
    init: RequestInit = {},
    authenticated: boolean = true,
  ): Promise<T> {
    const tokens = authenticated ? await tokenStore.getTokens() : null;
    let result = await rawFetch<T>(path, init, tokens?.accessToken);

    if (authenticated && result.status === 401 && tokens?.refreshToken) {
      const refreshed = await refreshTokensSingleFlight();
      if (refreshed) {
        result = await rawFetch<T>(path, init, refreshed.accessToken);
      }
    }

    if (result.status >= 200 && result.status < 300 && result.envelope.ok && result.envelope.data) {
      return result.envelope.data;
    }

    throw new AriseApiError(
      result.envelope.error?.code ?? "API_ERROR",
      result.envelope.error?.message ?? "Request failed.",
      result.status,
    );
  }

  return {
    async register(input: RegisterPlayerInput): Promise<AuthSessionResponse> {
      const session = await request<AuthSessionResponse>(
        "/api/auth/register",
        { method: "POST", body: JSON.stringify(input) },
        false,
      );
      await tokenStore.setTokens(session.tokens);
      return session;
    },

    async login(input: LoginInput): Promise<AuthSessionResponse> {
      const session = await request<AuthSessionResponse>(
        "/api/auth/login",
        { method: "POST", body: JSON.stringify(input) },
        false,
      );
      await tokenStore.setTokens(session.tokens);
      return session;
    },

    async logout(): Promise<void> {
      try {
        await request<{ loggedOut: boolean }>("/api/auth/logout", { method: "POST" }, true);
      } finally {
        await tokenStore.clearTokens();
      }
    },

    async getMe(): Promise<{ player: PlayerProfile }> {
      return request<{ player: PlayerProfile }>("/api/me", { method: "GET" }, true);
    },

    async getDailyQuest(): Promise<DailyQuestStateResponse> {
      return request<DailyQuestStateResponse>("/api/quests/daily", { method: "GET" }, true);
    },

    async openDailyQuest(): Promise<DailyQuestStateResponse> {
      return request<DailyQuestStateResponse>("/api/quests/daily/open", { method: "POST" }, true);
    },

    async logDailyExercise(input: LogExerciseProgressInput): Promise<LogExerciseResponse> {
      return request<LogExerciseResponse>(
        "/api/quests/daily/log",
        { method: "POST", body: JSON.stringify(input) },
        true,
      );
    },

    async claimDailyQuestRewards(input: ClaimQuestRewardInput): Promise<ClaimRewardResponse> {
      return request<ClaimRewardResponse>(
        "/api/quests/daily/claim",
        { method: "POST", body: JSON.stringify(input) },
        true,
      );
    },

    async allocateStat(input: AllocateStatPointsInput): Promise<{ player: PlayerProfile }> {
      return request<{ player: PlayerProfile }>(
        "/api/player/stats/allocate",
        { method: "POST", body: JSON.stringify(input) },
        true,
      );
    },

    async getSkills(): Promise<{ skills: Skill[] }> {
      return request<{ skills: Skill[] }>("/api/skills", { method: "GET" }, true);
    },

    async getInventory(): Promise<{ gold: number; items: InventoryItem[] }> {
      return request<{ gold: number; items: InventoryItem[] }>(
        "/api/inventory",
        { method: "GET" },
        true,
      );
    },

    async equipInventoryItem(
      input: EquipInventoryItemInput,
    ): Promise<{ items: InventoryItem[]; equippedItem: InventoryItem }> {
      return request<{ items: InventoryItem[]; equippedItem: InventoryItem }>(
        "/api/inventory/equip",
        { method: "POST", body: JSON.stringify(input) },
        true,
      );
    },
  };
}

export const ariseApi = createAriseApiClient();
