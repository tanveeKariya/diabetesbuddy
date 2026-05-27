import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  StatusBar,
  TextInput,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { Colors, BorderRadius, Spacing, Shadow, TextStyles } from '../../theme';
import { Button, Input, SectionHeader, EmptyState, Badge } from '../../components/ui';
import { GlucoseCard } from '../../components/cards';
import { useGlucoseStore, useAuthStore } from '../../store';
import { glucoseService } from '../../firebase/firestore';
import {
  getGlucoseColor,
  getGlucoseStatusLabel,
  formatDateTime,
  formatRelativeTime,
  getStartOfDay,
} from '../../utils/helpers';
import { GLUCOSE_READING_TYPES, GLUCOSE_UNIT } from '../../utils/constants';
import type { GlucoseReading, GlucoseReadingType } from '../../utils/types';

// ─── Form Schema ──────────────────────────────────────────────────────────────

const glucoseSchema = z.object({
  value: z
    .string()
    .min(1, 'Required')
    .transform(Number)
    .refine((v) => v >= 20 && v <= 600, 'Value must be 20–600 mg/dL'),
  notes: z.string().max(500).optional(),
});

type GlucoseForm = z.infer<typeof glucoseSchema>;

// ─── Glucose Screen ───────────────────────────────────────────────────────────

