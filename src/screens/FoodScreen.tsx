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
import { MacroBar } from '../../charts';
import { useFoodStore, useAuthStore } from '../../store';
import { foodService } from '../../firebase/firestore';
import { formatRelativeTime, getStartOfDay } from '../../utils/helpers';
import { MEAL_CATEGORIES } from '../../utils/constants';
import type { FoodLog, MealCategory } from '../../utils/types';

const foodSchema = z.object({
  name: z.string().min(1, 'Food name is required'),
  calories: z.string().min(1).transform(Number).refine((v) => v >= 0, 'Must be positive'),
  carbs: z.string().min(1).transform(Number).refine((v) => v >= 0, 'Must be positive'),
  protein: z.string().min(1).transform(Number).refine((v) => v >= 0, 'Must be positive'),
  fat: z.string().min(1).transform(Number).refine((v) => v >= 0, 'Must be positive'),
  sugar: z.string().transform(Number).optional(),
  servingSize: z.string().optional(),
  notes: z.string().optional(),
});

type FoodForm = z.infer<typeof foodSchema>;

const DAILY_TARGETS = {
  calories: 2000,
  carbs: 225,
  protein: 75,
  fat: 65,
  sugar: 50,
};

export default function FoodScreen() {
  const { user } = useAuthStore();
  const { logs, addLog, deleteLog } = useFoodStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<MealCategory>('breakfast');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<MealCategory | 'all'>('all');

  const { control, handleSubmit, reset, formState: { errors } } = useForm<FoodForm>({
    resolver: zodResolver(foodSchema),
    defaultValues: { name: '', calories: '', carbs: '', protein: '', fat: '', sugar: '', servingSize: '' },
  });

  const today = getStartOfDay();
  const todayLogs = logs.filter((l) => new Date(l.timestamp) >= today);

  const todayTotals = todayLogs.reduce(
    (acc, l) => ({
      calories: acc.calories + l.calories,
      carbs: acc.carbs + l.carbs,
      protein: acc.protein + l.protein,
      fat: acc.fat + l.fat,
      sugar: acc.sugar + l.sugar,
    }),
    { calories: 0, carbs: 0, protein: 0, fat: 0, sugar: 0 },
  );

  const filteredLogs = activeTab === 'all'
    ? logs
    : logs.filter((l) => l.category === activeTab);

  const onSubmit = async (data: FoodForm) => {
    if (!user) return;
    setSaving(true);
    const now = new Date().toISOString();
    const log: FoodLog = {
      id: uuidv4(),
      userId: user.uid,
      name: data.name,
      category: selectedCategory,
      calories: data.calories as unknown as number,
      carbs: data.carbs as unknown as number,
      protein: data.protein as unknown as number,
      fat: data.fat as unknown as number,
      sugar: (data.sugar || 0) as unknown as number,
      servingSize: data.servingSize,
      notes: data.notes,
      timestamp: now,
      createdAt: now,
      updatedAt: now,
      isSynced: false,
    };
    addLog(log);
    foodService.add(user.uid, log).catch(console.warn);
    setSaving(false);
    setModalVisible(false);
    reset();
  };

  const onDelete = (log: FoodLog) => {
    Alert.alert('Delete Meal', 'Delete this food entry?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        deleteLog(log.id);
        if (user) foodService.delete(user.uid, log.id).catch(console.warn);
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Food Tracker</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.addBtnText}>+ Log Meal</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Today's Macros */}
        <View style={[styles.macrosCard, Shadow.md]}>
          <Text style={styles.macrosTitle}>Today's Macros</Text>
          <View style={styles.calorieRow}>
            <Text style={styles.calorieValue}>{todayTotals.calories}</Text>
            <Text style={styles.calorieUnit}>/ {DAILY_TARGETS.calories} kcal</Text>
          </View>
          <MacroBar label="Carbs" value={todayTotals.carbs} max={DAILY_TARGETS.carbs} color={Colors.warning} />
          <MacroBar label="Protein" value={todayTotals.protein} max={DAILY_TARGETS.protein} color={Colors.primary[500]} />
          <MacroBar label="Fat" value={todayTotals.fat} max={DAILY_TARGETS.fat} color={Colors.teal[500]} />
          <MacroBar label="Sugar" value={todayTotals.sugar} max={DAILY_TARGETS.sugar} color={Colors.error} />
        </View>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          <View style={styles.categoryRow}>
            <TouchableOpacity
              style={[styles.catChip, activeTab === 'all' && styles.catChipActive]}
              onPress={() => setActiveTab('all')}
            >
              <Text style={styles.catEmoji}>🍴</Text>
              <Text style={[styles.catText, activeTab === 'all' && styles.catTextActive]}>All</Text>
            </TouchableOpacity>
            {(Object.entries(MEAL_CATEGORIES) as [MealCategory, any][]).map(([cat, config]) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, activeTab === cat && styles.catChipActive]}
                onPress={() => setActiveTab(cat)}
              >
                <Text style={styles.catEmoji}>{config.icon}</Text>
                <Text style={[styles.catText, activeTab === cat && styles.catTextActive]}>{config.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Food List */}
        {filteredLogs.length === 0 ? (
          <EmptyState
            icon="🍽️"
            title="No Meals Logged"
            description="Track your meals to see nutritional insights and glucose impact."
            actionLabel="Log a Meal"
            onAction={() => setModalVisible(true)}
          />
        ) : (
          filteredLogs.map((log) => {
            const catConfig = MEAL_CATEGORIES[log.category];
            return (
              <View key={log.id} style={[styles.foodCard, Shadow.sm]}>
                <View style={[styles.foodIconBg, { backgroundColor: catConfig.color + '20' }]}>
                  <Text style={styles.foodIcon}>{catConfig.icon}</Text>
                </View>
                <View style={styles.foodInfo}>
                  <Text style={styles.foodName}>{log.name}</Text>
                  <View style={styles.foodMacroRow}>
                    <Text style={styles.foodMacro}>🔥 {log.calories} kcal</Text>
                    <Text style={styles.foodMacro}>🌾 {log.carbs}g</Text>
                    <Text style={styles.foodMacro}>💪 {log.protein}g</Text>
                  </View>
                  {log.servingSize && (
                    <Text style={styles.foodServing}>{log.servingSize}</Text>
                  )}
                  <Text style={styles.foodTime}>{formatRelativeTime(log.timestamp)}</Text>
                </View>
                <TouchableOpacity onPress={() => onDelete(log)}>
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
            <Text style={styles.modalTitle}>Log a Meal</Text>

            {/* Category Picker */}
            <Text style={styles.sectionLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing[3] }}>
              <View style={styles.categoryRow}>
                {(Object.entries(MEAL_CATEGORIES) as [MealCategory, any][]).map(([cat, config]) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catChip, selectedCategory === cat && { borderColor: config.color, backgroundColor: config.color + '15' }]}
                    onPress={() => setSelectedCategory(cat)}
                  >
                    <Text style={styles.catEmoji}>{config.icon}</Text>
                    <Text style={[styles.catText, selectedCategory === cat && { color: config.color, fontWeight: '700' }]}>
                      {config.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Controller control={control} name="name" render={({ field: { onChange, value } }) => (
              <Input label="Food Name *" placeholder="e.g. Brown Rice & Dal" value={value} onChangeText={onChange} error={errors.name?.message} />
            )} />

            <View style={styles.macroInputRow}>
              <Controller control={control} name="calories" render={({ field: { onChange, value } }) => (
                <Input label="Calories *" placeholder="0" keyboardType="numeric" value={value} onChangeText={onChange} containerStyle={{ flex: 1, marginRight: Spacing[2] }} />
              )} />
              <Controller control={control} name="carbs" render={({ field: { onChange, value } }) => (
                <Input label="Carbs (g) *" placeholder="0" keyboardType="numeric" value={value} onChangeText={onChange} containerStyle={{ flex: 1 }} />
              )} />
            </View>

            <View style={styles.macroInputRow}>
              <Controller control={control} name="protein" render={({ field: { onChange, value } }) => (
                <Input label="Protein (g) *" placeholder="0" keyboardType="numeric" value={value} onChangeText={onChange} containerStyle={{ flex: 1, marginRight: Spacing[2] }} />
              )} />
              <Controller control={control} name="fat" render={({ field: { onChange, value } }) => (
                <Input label="Fat (g) *" placeholder="0" keyboardType="numeric" value={value} onChangeText={onChange} containerStyle={{ flex: 1 }} />
              )} />
            </View>

            <Controller control={control} name="servingSize" render={({ field: { onChange, value } }) => (
              <Input label="Serving Size" placeholder="e.g. 1 cup, 200g" value={value} onChangeText={onChange} />
            )} />

            <View style={styles.modalButtons}>
              <Button title="Cancel" variant="outline" onPress={() => { setModalVisible(false); reset(); }} style={{ flex: 1, marginRight: Spacing[2] }} />
              <Button title="Save Meal" onPress={handleSubmit(onSubmit)} loading={saving} style={{ flex: 1 }} />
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
    backgroundColor: Colors.warning,
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[2],
    borderRadius: BorderRadius.xl,
    ...Shadow.sm,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  scroll: { flex: 1, paddingHorizontal: Spacing[4] },
  macrosCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[3],
  },
  macrosTitle: { ...TextStyles.label, color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: Spacing[3] },
  calorieRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing[2], marginBottom: Spacing[4] },
  calorieValue: { fontSize: 40, fontWeight: '800', color: Colors.warning, lineHeight: 44 },
  calorieUnit: { fontSize: 14, color: Colors.textTertiary, marginBottom: 8 },
  categoryScroll: { marginBottom: Spacing[3] },
  categoryRow: { flexDirection: 'row', gap: Spacing[2], paddingRight: Spacing[4] },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[1],
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[2],
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  catChipActive: {
    borderColor: Colors.primary[400],
    backgroundColor: Colors.primary[50],
  },
  catEmoji: { fontSize: 14 },
  catText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
  catTextActive: { color: Colors.primary[600], fontWeight: '700' },
  foodCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing[2],
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing[3],
    gap: Spacing[3],
  },
  foodIconBg: { width: 48, height: 48, borderRadius: BorderRadius.xl, justifyContent: 'center', alignItems: 'center' },
  foodIcon: { fontSize: 22 },
  foodInfo: { flex: 1 },
  foodName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  foodMacroRow: { flexDirection: 'row', gap: Spacing[3], marginBottom: 2 },
  foodMacro: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500' },
  foodServing: { fontSize: 11, color: Colors.textTertiary },
  foodTime: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  deleteText: { fontSize: 14, color: Colors.textTertiary, padding: Spacing[1] },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius['3xl'],
    borderTopRightRadius: BorderRadius['3xl'],
    padding: Spacing[5],
    paddingBottom: Spacing[10],
    maxHeight: '90%',
  },
  handle: { width: 40, height: 4, backgroundColor: Colors.neutral[200], borderRadius: BorderRadius.full, alignSelf: 'center', marginBottom: Spacing[4] },
  modalTitle: { ...TextStyles.h2, color: Colors.textPrimary, marginBottom: Spacing[4], textAlign: 'center' },
  sectionLabel: { ...TextStyles.labelLarge, color: Colors.textPrimary, marginBottom: Spacing[2] },
  macroInputRow: { flexDirection: 'row' },
  modalButtons: { flexDirection: 'row', marginTop: Spacing[2] },
});
