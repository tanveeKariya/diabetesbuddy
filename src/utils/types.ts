// ─── Core Data Types ─────────────────────────────────────────────────────────

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  diabetesType?: 'type1' | 'type2' | 'gestational' | 'prediabetes' | 'other';
  targetGlucoseMin: number;
  targetGlucoseMax: number;
  doctorName?: string;
  doctorEmail?: string;
  weight?: number;
  height?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GlucoseReading {
  id: string;
  userId: string;
  value: number; // mg/dL
  type: 'fasting' | 'before_meal' | 'after_meal' | 'bedtime' | 'random';
  notes?: string;
  timestamp: string; // ISO string
  mealId?: string;   // linked meal
  createdAt: string;
  updatedAt: string;
  isSynced: boolean;
}

export interface InsulinLog {
  id: string;
  userId: string;
  dose: number;   // units
  type: 'rapid_acting' | 'short_acting' | 'intermediate' | 'long_acting' | 'mixed';
  brandName?: string;
  notes?: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
  isSynced: boolean;
}

export interface FoodLog {
  id: string;
  userId: string;
  name: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'drink';
  calories: number;
  carbs: number;       // grams
  protein: number;     // grams
  fat: number;         // grams
  sugar: number;       // grams
  fiber?: number;      // grams
  servingSize?: string;
  photoUrl?: string;
  notes?: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
  isSynced: boolean;
}

export interface WaterLog {
  id: string;
  userId: string;
  amount: number;   // ml
  timestamp: string;
  createdAt: string;
  isSynced: boolean;
}

export interface ReminderSettings {
  glucoseReminders: boolean;
  glucoseIntervalHours: number;
  insulinReminders: boolean;
  insulinTimes: string[];   // e.g. ["08:00", "20:00"]
  waterReminders: boolean;
  waterIntervalHours: number;
  medicationReminders: boolean;
  medicationTimes: string[];
}

export interface DashboardStats {
  todayReadings: GlucoseReading[];
  avgGlucose: number;
  timeInRange: number;
  lastReading?: GlucoseReading;
  lastInsulin?: InsulinLog;
  todayCarbs: number;
  todayCalories: number;
  waterToday: number;
  healthScore: number;
  estimatedA1C: number;
}

export interface InsightMessage {
  id: string;
  type: 'spike' | 'missed_insulin' | 'trend' | 'achievement' | 'warning' | 'tip';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'success' | 'error';
  timestamp: string;
  isRead: boolean;
}

export interface WeeklyReport {
  startDate: string;
  endDate: string;
  avgGlucose: number;
  timeInRange: number;
  totalReadings: number;
  totalInsulinDose: number;
  avgCarbs: number;
  avgCalories: number;
  avgWater: number;
  healthScore: number;
  insights: InsightMessage[];
}

export interface ChartDataPoint {
  x: number | Date;
  y: number;
  label?: string;
}
