// Glucose thresholds (mg/dL)
export const GLUCOSE_THRESHOLDS = {
  criticalLow: 54,
  low: 70,
  normalMin: 70,
  normalMax: 180,
  high: 180,
  criticalHigh: 250,
};

// Glucose reading types
export type GlucoseReadingType = 'fasting' | 'before_meal' | 'after_meal' | 'bedtime' | 'random';

export const GLUCOSE_READING_TYPES: Record<GlucoseReadingType, { label: string; icon: string; description: string }> = {
  fasting: { label: 'Fasting', icon: '🌙', description: 'Before eating (8+ hours)' },
  before_meal: { label: 'Before Meal', icon: '🍽️', description: 'Right before eating' },
  after_meal: { label: 'After Meal', icon: '✅', description: '2 hours after eating' },
  bedtime: { label: 'Bedtime', icon: '🛏️', description: 'Before sleep' },
  random: { label: 'Random', icon: '📊', description: 'Any time of day' },
};

// Insulin types
export type InsulinType = 'rapid_acting' | 'short_acting' | 'intermediate' | 'long_acting' | 'mixed';

export const INSULIN_TYPES: Record<InsulinType, { label: string; color: string; duration: string }> = {
  rapid_acting: { label: 'Rapid Acting', color: '#3B82F6', duration: '2-4 hours' },
  short_acting: { label: 'Short Acting', color: '#14B8A6', duration: '4-8 hours' },
  intermediate: { label: 'Intermediate', color: '#8B5CF6', duration: '10-16 hours' },
  long_acting: { label: 'Long Acting', color: '#F59E0B', duration: '20-24 hours' },
  mixed: { label: 'Mixed', color: '#EC4899', duration: 'Varies' },
};

// Meal categories
export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'drink';

export const MEAL_CATEGORIES: Record<MealCategory, { label: string; icon: string; color: string }> = {
  breakfast: { label: 'Breakfast', icon: '🌅', color: '#F59E0B' },
  lunch: { label: 'Lunch', icon: '☀️', color: '#22C55E' },
  dinner: { label: 'Dinner', icon: '🌙', color: '#3B82F6' },
  snack: { label: 'Snack', icon: '🍎', color: '#EC4899' },
  drink: { label: 'Drink', icon: '💧', color: '#06B6D4' },
};

// Health score bands
export const HEALTH_SCORE_BANDS = {
  excellent: { min: 85, label: 'Excellent', color: '#22C55E' },
  good: { min: 70, label: 'Good', color: '#84CC16' },
  fair: { min: 55, label: 'Fair', color: '#F59E0B' },
  poor: { min: 0, label: 'Needs Attention', color: '#EF4444' },
};

// App constants
export const APP_NAME = 'Diabetes Buddy';
export const APP_VERSION = '1.0.0';
export const GLUCOSE_UNIT = 'mg/dL';
export const DEFAULT_WATER_GOAL = 2500; // ml
export const DEFAULT_REMINDER_INTERVAL_HOURS = 3;
export const MAX_NOTES_LENGTH = 500;
export const DATE_FORMAT = 'MMM dd, yyyy';
export const TIME_FORMAT = 'h:mm a';
export const DATETIME_FORMAT = 'MMM dd, h:mm a';

// AsyncStorage keys
export const STORAGE_KEYS = {
  USER_PROFILE: '@db_user_profile',
  THEME_MODE: '@db_theme_mode',
  ONBOARDING_DONE: '@db_onboarding_done',
  GLUCOSE_READINGS: '@db_glucose_readings',
  INSULIN_LOGS: '@db_insulin_logs',
  FOOD_LOGS: '@db_food_logs',
  WATER_LOGS: '@db_water_logs',
  REMINDER_SETTINGS: '@db_reminder_settings',
  BIOMETRIC_ENABLED: '@db_biometric_enabled',
  LAST_SYNC: '@db_last_sync',
};

// Firebase collection paths
export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  GLUCOSE: 'glucose',
  INSULIN: 'insulin',
  FOOD: 'food',
  WATER: 'water',
  INSIGHTS: 'insights',
};
