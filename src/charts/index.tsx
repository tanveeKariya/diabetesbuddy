import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Colors, BorderRadius, Shadow, Spacing, TextStyles } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Glucose Chart (simplified bar chart) ─────────────────────────────────────

interface GlucoseDataPoint {
  time: string;
  value: number;
}

interface GlucoseChartProps {
  data: GlucoseDataPoint[];
  targetMin?: number;
  targetMax?: number;
  title?: string;
}

export const GlucoseBarChart: React.FC<GlucoseChartProps> = ({
  data,
  targetMin = 70,
  targetMax = 180,
  title = '24-Hour Glucose',
}) => {
  if (!data || data.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <View style={styles.emptyChart}>
          <Text style={styles.emptyChartText}>No data available</Text>
        </View>
      </View>
    );
  }

  const maxVal = Math.max(...data.map((d) => d.value), targetMax + 20);
  const minVal = Math.min(...data.map((d) => d.value), targetMin - 20);
  const range = maxVal - minVal;

  const getBarHeight = (value: number) => {
    const chartHeight = 120;
    return ((value - minVal) / range) * chartHeight;
  };

  const getBarColor = (value: number) => {
    if (value < targetMin) return Colors.glucose.low;
    if (value > targetMax) return Colors.glucose.high;
    return Colors.glucose.normal;
  };

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>{title}</Text>

      {/* Target Range Indicator */}
      <View style={styles.chartLegend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.glucose.low }]} />
          <Text style={styles.legendText}>Low (&lt;{targetMin})</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.glucose.normal }]} />
          <Text style={styles.legendText}>Normal</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.glucose.high }]} />
          <Text style={styles.legendText}>High (&gt;{targetMax})</Text>
        </View>
      </View>

      {/* Chart */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.barsContainer}>
          {data.map((point, index) => (
            <View key={index} style={styles.barWrapper}>
              <Text style={styles.barValue}>{point.value}</Text>
              <View style={styles.barBg}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: getBarHeight(point.value),
                      backgroundColor: getBarColor(point.value),
                    },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{point.time}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

// ─── Weekly Trend Chart (line chart simulation) ────────────────────────────────

interface WeeklyDataPoint {
  day: string;
  avg: number;
  min: number;
  max: number;
}

interface WeeklyTrendChartProps {
  data: WeeklyDataPoint[];
  targetMin?: number;
  targetMax?: number;
}

export const WeeklyTrendChart: React.FC<WeeklyTrendChartProps> = ({
  data,
  targetMin = 70,
  targetMax = 180,
}) => {
  if (!data || data.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Weekly Trend</Text>
        <View style={styles.emptyChart}>
          <Text style={styles.emptyChartText}>No weekly data</Text>
        </View>
      </View>
    );
  }

  const maxVal = Math.max(...data.map((d) => d.max), targetMax + 20);
  const minVal = Math.min(...data.map((d) => d.min), targetMin - 20);
  const range = maxVal - minVal;
  const chartHeight = 100;

  const getY = (value: number) =>
    chartHeight - ((value - minVal) / range) * chartHeight;

  const getColor = (avg: number) => {
    if (avg < targetMin) return Colors.glucose.low;
    if (avg > targetMax) return Colors.glucose.high;
    return Colors.glucose.normal;
  };

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>Weekly Average</Text>
      <View style={styles.weeklyChart}>
        {data.map((point, index) => {
          const color = getColor(point.avg);
          const barHeight = Math.max(8, ((point.avg - minVal) / range) * chartHeight);

          return (
            <View key={index} style={styles.weeklyBarWrapper}>
              <Text style={[styles.weeklyAvgLabel, { color }]}>{point.avg}</Text>
              <View style={styles.weeklyBarBg}>
                <View
                  style={[
                    styles.weeklyBar,
                    { height: barHeight, backgroundColor: color },
                  ]}
                />
              </View>
              <Text style={styles.weeklyDayLabel}>{point.day}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

// ─── Time-in-Range Ring ────────────────────────────────────────────────────────

interface TimeInRangeProps {
  inRange: number;  // percentage 0-100
  low: number;
  high: number;
}

export const TimeInRangeDisplay: React.FC<TimeInRangeProps> = ({
  inRange,
  low,
  high,
}) => {
  const veryHigh = 0;
  const normal = inRange;
  const lowPct = low;
  const highPct = high;

  return (
    <View style={styles.tirContainer}>
      <View style={styles.tirRingOuter}>
        <View style={styles.tirRingInner}>
          <Text style={styles.tirPercent}>{inRange}%</Text>
          <Text style={styles.tirLabel}>In Range</Text>
        </View>
      </View>

      <View style={styles.tirLegend}>
        <TirLegendItem color={Colors.glucose.normal} label="In Range" value={`${inRange}%`} />
        <TirLegendItem color={Colors.glucose.high} label="High" value={`${highPct}%`} />
        <TirLegendItem color={Colors.glucose.low} label="Low" value={`${lowPct}%`} />
      </View>
    </View>
  );
};

const TirLegendItem: React.FC<{ color: string; label: string; value: string }> = ({
  color,
  label,
  value,
}) => (
  <View style={styles.tirLegendItem}>
    <View style={[styles.tirLegendDot, { backgroundColor: color }]} />
    <Text style={styles.tirLegendLabel}>{label}</Text>
    <Text style={[styles.tirLegendValue, { color }]}>{value}</Text>
  </View>
);

// ─── Macro Progress Bars ───────────────────────────────────────────────────────

interface MacroBarProps {
  label: string;
  value: number;
  max: number;
  color: string;
  unit?: string;
}

export const MacroBar: React.FC<MacroBarProps> = ({
  label,
  value,
  max,
  color,
  unit = 'g',
}) => {
  const pct = Math.min(100, (value / max) * 100);

  return (
    <View style={styles.macroBar}>
      <View style={styles.macroBarHeader}>
        <Text style={styles.macroBarLabel}>{label}</Text>
        <Text style={[styles.macroBarValue, { color }]}>
          {value}{unit} / {max}{unit}
        </Text>
      </View>
      <View style={[styles.macroBarBg, { backgroundColor: color + '20' }]}>
        <View
          style={[styles.macroBarFill, { width: `${pct}%` as any, backgroundColor: color }]}
        />
      </View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  chartContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
    ...Shadow.md,
    marginBottom: Spacing[3],
  },
  chartTitle: {
    ...TextStyles.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing[3],
  },
  chartLegend: {
    flexDirection: 'row',
    gap: Spacing[4],
    marginBottom: Spacing[3],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[1],
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
  },
  legendText: {
    fontSize: 11,
    color: Colors.textTertiary,
    fontWeight: '500',
  },

  // Bar chart
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing[2],
    paddingBottom: Spacing[2],
    minWidth: '100%',
  },
  barWrapper: {
    alignItems: 'center',
    width: 36,
  },
  barValue: {
    fontSize: 9,
    color: Colors.textTertiary,
    marginBottom: 2,
    fontWeight: '600',
  },
  barBg: {
    width: 24,
    height: 120,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.neutral[100],
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: BorderRadius.xs,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 9,
    color: Colors.textTertiary,
    marginTop: 4,
    textAlign: 'center',
  },
  emptyChart: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.neutral[50],
    borderRadius: BorderRadius.md,
  },
  emptyChartText: {
    color: Colors.textTertiary,
    fontSize: 13,
  },

  // Weekly chart
  weeklyChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing[2],
    height: 120,
    paddingBottom: Spacing[4],
  },
  weeklyBarWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  weeklyAvgLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 2,
  },
  weeklyBarBg: {
    width: '80%',
    maxWidth: 32,
    backgroundColor: Colors.neutral[100],
    borderRadius: BorderRadius.xs,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    height: 100,
  },
  weeklyBar: {
    width: '100%',
    borderRadius: BorderRadius.xs,
  },
  weeklyDayLabel: {
    fontSize: 10,
    color: Colors.textTertiary,
    marginTop: 4,
    fontWeight: '600',
  },

  // Time in Range
  tirContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[5],
  },
  tirRingOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.glucose.normalBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 8,
    borderColor: Colors.glucose.normal,
  },
  tirRingInner: {
    alignItems: 'center',
  },
  tirPercent: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.glucose.normal,
  },
  tirLabel: {
    fontSize: 9,
    color: Colors.textTertiary,
    fontWeight: '500',
    textAlign: 'center',
  },
  tirLegend: {
    flex: 1,
    gap: Spacing[2],
  },
  tirLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  tirLegendDot: {
    width: 10,
    height: 10,
    borderRadius: BorderRadius.full,
  },
  tirLegendLabel: {
    flex: 1,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  tirLegendValue: {
    fontSize: 13,
    fontWeight: '700',
  },

  // Macro Bar
  macroBar: {
    marginBottom: Spacing[3],
  },
  macroBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing[1],
  },
  macroBarLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  macroBarValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  macroBarBg: {
    height: 6,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  macroBarFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
});
