import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
} from 'react-native';
import { Colors, BorderRadius, Shadow, Spacing, TextStyles } from '../theme';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  color?: string;
  backgroundColor?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  style?: ViewStyle;
  onPress?: () => void;
  badge?: string;
  badgeColor?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  unit,
  subtitle,
  icon,
  color = Colors.primary[500],
  backgroundColor = Colors.surface,
  trend,
  trendValue,
  style,
  onPress,
  badge,
  badgeColor,
}) => {
  const trendConfig = {
    up: { symbol: '↑', color: Colors.error },
    down: { symbol: '↓', color: Colors.success },
    stable: { symbol: '→', color: Colors.textTertiary },
  };

  const content = (
    <View style={[styles.card, { backgroundColor }, Shadow.md, style]}>
      {/* Header Row */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: Colors.textSecondary }]}>{title}</Text>
        <View style={styles.headerRight}>
          {badge && (
            <View style={[styles.badge, { backgroundColor: badgeColor || color + '20' }]}>
              <Text style={[styles.badgeText, { color: badgeColor || color }]}>{badge}</Text>
            </View>
          )}
          {icon && (
            <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
              {icon}
            </View>
          )}
        </View>
      </View>

      {/* Value Row */}
      <View style={styles.valueRow}>
        <Text style={[styles.value, { color }]}>{value}</Text>
        {unit && <Text style={[styles.unit, { color: Colors.textTertiary }]}>{unit}</Text>}
        {trend && trendValue && (
          <View style={styles.trendContainer}>
            <Text style={[styles.trendArrow, { color: trendConfig[trend].color }]}>
              {trendConfig[trend].symbol}
            </Text>
            <Text style={[styles.trendValue, { color: trendConfig[trend].color }]}>
              {trendValue}
            </Text>
          </View>
        )}
      </View>

      {/* Subtitle */}
      {subtitle && (
        <Text style={[styles.subtitle, { color: Colors.textTertiary }]}>{subtitle}</Text>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.75}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

// ─── Glucose Value Card ───────────────────────────────────────────────────────

interface GlucoseCardProps {
  value: number;
  unit?: string;
  label?: string;
  timestamp?: string;
  style?: ViewStyle;
  large?: boolean;
}

export const GlucoseCard: React.FC<GlucoseCardProps> = ({
  value,
  unit = 'mg/dL',
  label,
  timestamp,
  style,
  large = false,
}) => {
  const getStatus = () => {
    if (value < 70) return { color: Colors.glucose.low, bg: Colors.glucose.lowBg, label: 'Low' };
    if (value <= 180) return { color: Colors.glucose.normal, bg: Colors.glucose.normalBg, label: 'Normal' };
    return { color: Colors.glucose.high, bg: Colors.glucose.highBg, label: 'High' };
  };

  const status = getStatus();

  return (
    <View style={[styles.glucoseCard, { backgroundColor: status.bg }, Shadow.md, style]}>
      <View style={styles.glucoseHeader}>
        <Text style={[styles.glucoseLabel, { color: Colors.textSecondary }]}>
          {label || 'Blood Glucose'}
        </Text>
        <View style={[styles.glucoseStatusBadge, { backgroundColor: status.color + '20' }]}>
          <View style={[styles.glucoseStatusDot, { backgroundColor: status.color }]} />
          <Text style={[styles.glucoseStatusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      <View style={styles.glucoseValueRow}>
        <Text style={[large ? styles.glucoseValueLarge : styles.glucoseValue, { color: status.color }]}>
          {value}
        </Text>
        <Text style={[styles.glucoseUnit, { color: Colors.textTertiary }]}>{unit}</Text>
      </View>

      {timestamp && (
        <Text style={[styles.glucoseTime, { color: Colors.textTertiary }]}>{timestamp}</Text>
      )}
    </View>
  );
};

// ─── Progress Ring Card ────────────────────────────────────────────────────────

interface ProgressCardProps {
  title: string;
  value: number;
  max: number;
  unit?: string;
  color?: string;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  title,
  value,
  max,
  unit,
  color = Colors.primary[500],
  icon,
  style,
}) => {
  const percent = Math.min(100, Math.round((value / max) * 100));

  return (
    <View style={[styles.progressCard, Shadow.sm, style]}>
      {icon && <View style={[styles.progressIcon, { backgroundColor: color + '15' }]}>{icon}</View>}
      <Text style={styles.progressTitle}>{title}</Text>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBarBg, { backgroundColor: color + '20' }]}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${percent}%` as any, backgroundColor: color },
            ]}
          />
        </View>
        <Text style={[styles.progressPercent, { color }]}>{percent}%</Text>
      </View>
      <Text style={styles.progressValue}>
        {value}{unit && ` ${unit}`} / {max}{unit && ` ${unit}`}
      </Text>
    </View>
  );
};

// ─── Quick Action Button ───────────────────────────────────────────────────────

interface QuickActionProps {
  icon: React.ReactNode;
  label: string;
  color?: string;
  onPress: () => void;
  style?: ViewStyle;
}

export const QuickAction: React.FC<QuickActionProps> = ({
  icon,
  label,
  color = Colors.primary[500],
  onPress,
  style,
}) => (
  <TouchableOpacity style={[styles.quickAction, style]} onPress={onPress} activeOpacity={0.75}>
    <View style={[styles.quickActionIcon, { backgroundColor: color + '15' }]}>{icon}</View>
    <Text style={[styles.quickActionLabel, { color: Colors.textSecondary }]}>{label}</Text>
  </TouchableOpacity>
);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // StatCard
  card: {
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[3],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[2],
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  title: {
    ...TextStyles.label,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  badge: {
    paddingHorizontal: Spacing[2],
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing[1],
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 32,
  },
  unit: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    marginLeft: Spacing[1],
    gap: 2,
  },
  trendArrow: {
    fontSize: 14,
    fontWeight: '700',
  },
  trendValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  subtitle: {
    ...TextStyles.caption,
    marginTop: Spacing[1],
  },

  // GlucoseCard
  glucoseCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
  },
  glucoseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[2],
  },
  glucoseLabel: {
    ...TextStyles.label,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  glucoseStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[2],
    paddingVertical: Spacing[0.5],
    borderRadius: BorderRadius.full,
    gap: Spacing[1],
  },
  glucoseStatusDot: {
    width: 6,
    height: 6,
    borderRadius: BorderRadius.full,
  },
  glucoseStatusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  glucoseValueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing[1],
  },
  glucoseValue: {
    fontSize: 40,
    fontWeight: '800',
    lineHeight: 44,
  },
  glucoseValueLarge: {
    fontSize: 56,
    fontWeight: '800',
    lineHeight: 60,
  },
  glucoseUnit: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  glucoseTime: {
    ...TextStyles.caption,
    marginTop: Spacing[1],
  },

  // ProgressCard
  progressCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
    flex: 1,
  },
  progressIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing[2],
  },
  progressTitle: {
    ...TextStyles.label,
    color: Colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing[2],
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    marginBottom: Spacing[1],
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '700',
    minWidth: 36,
    textAlign: 'right',
  },
  progressValue: {
    ...TextStyles.caption,
    color: Colors.textTertiary,
  },

  // QuickAction
  quickAction: {
    alignItems: 'center',
    gap: Spacing[1.5],
    flex: 1,
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionLabel: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
});
