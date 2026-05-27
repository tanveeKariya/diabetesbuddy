import type { GlucoseReading, InsulinLog, FoodLog, InsightMessage } from '../utils/types';
import {
  calculateAverageGlucose,
  calculateTimeInRange,
  calculateHealthScore,
  getGlucoseStatus,
} from '../utils/helpers';
import { GLUCOSE_THRESHOLDS } from '../utils/constants';

// ─── Generate Smart Insights ──────────────────────────────────────────────────

export function generateInsights(params: {
  recentReadings: GlucoseReading[];
  insulinLogs: InsulinLog[];
  foodLogs: FoodLog[];
  lastInsightDate?: string;
}): InsightMessage[] {
  const { recentReadings, insulinLogs, foodLogs } = params;
  const insights: InsightMessage[] = [];
  const now = new Date().toISOString();

  // ─── High Glucose Spike Detection ──────────────────────────────────────────

  const highReadings = recentReadings.filter(
    (r) => r.value > GLUCOSE_THRESHOLDS.high,
  );

  if (highReadings.length >= 3) {
    const afterMealHigh = highReadings.filter((r) => r.type === 'after_meal');
    if (afterMealHigh.length >= 2) {
      insights.push({
        id: `insight_spike_${Date.now()}`,
        type: 'spike',
        title: 'Post-Meal Glucose Spikes Detected',
        message:
          'Your glucose tends to spike after meals. Consider smaller portion sizes or walking 10 minutes after eating.',
        severity: 'warning',
        timestamp: now,
        isRead: false,
      });
    } else {
      insights.push({
        id: `insight_high_${Date.now()}`,
        type: 'spike',
        title: 'Elevated Glucose Readings',
        message:
          'Your recent readings have been higher than your target range. Check with your doctor if this continues.',
        severity: 'warning',
        timestamp: now,
        isRead: false,
      });
    }
  }

  // ─── Low Glucose Warning ─────────────────────────────────────────────────

  const lowReadings = recentReadings.filter((r) => r.value < GLUCOSE_THRESHOLDS.low);
  if (lowReadings.length >= 2) {
    insights.push({
      id: `insight_low_${Date.now()}`,
      type: 'warning',
      title: 'Low Glucose Episodes',
      message:
        'You have had multiple low glucose readings. Keep fast-acting carbs (juice, glucose tablets) nearby.',
      severity: 'error',
      timestamp: now,
      isRead: false,
    });
  }

  // ─── Great Time-in-Range Achievement ─────────────────────────────────────

  const values = recentReadings.map((r) => r.value);
  const tir = calculateTimeInRange(values);

  if (tir >= 80) {
    insights.push({
      id: `insight_tir_${Date.now()}`,
      type: 'achievement',
      title: 'Excellent Glucose Control! 🎉',
      message: `You're spending ${tir}% of time in your target range. Keep up the great work!`,
      severity: 'success',
      timestamp: now,
      isRead: false,
    });
  } else if (tir < 50) {
    insights.push({
      id: `insight_tir_low_${Date.now()}`,
      type: 'trend',
      title: 'Time in Range Needs Attention',
      message: `Only ${tir}% of readings are in your target range. Small lifestyle changes can make a big difference.`,
      severity: 'warning',
      timestamp: now,
      isRead: false,
    });
  }

  // ─── Missed Insulin Detection ─────────────────────────────────────────────

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayInsulin = insulinLogs.filter(
    (l) => new Date(l.timestamp) >= today,
  );

  if (todayInsulin.length === 0 && new Date().getHours() > 10) {
    insights.push({
      id: `insight_insulin_${Date.now()}`,
      type: 'missed_insulin',
      title: 'No Insulin Logged Today',
      message:
        "You haven't logged any insulin today. If you take daily insulin, make sure you haven't missed a dose.",
      severity: 'warning',
      timestamp: now,
      isRead: false,
    });
  }

  // ─── High-Carb Meal Correlation ───────────────────────────────────────────

  const highCarbMeals = foodLogs.filter(
    (f) => new Date(f.timestamp) >= today && f.carbs > 60,
  );

  if (highCarbMeals.length > 0 && highReadings.length > 0) {
    insights.push({
      id: `insight_carbs_${Date.now()}`,
      type: 'tip',
      title: 'High-Carb Meals & Glucose',
      message:
        'High-carb meals may be contributing to elevated glucose. Consider reducing portion sizes or choosing lower-glycemic foods.',
      severity: 'info',
      timestamp: now,
      isRead: false,
    });
  }

  // ─── Healthy Tip (always include one positive tip) ─────────────────────────

  const tips = [
    'Exercise for 30 minutes daily can lower average glucose by up to 15%.',
    'Drinking water regularly helps your kidneys flush excess glucose.',
    'Getting 7-8 hours of sleep improves insulin sensitivity.',
    'Stress can raise blood sugar — try deep breathing or meditation.',
    'Eating fiber-rich foods slows glucose absorption.',
  ];

  const tipIndex = new Date().getDay() % tips.length;
  insights.push({
    id: `insight_tip_${Date.now()}`,
    type: 'tip',
    title: '💡 Daily Health Tip',
    message: tips[tipIndex],
    severity: 'info',
    timestamp: now,
    isRead: false,
  });

  return insights.slice(0, 5); // Max 5 insights
}

// ─── Calculate Weekly Health Score ───────────────────────────────────────────

export function calculateWeeklyHealthScore(params: {
  readings: GlucoseReading[];
  insulinLogs: InsulinLog[];
  foodLogs: FoodLog[];
  waterLogs: { amount: number; timestamp: string }[];
  waterGoal: number;
}): number {
  const values = params.readings.map((r) => r.value);
  const tir = calculateTimeInRange(values);

  // Calculate insulin adherence (simplified: did they log at all?)
  const daysWithInsulin = new Set(
    params.insulinLogs.map((l) => new Date(l.timestamp).toDateString()),
  ).size;
  const insulinAdherence = Math.min(100, (daysWithInsulin / 7) * 100);

  // Water intake average
  const todayWater = params.waterLogs
    .filter((l) => new Date(l.timestamp) >= new Date(Date.now() - 86400000))
    .reduce((sum, l) => sum + l.amount, 0);
  const waterPercent = Math.min(100, (todayWater / params.waterGoal) * 100);

  // Meal logging
  const todayMeals = params.foodLogs.filter(
    (l) => new Date(l.timestamp) >= new Date(Date.now() - 86400000),
  ).length;
  const mealPercent = Math.min(100, (todayMeals / 3) * 100);

  return calculateHealthScore({
    timeInRange: tir,
    glucoseReadingsCount: params.readings.filter(
      (r) => new Date(r.timestamp) >= new Date(Date.now() - 86400000),
    ).length,
    insulinAdherence,
    waterIntakePercent: waterPercent,
    mealLoggingPercent: mealPercent,
  });
}
