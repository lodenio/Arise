export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface SecureStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  deleteItem(key: string): Promise<void>;
}

export interface TokenStore {
  getTokens(): Promise<AuthTokens | null>;
  setTokens(tokens: AuthTokens): Promise<void>;
  clearTokens(): Promise<void>;
}

const ACCESS_TOKEN_KEY = "arise.auth.access_token";
const REFRESH_TOKEN_KEY = "arise.auth.refresh_token";

/** Creates an in-memory storage adapter for unit tests and non-native fallback. */
export function createMemoryStorageAdapter(): SecureStorageAdapter {
  const map = new Map<string, string>();
  return {
    async getItem(key) {
      return map.get(key) ?? null;
    },
    async setItem(key, value) {
      map.set(key, value);
    },
    async deleteItem(key) {
      map.delete(key);
    },
  };
}

/** Creates a SecureStore-backed adapter when running on iOS/Android, or memory fallback. */
async function resolveNativeSecureAdapter(): Promise<SecureStorageAdapter> {
  try {
    const SecureStore = await import("expo-secure-store");
    const available = await SecureStore.isAvailableAsync();
    if (available) {
      return {
        getItem: (key) => SecureStore.getItemAsync(key),
        setItem: (key, value) => SecureStore.setItemAsync(key, value),
        deleteItem: (key) => SecureStore.deleteItemAsync(key),
      };
    }
  } catch {
    // Fallback to in-memory storage in Node tests or unsupported environments
  }
  return createMemoryStorageAdapter();
}

/** Builds a token store bound to a specific secure storage backend. */
export function createTokenStore(adapterPromise: Promise<SecureStorageAdapter>): TokenStore {
  return {
    async getTokens() {
      const adapter = await adapterPromise;
      const [accessToken, refreshToken] = await Promise.all([
        adapter.getItem(ACCESS_TOKEN_KEY),
        adapter.getItem(REFRESH_TOKEN_KEY),
      ]);
      if (!accessToken || !refreshToken) {
        return null;
      }
      return { accessToken, refreshToken };
    },
    async setTokens(tokens) {
      const adapter = await adapterPromise;
      await Promise.all([
        adapter.setItem(ACCESS_TOKEN_KEY, tokens.accessToken),
        adapter.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken),
      ]);
    },
    async clearTokens() {
      const adapter = await adapterPromise;
      await Promise.all([
        adapter.deleteItem(ACCESS_TOKEN_KEY),
        adapter.deleteItem(REFRESH_TOKEN_KEY),
      ]);
    },
  };
}

export const defaultTokenStore = createTokenStore(resolveNativeSecureAdapter());