export default function GlucoseScreen() {
  const { user } = useAuthStore();
  const { readings, addReading, deleteReading } = useGlucoseStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedType, setSelectedType] = useState<GlucoseReadingType>('fasting');
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<'today' | 'week' | 'all'>('today');

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GlucoseForm>({
    resolver: zodResolver(glucoseSchema),
    defaultValues: { value: '', notes: '' },
  });

  // ─── Filtered Readings ─────────────────────────────────────────────────────

  const filteredReadings = readings.filter((r) => {
    const ts = new Date(r.timestamp);
    const now = new Date();
    if (filter === 'today') return ts >= getStartOfDay();
    if (filter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 86400000);
      return ts >= weekAgo;
    }
    return true;
  });

  // ─── Today's stats ─────────────────────────────────────────────────────────

  const todayValues = readings
    .filter((r) => new Date(r.timestamp) >= getStartOfDay())
    .map((r) => r.value);

  const todayAvg =
    todayValues.length > 0
      ? Math.round(todayValues.reduce((s, v) => s + v, 0) / todayValues.length)
      : null;

  const todayMin = todayValues.length > 0 ? Math.min(...todayValues) : null;
  const todayMax = todayValues.length > 0 ? Math.max(...todayValues) : null;

  // ─── Submit ─────────────────────────────────────────────────────────────────

  const onSubmit = async (data: GlucoseForm) => {
    if (!user) return;
    setSaving(true);
    const now = new Date().toISOString();
    const reading: GlucoseReading = {
      id: uuidv4(),
      userId: user.uid,
      value: data.value as unknown as number,
      type: selectedType,
      notes: data.notes,
      timestamp: now,
      createdAt: now,
      updatedAt: now,
      isSynced: false,
    };

    try {
      addReading(reading);
      // Sync to Firebase
      glucoseService.add(user.uid, reading).catch(console.warn);
    } catch (e) {
      console.warn('Add glucose failed:', e);
    } finally {
      setSaving(false);
      setModalVisible(false);
      reset();
    }
  };

  // ─── Delete ─────────────────────────────────────────────────────────────────

  const onDelete = (reading: GlucoseReading) => {
    Alert.alert('Delete Reading', 'Are you sure you want to delete this reading?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteReading(reading.id);
          if (user) glucoseService.delete(user.uid, reading.id).catch(console.warn);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* ─── Header ─────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Glucose Log</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* ─── Today's Summary ──────────────────────────────────────────── */}
        {todayAvg !== null && (
          <View style={[styles.summaryCard, Shadow.md]}>
            <Text style={styles.summaryTitle}>Today's Summary</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: Colors.primary[600] }]}>
                  {todayAvg}
                </Text>
                <Text style={styles.summaryLabel}>Avg</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: Colors.glucose.low }]}>
                  {todayMin}
                </Text>
                <Text style={styles.summaryLabel}>Min</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: Colors.glucose.high }]}>
                  {todayMax}
                </Text>
                <Text style={styles.summaryLabel}>Max</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: Colors.textSecondary }]}>
                  {todayValues.length}
                </Text>
                <Text style={styles.summaryLabel}>Readings</Text>
              </View>
            </View>
            <Text style={styles.summaryUnit}>{GLUCOSE_UNIT}</Text>
          </View>
        )}

        {/* ─── Filter Tabs ──────────────────────────────────────────────── */}
        <View style={styles.filterRow}>
          {(['today', 'week', 'all'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterTab, filter === f && styles.filterTabActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ─── Readings List ────────────────────────────────────────────── */}
        {filteredReadings.length === 0 ? (
          <EmptyState
            icon="🩸"
            title="No Readings"
            description="Add your first blood glucose reading to start tracking your health."
            actionLabel="Add Reading"
            onAction={() => setModalVisible(true)}
          />
        ) : (
          filteredReadings.map((reading) => (
            <ReadingCard key={reading.id} reading={reading} onDelete={onDelete} />
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ─── Add Reading Modal ────────────────────────────────────────── */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Add Blood Glucose</Text>

            {/* Value Input */}
            <Controller
              control={control}
              name="value"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={styles.valueInputContainer}>
                  <TextInput
                    style={styles.valueInput}
                    placeholder="0"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="numeric"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    maxLength={3}
                  />
                  <Text style={styles.valueUnit}>{GLUCOSE_UNIT}</Text>
                </View>
              )}
            />
            {errors.value && (
              <Text style={styles.errorText}>{errors.value.message}</Text>
            )}

            {/* Reading Type */}
            <Text style={styles.typeLabel}>Reading Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.typeRow}>
                {(Object.entries(GLUCOSE_READING_TYPES) as [GlucoseReadingType, any][]).map(
                  ([type, config]) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeChip,
                        selectedType === type && styles.typeChipSelected,
                      ]}
                      onPress={() => setSelectedType(type)}
                    >
                      <Text style={styles.typeEmoji}>{config.icon}</Text>
                      <Text
                        style={[
                          styles.typeText,
                          selectedType === type && styles.typeTextSelected,
                        ]}
                      >
                        {config.label}
                      </Text>
                    </TouchableOpacity>
                  ),
                )}
              </View>
            </ScrollView>

            {/* Notes */}
            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Notes (optional)"
                  placeholder="Any notes about this reading..."
                  value={value}
                  onChangeText={onChange}
                  multiline
                  numberOfLines={2}
                  containerStyle={{ marginTop: Spacing[3] }}
                />
              )}
            />

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => { setModalVisible(false); reset(); }}
                style={{ flex: 1, marginRight: Spacing[2] }}
              />
              <Button
                title="Save Reading"
                onPress={handleSubmit(onSubmit)}
                loading={saving}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Reading Card Component ───────────────────────────────────────────────────

