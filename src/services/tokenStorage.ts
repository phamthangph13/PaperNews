import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'papernews_access_token';
const REFRESH_TOKEN_KEY = 'papernews_refresh_token';

let SecureStore: typeof import('expo-secure-store') | null = null;

async function getStore() {
  if (Platform.OS === 'web') return null;
  if (!SecureStore) {
    SecureStore = await import('expo-secure-store');
  }
  return SecureStore;
}

export async function saveTokens(accessToken: string, refreshToken: string) {
  const store = await getStore();
  if (store) {
    await store.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    await store.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  } else {
    // Web fallback
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
}

export async function getAccessToken(): Promise<string | null> {
  const store = await getStore();
  if (store) {
    return store.getItemAsync(ACCESS_TOKEN_KEY);
  }
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
  const store = await getStore();
  if (store) {
    return store.getItemAsync(REFRESH_TOKEN_KEY);
  }
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export async function clearTokens() {
  const store = await getStore();
  if (store) {
    await store.deleteItemAsync(ACCESS_TOKEN_KEY);
    await store.deleteItemAsync(REFRESH_TOKEN_KEY);
  } else {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}
