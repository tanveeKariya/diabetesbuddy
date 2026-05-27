import React, { useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Colors, BorderRadius, Spacing, Shadow, TextStyles } from '../../theme';
import { StatCard, GlucoseCard, ProgressCard, QuickAction } from '../../components/cards';
import { SectionHeader, EmptyState, SkeletonCard } from '../../components/ui';
import { GlucoseBarChart, WeeklyTrendChart, TimeInRangeDisplay } from '../../charts';
import {
  useGlucoseStore,
  useInsulinStore,
  useFoodStore,
  useWaterStore,
  useAuthStore,
  useAppStore,
} from '../../store';
import {
  calculateAverageGlucose,
  calculateTimeInRange,
  estimateA1C,
  formatRelativeTime,
  getStartOfDay,
  getLast24HoursReadings,
} from '../../utils/helpers';
import { generateInsights } from '../../services/analytics';
import { GLUCOSE_UNIT } from '../../utils/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function DashboardScreen() {
  const { user } = useAuthStore();
  const { readings, isLoading: glucoseLoading } = useGlucoseStore();
  const { logs: insulinLogs } = useInsulinStore();
  const { logs: foodLogs } = useFoodStore();
  const { logs: waterLogs, dailyGoal: waterGoal } = useWaterStore();
  const { setInsights } = useAppStore();
  const [refreshing, setRefreshing] = React.useState(false);

  // ─── Computed Values ────────────────────────────────────────────────────────

  const today = getStartOfDay();
  const todayReadings = readings.filter((r) => new Date(r.timestamp) >= today);
  const last24hReadings = getLast24HoursReadings(readings);

  const glucoseValues = todayReadings.map((r) => r.value);
  const avgGlucose = calculateAverageGlucose(glucoseValues);
  const timeInRange = calculateTimeInRange(glucoseValues);
  const estimatedA1c = estimateA1C(avgGlucose);
  const lastReading = readings[0];
  const lastInsulin = insulinLogs[0];

  const todayCarbs = foodLogs
    .filter((f) => new Date(f.timestamp) >= today)
    .reduce((s, f) => s + f.carbs, 0);

  const todayCalories = foodLogs
    .filter((f) => new Date(f.timestamp) >= today)
    .reduce((s, f) => s + f.calories, 0);

  const todayWater = waterLogs
    .filter((w) => new Date(w.timestamp) >= today)
    .reduce((s, w) => s + w.amount, 0);

  // ─── Chart Data ─────────────────────────────────────────────────────────────

  const chartData = last24hReadings
    .slice(0, 12)
    .reverse()
    .map((r) => ({
      time: new Date(r.timestamp).toLocaleTimeString('en-US', {
        hour: 'numeric',
        hour12: true,
      }),
      value: r.value,
    }));

  // Weekly data (mock - in production, calculate from weekly readings)
  const weeklyData = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => {
    const dayReadings = readings.filter((r) => {
      const d = new Date(r.timestamp);
      const dayIndex = d.getDay();
      return dayIndex === i;
    });
    const vals = dayReadings.map((r) => r.value);
    const avg = calculateAverageGlucose(vals);
    return {
      day,
      avg: avg || 0,
      min: vals.length ? Math.min(...vals) : 0,
      max: vals.length ? Math.max(...vals) : 0,
    };
  });

  // ─── Insights ───────────────────────────────────────────────────────────────

  useEffect(() => {
    if (readings.length > 0) {
      const insights = generateInsights({
        recentReadings: last24hReadings,
        insulinLogs: insulinLogs.slice(0, 20),
        foodLogs: foodLogs.slice(0, 20),
      });
      setInsights(insights);
    }
  }, [readings.length, insulinLogs.length]);

  // ─── Refresh ─────────────────────────────────────────────────────────────────

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // In production: re-sync from Firestore
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  // ─── Greeting ────────────────────────────────────────────────────────────────

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // ─── Time in Range breakdown (estimated) ──────────────────────────────────

  const lowPct = Math.round(
    (glucoseValues.filter((v) => v < 70).length / Math.max(glucoseValues.length, 1)) * 100,
  );
  const highPct = Math.round(
    (glucoseValues.filter((v) => v > 180).length / Math.max(glucoseValues.length, 1)) * 100,
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary[500]}
          />
        }
      >
        {/* ─── Header ───────────────────────────────────────────────────── */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <Text style={styles.userName}>{user?.displayName?.split(' ')[0] || 'Friend'}</Text>
          </View>
          <View style={[styles.avatarContainer, Shadow.blue]}>
            <Text style={styles.avatar}>
              {(user?.displayName || 'U')[0].toUpperCase()}
            </Text>
          </View>
        </View>

        {/* ─── Current Glucose Hero ──────────────────────────────────────── */}
        {glucoseLoading ? (
          <SkeletonCard style={{ marginBottom: Spacing[3], height: 130 }} />
        ) : lastReading ? (
          <GlucoseCard
            value={lastReading.value}
            label="Last Reading"
            timestamp={formatRelativeTime(lastReading.timestamp)}
            style={{ marginBottom: Spacing[3] }}
            large
          />
        ) : (
          <View style={[styles.noReadingCard, Shadow.md]}>
            <Text style={styles.noReadingEmoji}>🩸</Text>
            <Text style={styles.noReadingTitle}>No Readings Yet</Text>
            <Text style={styles.noReadingText}>
              Add your first glucose reading to get started
            </Text>
          </View>
        )}

        {/* ─── Quick Actions ─────────────────────────────────────────────── */}
        <View style={[styles.quickActionsCard, Shadow.md]}>
          <Text style={styles.quickActionsTitle}>Quick Log</Text>
          <View style={styles.quickActionsRow}>
            <QuickAction
              icon={<Text style={styles.qaIcon}>🩸</Text>}
              label="Glucose"
              color={Colors.primary[500]}
              onPress={() => {}}
            />
            <QuickAction
              icon={<Text style={styles.qaIcon}>💉</Text>}
              label="Insulin"
              color={Colors.teal[500]}
              onPress={() => {}}
            />
            <QuickAction
              icon={<Text style={styles.qaIcon}>🍽️</Text>}
              label="Meal"
              color={Colors.warning}
              onPress={() => {}}
            />
            <QuickAction
              icon={<Text style={styles.qaIcon}>💧</Text>}
              label="Water"
              color={Colors.info}
              onPress={() => {}}
            />
          </View>
        </View>

        {/* ─── Stats Row ─────────────────────────────────────────────────── */}
        <View style={styles.statsRow}>
          <StatCard
            title="Avg Glucose"
            value={avgGlucose || '--'}
            unit={GLUCOSE_UNIT}
            subtitle={`${todayReadings.length} readings today`}
            color={Colors.primary[600]}
            style={{ flex: 1, marginRight: Spacing[2] }}
          />
          <StatCard
            title="Est. A1C"
            value={avgGlucose ? estimatedA1c : '--'}
            unit="%"
            subtitle="Estimated"
            color={estimatedA1c < 7 ? Colors.success : Colors.warning}
            style={{ flex: 1 }}
          />
        </View>

        {/* ─── Time in Range ─────────────────────────────────────────────── */}
        <View style={[styles.card, Shadow.md, { marginBottom: Spacing[3] }]}>
          <SectionHeader title="Time in Range" />
          <TimeInRangeDisplay
            inRange={timeInRange}
            low={lowPct}
            high={highPct}
          />
        </View>

        {/* ─── 24h Glucose Chart ─────────────────────────────────────────── */}
        {chartData.length > 0 && (
          <GlucoseBarChart
            data={chartData}
            targetMin={user?.targetGlucoseMin || 70}
            targetMax={user?.targetGlucoseMax || 180}
          />
        )}

        {/* ─── Today's Nutrition ─────────────────────────────────────────── */}
        <View style={[styles.card, Shadow.md, { marginBottom: Spacing[3] }]}>
          <SectionHeader title="Today's Nutrition" />
          <View style={styles.nutritionRow}>
            <StatCard
              title="Calories"
              value={todayCalories}
              unit="kcal"
              color={Colors.warning}
              style={{ flex: 1, marginRight: Spacing[2] }}
            />
            <StatCard
              title="Carbs"
              value={todayCarbs}
              unit="g"
              color={Colors.error}
              style={{ flex: 1 }}
            />
          </View>
        </View>

        {/* ─── Water Progress ─────────────────────────────────────────────── */}
        <View style={styles.progressRow}>
          <ProgressCard
            title="Water"
            value={todayWater}
            max={waterGoal}
            unit="ml"
            color={Colors.info}
            icon={<Text style={{ fontSize: 18 }}>💧</Text>}
            style={{ marginRight: Spacing[2] }}
          />
          <ProgressCard
            title="Insulin"
            value={insulinLogs.filter((l) => new Date(l.timestamp) >= today).length}
            max={2}
            unit="doses"
            color={Colors.teal[500]}
            icon={<Text style={{ fontSize: 18 }}>💉</Text>}
          />
        </View>

        {/* ─── Weekly Trend ─────────────────────────────────────────────── */}
        {weeklyData.some((d) => d.avg > 0) && (
          <WeeklyTrendChart
            data={weeklyData}
            targetMin={user?.targetGlucoseMin || 70}
            targetMax={user?.targetGlucoseMax || 180}
          />
        )}

        {/* ─── Last Insulin ─────────────────────────────────────────────── */}
        {lastInsulin && (
          <View style={[styles.card, Shadow.md, { marginBottom: Spacing[3] }]}>
            <SectionHeader title="Last Insulin" />
            <View style={styles.lastInsulinRow}>
              <View
                style={[
                  styles.insulinBadge,
                  { backgroundColor: Colors.teal[100] },
                ]}
              >
                <Text style={styles.insulinBadgeText}>💉</Text>
              </View>
              <View style={styles.insulinInfo}>
                <Text style={styles.insulinDose}>
                  {lastInsulin.dose} units
                </Text>
                <Text style={styles.insulinType}>
                  {lastInsulin.type.replace(/_/g, ' ')}
                </Text>
                <Text style={styles.insulinTime}>
                  {formatRelativeTime(lastInsulin.timestamp)}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: Spacing[10] }} />
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: Spacing[4],
    paddingTop: Spacing[2],
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[4],
    paddingTop: Spacing[2],
  },
  greeting: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary[600],
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  noReadingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing[6],
    alignItems: 'center',
    marginBottom: Spacing[3],
  },
  noReadingEmoji: {
    fontSize: 36,
    marginBottom: Spacing[2],
  },
  noReadingTitle: {
    ...TextStyles.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing[1],
  },
  noReadingText: {
    color: Colors.textTertiary,
    fontSize: 13,
    textAlign: 'center',
  },
  quickActionsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[3],
  },
  quickActionsTitle: {
    ...TextStyles.label,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing[3],
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  qaIcon: {
    fontSize: 22,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: Spacing[3],
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
  },
  nutritionRow: {
    flexDirection: 'row',
    marginTop: Spacing[1],
  },
  progressRow: {
    flexDirection: 'row',
    marginBottom: Spacing[3],
  },
  lastInsulinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
  },
  insulinBadge: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  insulinBadgeText: {
    fontSize: 22,
  },
  insulinInfo: {
    flex: 1,
  },
  insulinDose: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  insulinType: {
    fontSize: 13,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
  insulinTime: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 2,
  },
});
