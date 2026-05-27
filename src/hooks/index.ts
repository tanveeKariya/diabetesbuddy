import { useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useGlucoseStore, useInsulinStore, useFoodStore, useWaterStore, useAuthStore } from '../store';
import { glucoseService, insulinService, foodService } from '../firebase/firestore';
import { getDateRange } from '../utils/helpers';

// ─── useAppState Hook ─────────────────────────────────────────────────────────

export function useAppState(onChange?: (state: AppStateStatus) => void) {
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      appStateRef.current = nextAppState;
      onChange?.(nextAppState);
    });
    return () => subscription.remove();
  }, [onChange]);

  return appStateRef.current;
}

// ─── useFirebaseSync Hook ─────────────────────────────────────────────────────

export function useFirebaseSync() {
  const { user } = useAuthStore();
  const { setReadings } = useGlucoseStore();
  const { setLogs: setInsulinLogs } = useInsulinStore();
  const { setLogs: setFoodLogs } = useFoodStore();

  const syncFromFirebase = useCallback(async () => {
    if (!user) return;

    const { start, end } = getDateRange(30);

    try {
      const [glucoseData, insulinData, foodData] = await Promise.all([
        glucoseService.getByDateRange(user.uid, start, end),
        insulinService.getByDateRange(user.uid, start, end),
        foodService.getByDateRange(user.uid, start, end),
      ]);

      setReadings(glucoseData);
      setInsulinLogs(insulinData);
      setFoodLogs(foodData);
    } catch (error) {
      console.warn('[Sync] Firebase sync failed:', error);
    }
  }, [user]);

  return { syncFromFirebase };
}

// ─── useGlucoseStats Hook ─────────────────────────────────────────────────────

import {
  calculateAverageGlucose,
  calculateTimeInRange,
  estimateA1C,
  getStartOfDay,
} from '../utils/helpers';

export function useGlucoseStats() {
  const { readings } = useGlucoseStore();
  const today = getStartOfDay();

  const todayReadings = readings.filter((r) => new Date(r.timestamp) >= today);
  const values = todayReadings.map((r) => r.value);

  return {
    todayReadings,
    avgGlucose: calculateAverageGlucose(values),
    timeInRange: calculateTimeInRange(values),
    estimatedA1C: estimateA1C(calculateAverageGlucose(values)),
    lastReading: readings[0],
    readingCount: todayReadings.length,
  };
}

// ─── useTodayNutrition Hook ───────────────────────────────────────────────────

export function useTodayNutrition() {
  const { logs } = useFoodStore();
  const today = getStartOfDay();

  const todayLogs = logs.filter((l) => new Date(l.timestamp) >= today);

  return todayLogs.reduce(
    (acc, log) => ({
      calories: acc.calories + log.calories,
      carbs: acc.carbs + log.carbs,
      protein: acc.protein + log.protein,
      fat: acc.fat + log.fat,
      sugar: acc.sugar + log.sugar,
      mealCount: acc.mealCount + 1,
    }),
    { calories: 0, carbs: 0, protein: 0, fat: 0, sugar: 0, mealCount: 0 },
  );
}
