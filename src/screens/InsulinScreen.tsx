import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { Colors, BorderRadius, Spacing, Shadow, TextStyles } from '../../theme';
import { Button, Input, EmptyState, Badge } from '../../components/ui';
import { useInsulinStore, useAuthStore } from '../../store';
import { insulinService } from '../../firebase/firestore';
import { formatRelativeTime, getStartOfDay } from '../../utils/helpers';
import { INSULIN_TYPES } from '../../utils/constants';
import type { InsulinLog, InsulinType } from '../../utils/types';

const insulinSchema = z.object({
  dose: z
    .string()
    .min(1, 'Required')
    .transform(Number)
    .refine((v) => v > 0 && v <= 100, 'Dose must be 1-100 units'),
  brandName: z.string().optional(),
  notes: z.string().max(300).optional(),
});

type InsulinForm = z.infer<typeof insulinSchema>;

export default function InsulinScreen() {
  const { user } = useAuthStore();
  const { logs, addLog, deleteLog } = useInsulinStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedType, setSelectedType] = useState<InsulinType>('rapid_acting');
  const [saving, setSaving] = useState(false);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<InsulinForm>({
    resolver: zodResolver(insulinSchema),
    defaultValues: { dose: '', brandName: '', notes: '' },
  });

  const today = getStartOfDay();
  const todayLogs = logs.filter((l) => new Date(l.timestamp) >= today);
  const todayTotal = todayLogs.reduce((s, l) => s + l.dose, 0);

  const onSubmit = async (data: InsulinForm) => {
    if (!user) return;
    setSaving(true);
    const now = new Date().toISOString();
    const log: InsulinLog = {
      id: uuidv4(),
      userId: user.uid,
      dose: data.dose as unknown as number,
      type: selectedType,
      brandName: data.brandName,
      notes: data.notes,
      timestamp: now,
      createdAt: now,
      updatedAt: now,
      isSynced: false,
    };
    addLog(log);
    insulinService.add(user.uid, log).catch(console.warn);
    setSaving(false);
    setModalVisible(false);
    reset();
  };

  const onDelete = (log: InsulinLog) => {
    Alert.alert('Delete Log', 'Delete this insulin entry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteLog(log.id);
          if (user) insulinService.delete(user.uid, log.id).catch(console.warn);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Insulin Log</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Today Summary */}
        <View style={[styles.summaryCard, Shadow.md]}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: Colors.teal[600] }]}>{todayTotal}</Text>
              <Text style={styles.summaryLabel}>Total Units Today</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: Colors.primary[600] }]}>{todayLogs.length}</Text>
              <Text style={styles.summaryLabel}>Doses Today</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: Colors.textSecondary }]}>{logs.length}</Text>
              <Text style={styles.summaryLabel}>Total Logged</Text>
            </View>
          </View>
        </View>

        {/* Log List */}
        {logs.length === 0 ? (
          <EmptyState
            icon="💉"
            title="No Insulin Logs"
            description="Start tracking your insulin doses to get smart insights."
            actionLabel="Add Insulin Dose"
            onAction={() => setModalVisible(true)}
          />
        ) : (
          logs.map((log) => {
            const typeConfig = INSULIN_TYPES[log.type];
            return (
              <View key={log.id} style={[styles.logCard, Shadow.sm]}>
                <View style={[styles.logBadge, { backgroundColor: typeConfig.color + '20' }]}>
                  <Text style={styles.logEmoji}>💉</Text>
                </View>
                <View style={styles.logInfo}>
                  <View style={styles.logHeaderRow}>
                    <Text style={styles.logDose}>{log.dose} units</Text>
                    <Badge label={typeConfig.label} color={typeConfig.color} size="sm" />
                  </View>
                  {log.brandName && (
                    <Text style={styles.logBrand}>{log.brandName}</Text>
                  )}
                  <Text style={styles.logTime}>{formatRelativeTime(log.timestamp)}</Text>
                  {log.notes && (
                    <Text style={styles.logNotes}>{log.notes}</Text>
                  )}
                </View>
                <TouchableOpacity onPress={() => onDelete(log)} style={styles.deleteBtn}>
                  <Text style={styles.deleteText}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>Log Insulin Dose</Text>

            {/* Dose Input */}
            <Controller
              control={control}
              name="dose"
              render={({ field: { onChange, value } }) => (
                <View style={styles.doseRow}>
                  <TextInput
                    style={styles.doseInput}
                    placeholder="0"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="numeric"
                    value={value}
                    onChangeText={onChange}
                    maxLength={3}
                  />
                  <Text style={styles.doseUnit}>units</Text>
                </View>
              )}
            />
            {errors.dose && <Text style={styles.error}>{errors.dose.message}</Text>}

            {/* Insulin Type */}
            <Text style={styles.sectionLabel}>Insulin Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.typeRow}>
                {(Object.entries(INSULIN_TYPES) as [InsulinType, any][]).map(([type, config]) => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.typeChip, selectedType === type && { borderColor: config.color, backgroundColor: config.color + '15' }]}
                    onPress={() => setSelectedType(type)}
                  >
                    <View style={[styles.typeDot, { backgroundColor: config.color }]} />
                    <Text style={[styles.typeText, selectedType === type && { color: config.color, fontWeight: '700' }]}>
                      {config.label}
                    </Text>
                    <Text style={styles.typeDuration}>{config.duration}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Brand Name */}
            <Controller
              control={control}
              name="brandName"
              render={({ field: { onChange, value } }) => (
                <Input label="Brand Name (optional)" placeholder="e.g. Lantus, NovoLog" value={value} onChangeText={onChange} containerStyle={{ marginTop: Spacing[3] }} />
              )}
            />

            {/* Notes */}
            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, value } }) => (
                <Input label="Notes (optional)" placeholder="Any notes..." value={value} onChangeText={onChange} />
              )}
            />

            <View style={styles.modalButtons}>
              <Button title="Cancel" variant="outline" onPress={() => { setModalVisible(false); reset(); }} style={{ flex: 1, marginRight: Spacing[2] }} />
              <Button title="Save Dose" onPress={handleSubmit(onSubmit)} loading={saving} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing[4],
    paddingTop: Spacing[2],
  },
  title: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5 },
  addBtn: {
    backgroundColor: Colors.teal[600],
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[2],
    borderRadius: BorderRadius.xl,
    ...Shadow.teal,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  scroll: { flex: 1, paddingHorizontal: Spacing[4] },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[3],
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 24, fontWeight: '800' },
  summaryLabel: { fontSize: 11, color: Colors.textTertiary, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 2 },
  summaryDivider: { width: 1, height: 36, backgroundColor: Colors.border },
  logCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing[2],
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing[3],
    gap: Spacing[3],
  },
  logBadge: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logEmoji: { fontSize: 22 },
  logInfo: { flex: 1 },
  logHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing[1] },
  logDose: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  logBrand: { fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  logTime: { fontSize: 12, color: Colors.textTertiary },
  logNotes: { fontSize: 12, color: Colors.textSecondary, fontStyle: 'italic', marginTop: 2 },
  deleteBtn: { padding: Spacing[1] },
  deleteText: { fontSize: 14, color: Colors.textTertiary, fontWeight: '600' },
  // Modal
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius['3xl'],
    borderTopRightRadius: BorderRadius['3xl'],
    padding: Spacing[5],
    paddingBottom: Spacing[10],
  },
  handle: { width: 40, height: 4, backgroundColor: Colors.neutral[200], borderRadius: BorderRadius.full, alignSelf: 'center', marginBottom: Spacing[4] },
  modalTitle: { ...TextStyles.h2, color: Colors.textPrimary, marginBottom: Spacing[4], textAlign: 'center' },
  doseRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing[2] },
  doseInput: { fontSize: 72, fontWeight: '800', color: Colors.teal[600], textAlign: 'center', minWidth: 150, letterSpacing: -2 },
  doseUnit: { fontSize: 16, color: Colors.textTertiary, alignSelf: 'flex-end', marginBottom: 12, marginLeft: Spacing[2] },
  sectionLabel: { ...TextStyles.labelLarge, color: Colors.textPrimary, marginBottom: Spacing[2] },
  typeRow: { flexDirection: 'row', gap: Spacing[2], paddingBottom: Spacing[2] },
  typeChip: {
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[2],
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    minWidth: 110,
  },
  typeDot: { width: 8, height: 8, borderRadius: BorderRadius.full, marginBottom: 4 },
  typeText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500', textAlign: 'center' },
  typeDuration: { fontSize: 10, color: Colors.textTertiary, marginTop: 2 },
  error: { color: Colors.error, fontSize: 12, textAlign: 'center', marginBottom: Spacing[2] },
  modalButtons: { flexDirection: 'row', marginTop: Spacing[3] },
});
