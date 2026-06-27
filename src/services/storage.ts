import * as SecureStore from 'expo-secure-store';

const KEYS = {
  SETTINGS: 'ml_settings_v1',
  STREAK: 'ml_streak_v1',
  VOICES: 'ml_voices_v1',
};

export interface PersistedSettings {
  apiKey: string;
  readSpd: number;
  normSpd: number;
  toggles: Record<string, boolean>;
}

export interface StreakData {
  count: number;
  lastDate: string; // YYYY-MM-DD
}

export interface VoiceData {
  mom: { uri: string | null; ready: boolean };
  dad: { uri: string | null; ready: boolean };
}

async function get<T>(key: string): Promise<T | null> {
  try {
    const raw = await SecureStore.getItemAsync(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function set(key: string, value: unknown): Promise<void> {
  try {
    await SecureStore.setItemAsync(key, JSON.stringify(value));
  } catch {}
}

export const loadSettings = () => get<PersistedSettings>(KEYS.SETTINGS);
export const saveSettings = (data: PersistedSettings) => set(KEYS.SETTINGS, data);

export const loadStreak = () => get<StreakData>(KEYS.STREAK);
export const saveStreak = (data: StreakData) => set(KEYS.STREAK, data);

export const loadVoiceProfiles = () => get<VoiceData>(KEYS.VOICES);
export const saveVoiceProfiles = (data: VoiceData) => set(KEYS.VOICES, data);
