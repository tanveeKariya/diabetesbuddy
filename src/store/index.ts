import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  UserProfile,
  GlucoseReading,
  InsulinLog,
  FoodLog,
  WaterLog,
  ReminderSettings,
  InsightMessage,
} from '../utils/types';
import { STORAGE_KEYS, DEFAULT_WATER_GOAL, DEFAULT_REMINDER_INTERVAL_HOURS } from '../utils/constants';

// ─── Auth Store ───────────────────────────────────────────────────────────────

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  biometricEnabled: boolean;
  setUser: (user: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setBiometricEnabled: (enabled: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      biometricEnabled: false,
      setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
      setLoading: (isLoading) => set({ isLoading }),
      setBiometricEnabled: (biometricEnabled) => set({ biometricEnabled }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: STORAGE_KEYS.USER_PROFILE,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ user: state.user, biometricEnabled: state.biometricEnabled }),
    },
  ),
);

// ─── Glucose Store ────────────────────────────────────────────────────────────

interface GlucoseState {
  readings: GlucoseReading[];
  isLoading: boolean;
  addReading: (reading: GlucoseReading) => void;
  updateReading: (id: string, updates: Partial<GlucoseReading>) => void;
  deleteReading: (id: string) => void;
  setReadings: (readings: GlucoseReading[]) => void;
  setLoading: (loading: boolean) => void;
}

export const useGlucoseStore = create<GlucoseState>()(
  persist(
    (set) => ({
      readings: [],
      isLoading: false,
      addReading: (reading) =>
        set((state) => ({
          readings: [reading, ...state.readings].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
          ),
        })),
      updateReading: (id, updates) =>
        set((state) => ({
          readings: state.readings.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        })),
      deleteReading: (id) =>
        set((state) => ({ readings: state.readings.filter((r) => r.id !== id) })),
      setReadings: (readings) => set({ readings }),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: STORAGE_KEYS.GLUCOSE_READINGS,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// ─── Insulin Store ────────────────────────────────────────────────────────────

interface InsulinState {
  logs: InsulinLog[];
  isLoading: boolean;
  addLog: (log: InsulinLog) => void;
  updateLog: (id: string, updates: Partial<InsulinLog>) => void;
  deleteLog: (id: string) => void;
  setLogs: (logs: InsulinLog[]) => void;
  setLoading: (loading: boolean) => void;
}

export const useInsulinStore = create<InsulinState>()(
  persist(
    (set) => ({
      logs: [],
      isLoading: false,
      addLog: (log) =>
        set((state) => ({
          logs: [log, ...state.logs].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
          ),
        })),
      updateLog: (id, updates) =>
        set((state) => ({
          logs: state.logs.map((l) => (l.id === id ? { ...l, ...updates } : l)),
        })),
      deleteLog: (id) =>
        set((state) => ({ logs: state.logs.filter((l) => l.id !== id) })),
      setLogs: (logs) => set({ logs }),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: STORAGE_KEYS.INSULIN_LOGS,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// ─── Food Store ───────────────────────────────────────────────────────────────

interface FoodState {
  logs: FoodLog[];
  isLoading: boolean;
  addLog: (log: FoodLog) => void;
  updateLog: (id: string, updates: Partial<FoodLog>) => void;
  deleteLog: (id: string) => void;
  setLogs: (logs: FoodLog[]) => void;
  setLoading: (loading: boolean) => void;
}

export const useFoodStore = create<FoodState>()(
  persist(
    (set) => ({
      logs: [],
      isLoading: false,
      addLog: (log) =>
        set((state) => ({
          logs: [log, ...state.logs].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
          ),
        })),
      updateLog: (id, updates) =>
        set((state) => ({
          logs: state.logs.map((l) => (l.id === id ? { ...l, ...updates } : l)),
        })),
      deleteLog: (id) =>
        set((state) => ({ logs: state.logs.filter((l) => l.id !== id) })),
      setLogs: (logs) => set({ logs }),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: STORAGE_KEYS.FOOD_LOGS,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// ─── Water Store ──────────────────────────────────────────────────────────────

interface WaterState {
  logs: WaterLog[];
  dailyGoal: number;
  addLog: (log: WaterLog) => void;
  setLogs: (logs: WaterLog[]) => void;
  setDailyGoal: (goal: number) => void;
}

export const useWaterStore = create<WaterState>()(
  persist(
    (set) => ({
      logs: [],
      dailyGoal: DEFAULT_WATER_GOAL,
      addLog: (log) => set((state) => ({ logs: [log, ...state.logs] })),
      setLogs: (logs) => set({ logs }),
      setDailyGoal: (dailyGoal) => set({ dailyGoal }),
    }),
    {
      name: STORAGE_KEYS.WATER_LOGS,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// ─── Reminder Store ───────────────────────────────────────────────────────────

interface ReminderState {
  settings: ReminderSettings;
  updateSettings: (updates: Partial<ReminderSettings>) => void;
}

const defaultReminderSettings: ReminderSettings = {
  glucoseReminders: true,
  glucoseIntervalHours: DEFAULT_REMINDER_INTERVAL_HOURS,
  insulinReminders: true,
  insulinTimes: ['08:00', '20:00'],
  waterReminders: true,
  waterIntervalHours: 2,
  medicationReminders: false,
  medicationTimes: ['09:00'],
};

export const useReminderStore = create<ReminderState>()(
  persist(
    (set) => ({
      settings: defaultReminderSettings,
      updateSettings: (updates) =>
        set((state) => ({ settings: { ...state.settings, ...updates } })),
    }),
    {
      name: STORAGE_KEYS.REMINDER_SETTINGS,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// ─── App UI Store (non-persisted) ─────────────────────────────────────────────

interface AppUIState {
  isDarkMode: boolean;
  insights: InsightMessage[];
  hasUnreadInsights: boolean;
  toggleDarkMode: () => void;
  setInsights: (insights: InsightMessage[]) => void;
  markInsightRead: (id: string) => void;
}

export const useAppStore = create<AppUIState>()(
  persist(
    (set) => ({
      isDarkMode: false,
      insights: [],
      hasUnreadInsights: false,
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      setInsights: (insights) =>
        set({ insights, hasUnreadInsights: insights.some((i) => !i.isRead) }),
      markInsightRead: (id) =>
        set((state) => ({
          insights: state.insights.map((i) => (i.id === id ? { ...i, isRead: true } : i)),
          hasUnreadInsights: state.insights.some((i) => i.id !== id && !i.isRead),
        })),
    }),
    {
      name: STORAGE_KEYS.THEME_MODE,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ isDarkMode: state.isDarkMode }),
    },
  ),
);