const ReadingCard: React.FC<{
  reading: GlucoseReading;
  onDelete: (r: GlucoseReading) => void;
}> = ({ reading, onDelete }) => {
  const color = getGlucoseColor(reading.value);
  const statusLabel = getGlucoseStatusLabel(reading.value);
  const typeConfig = GLUCOSE_READING_TYPES[reading.type];

  return (
    <View style={[styles.readingCard, Shadow.sm]}>
      <View style={[styles.readingColorBar, { backgroundColor: color }]} />
      <View style={styles.readingContent}>
        <View style={styles.readingHeader}>
          <Text style={styles.readingTypeEmoji}>{typeConfig.icon}</Text>
          <View style={styles.readingInfo}>
            <Text style={styles.readingType}>{typeConfig.label}</Text>
            <Text style={styles.readingTime}>{formatRelativeTime(reading.timestamp)}</Text>
          </View>
          <View style={styles.readingRight}>
            <Text style={[styles.readingValue, { color }]}>{reading.value}</Text>
            <Badge label={statusLabel} color={color} size="sm" />
          </View>
        </View>
        {reading.notes && (
          <Text style={styles.readingNotes} numberOfLines={2}>{reading.notes}</Text>
        )}
        <View style={styles.readingFooter}>
          <Text style={styles.readingDate}>{formatDateTime(reading.timestamp)}</Text>
          <TouchableOpacity onPress={() => onDelete(reading)}>
            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing[4],
    paddingTop: Spacing[2],
    backgroundColor: Colors.background,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  addButton: {
    backgroundColor: Colors.primary[600],
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[2],
    borderRadius: BorderRadius.xl,
    ...Shadow.blue,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: Spacing[4],
  },
  // Summary Card
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[3],
  },
  summaryTitle: {
    ...TextStyles.label,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing[3],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 28,
  },
  summaryLabel: {
    fontSize: 11,
    color: Colors.textTertiary,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
  },
  summaryUnit: {
    fontSize: 11,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing[2],
  },
  // Filter tabs
  filterRow: {
    flexDirection: 'row',
    backgroundColor: Colors.neutral[100],
    borderRadius: BorderRadius.xl,
    padding: Spacing[1],
    marginBottom: Spacing[3],
  },
  filterTab: {
    flex: 1,
    paddingVertical: Spacing[2],
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: Colors.surface,
    ...Shadow.xs,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textTertiary,
  },
  filterTabTextActive: {
    color: Colors.primary[600],
    fontWeight: '700',
  },
  // Reading card
  readingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing[2],
    flexDirection: 'row',
    overflow: 'hidden',
  },
  readingColorBar: {
    width: 4,
  },
  readingContent: {
    flex: 1,
    padding: Spacing[3],
  },
  readingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  readingTypeEmoji: {
    fontSize: 20,
  },
  readingInfo: {
    flex: 1,
  },
  readingType: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  readingTime: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  readingRight: {
    alignItems: 'flex-end',
    gap: Spacing[1],
  },
  readingValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  readingNotes: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing[2],
    fontStyle: 'italic',
    lineHeight: 16,
  },
  readingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing[2],
  },
  readingDate: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
  deleteText: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '600',
  },
  errorText: {
    color: Colors.error,
    fontSize: 12,
    marginTop: -Spacing[1],
    marginBottom: Spacing[2],
    textAlign: 'center',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius['3xl'],
    borderTopRightRadius: BorderRadius['3xl'],
    padding: Spacing[5],
    paddingBottom: Spacing[10],
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.neutral[200],
    borderRadius: BorderRadius.full,
    alignSelf: 'center',
    marginBottom: Spacing[4],
  },
  modalTitle: {
    ...TextStyles.h2,
    color: Colors.textPrimary,
    marginBottom: Spacing[5],
    textAlign: 'center',
  },
  valueInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[2],
    gap: Spacing[2],
  },
  valueInput: {
    fontSize: 72,
    fontWeight: '800',
    color: Colors.primary[600],
    textAlign: 'center',
    minWidth: 150,
    letterSpacing: -2,
  },
  valueUnit: {
    fontSize: 16,
    color: Colors.textTertiary,
    fontWeight: '500',
    alignSelf: 'flex-end',
    marginBottom: 12,
  },
  typeLabel: {
    ...TextStyles.labelLarge,
    color: Colors.textPrimary,
    marginBottom: Spacing[2],
  },
  typeRow: {
    flexDirection: 'row',
    gap: Spacing[2],
    paddingBottom: Spacing[2],
  },
  typeChip: {
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[2],
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    minWidth: 90,
  },
  typeChipSelected: {
    borderColor: Colors.primary[400],
    backgroundColor: Colors.primary[50],
  },
  typeEmoji: {
    fontSize: 18,
    marginBottom: 2,
  },
  typeText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  typeTextSelected: {
    color: Colors.primary[600],
    fontWeight: '700',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing[2],
    marginTop: Spacing[4],
  },
});
