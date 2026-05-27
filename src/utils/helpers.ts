import { GLUCOSE_THRESHOLDS } from './constants';

// ─── Glucose Helpers ────────────────────────────────────────────────────────

export type GlucoseStatus = 'critical_low' | 'low' | 'normal' | 'high' | 'critical_high';

export function getGlucoseStatus(value: number): GlucoseStatus {
  if (value < GLUCOSE_THRESHOLDS.criticalLow) return 'critical_low';
  if (value < GLUCOSE_THRESHOLDS.low) return 'low';
  if (value <= GLUCOSE_THRESHOLDS.normalMax) return 'normal';
  if (value < GLUCOSE_THRESHOLDS.criticalHigh) return 'high';
  return 'critical_high';
}

export function getGlucoseColor(value: number): string {
  const status = getGlucoseStatus(value);
  switch (status) {
    case 'critical_low': return '#DC2626';
    case 'low': return '#EF4444';
    case 'normal': return '#22C55E';
    case 'high': return '#F59E0B';
    case 'critical_high': return '#DC2626';
  }
}

export function getGlucoseStatusLabel(value: number): string {
  const status = getGlucoseStatus(value);
  switch (status) {
    case 'critical_low': return 'Critical Low';
    case 'low': return 'Low';
    case 'normal': return 'Normal';
    case 'high': return 'High';
    case 'critical_high': return 'Very High';
  }
}

export function getGlucoseTrendArrow(current: number, previous: number): string {
  const diff = current - previous;
  if (diff > 30) return '↑↑';
  if (diff > 10) return '↑';
  if (diff > -10) return '→';
  if (diff > -30) return '↓';
  return '↓↓';
}

export function calculateTimeInRange(readings: number[]): number {
  if (readings.length === 0) return 0;
  const inRange = readings.filter(
    (r) => r >= GLUCOSE_THRESHOLDS.normalMin && r <= GLUCOSE_THRESHOLDS.normalMax,
  ).length;
  return Math.round((inRange / readings.length) * 100);
}

export function calculateAverageGlucose(readings: number[]): number {
  if (readings.length === 0) return 0;
  return Math.round(readings.reduce((sum, r) => sum + r, 0) / readings.length);
}

export function estimateA1C(avgGlucose: number): number {
  // Formula: eA1C = (avgGlucose + 46.7) / 28.7
  return parseFloat(((avgGlucose + 46.7) / 28.7).toFixed(1));
}

// ─── Date & Time Helpers ────────────────────────────────────────────────────

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${formatDate(d)}, ${formatTime(d)}`;
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(d);
}

export function getStartOfDay(date?: Date): Date {
  const d = date ? new Date(date) : new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getEndOfDay(date?: Date): Date {
  const d = date ? new Date(date) : new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

export function getDateRange(days: number): { start: Date; end: Date } {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  start.setHours(0, 0, 0, 0);
  return { start, end };
}

// ─── Health Score ────────────────────────────────────────────────────────────

export function calculateHealthScore(params: {
  timeInRange: number;        // 0-100
  glucoseReadingsCount: number;
  insulinAdherence: number;   // 0-100
  waterIntakePercent: number; // 0-100
  mealLoggingPercent: number; // 0-100
}): number {
  const weights = {
    timeInRange: 0.4,
    readings: 0.2,
    insulin: 0.2,
    water: 0.1,
    meals: 0.1,
  };

  const readingsScore = Math.min(100, (params.glucoseReadingsCount / 4) * 100);

  return Math.round(
    params.timeInRange * weights.timeInRange +
    readingsScore * weights.readings +
    params.insulinAdherence * weights.insulin +
    params.waterIntakePercent * weights.water +
    params.mealLoggingPercent * weights.meals,
  );
}

// ─── Number Formatting ────────────────────────────────────────────────────────

export function formatNumber(value: number, decimals = 0): string {
  return value.toFixed(decimals);
}

export function formatUnits(value: number, unit: string): string {
  return `${value} ${unit}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// ─── Validation ──────────────────────────────────────────────────────────────

export function isValidGlucose(value: number): boolean {
  return value >= 20 && value <= 600;
}

export function isValidInsulinDose(value: number): boolean {
  return value > 0 && value <= 100;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ─── Array Helpers ────────────────────────────────────────────────────────────

export function groupByDay<T extends { timestamp: string | Date }>(items: T[]): Record<string, T[]> {
  return items.reduce<Record<string, T[]>>((groups, item) => {
    const day = formatDate(item.timestamp);
    groups[day] = groups[day] ? [...groups[day], item] : [item];
    return groups;
  }, {});
}

export function getLast24HoursReadings<T extends { timestamp: string | Date }>(items: T[]): T[] {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return items.filter((item) => new Date(item.timestamp) >= cutoff);
}
