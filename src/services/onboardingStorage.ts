import { Platform } from 'react-native';

const ONBOARDING_KEY = 'papernews_onboarding_seen';

let AsyncStorage: any = null;

async function getStorage() {
  if (Platform.OS === 'web') return null;
  if (!AsyncStorage) {
    const mod = await import('@react-native-async-storage/async-storage');
    AsyncStorage = mod.default;
  }
  return AsyncStorage;
}

export async function hasSeenOnboarding(): Promise<boolean> {
  const storage = await getStorage();
  if (storage) {
    const val = await storage.getItem(ONBOARDING_KEY);
    return val === 'true';
  }
  return localStorage.getItem(ONBOARDING_KEY) === 'true';
}

export async function markOnboardingSeen(): Promise<void> {
  const storage = await getStorage();
  if (storage) {
    await storage.setItem(ONBOARDING_KEY, 'true');
  } else {
    localStorage.setItem(ONBOARDING_KEY, 'true');
  }
}
