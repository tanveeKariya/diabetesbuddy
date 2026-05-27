import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  getDocs,
  onSnapshot,
  Unsubscribe,
  Timestamp,
  limit,
} from 'firebase/firestore';
import { db } from './config';
import type { GlucoseReading, InsulinLog, FoodLog, WaterLog } from '../utils/types';
import { FIRESTORE_COLLECTIONS } from '../utils/constants';

// ─── Helper ───────────────────────────────────────────────────────────────────

function getUserCollectionPath(userId: string, subCollection: string) {
  return `${FIRESTORE_COLLECTIONS.USERS}/${userId}/${subCollection}`;
}

// ─── Glucose Service ──────────────────────────────────────────────────────────

export const glucoseService = {
  async add(userId: string, reading: Omit<GlucoseReading, 'id' | 'isSynced'>): Promise<string> {
    const colRef = collection(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.GLUCOSE));
    const docRef = await addDoc(colRef, { ...reading, isSynced: true });
    return docRef.id;
  },

  async update(userId: string, id: string, updates: Partial<GlucoseReading>): Promise<void> {
    const docRef = doc(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.GLUCOSE), id);
    await updateDoc(docRef, { ...updates, updatedAt: new Date().toISOString() });
  },

  async delete(userId: string, id: string): Promise<void> {
    const docRef = doc(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.GLUCOSE), id);
    await deleteDoc(docRef);
  },

  async getByDateRange(userId: string, startDate: Date, endDate: Date): Promise<GlucoseReading[]> {
    const colRef = collection(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.GLUCOSE));
    const q = query(
      colRef,
      where('timestamp', '>=', startDate.toISOString()),
      where('timestamp', '<=', endDate.toISOString()),
      orderBy('timestamp', 'desc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as GlucoseReading));
  },

  subscribeToToday(userId: string, onData: (readings: GlucoseReading[]) => void): Unsubscribe {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const colRef = collection(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.GLUCOSE));
    const q = query(
      colRef,
      where('timestamp', '>=', today.toISOString()),
      orderBy('timestamp', 'desc'),
    );
    return onSnapshot(q, (snap) => {
      const readings = snap.docs.map((d) => ({ id: d.id, ...d.data() } as GlucoseReading));
      onData(readings);
    });
  },
};

// ─── Insulin Service ──────────────────────────────────────────────────────────

export const insulinService = {
  async add(userId: string, log: Omit<InsulinLog, 'id' | 'isSynced'>): Promise<string> {
    const colRef = collection(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.INSULIN));
    const docRef = await addDoc(colRef, { ...log, isSynced: true });
    return docRef.id;
  },

  async update(userId: string, id: string, updates: Partial<InsulinLog>): Promise<void> {
    const docRef = doc(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.INSULIN), id);
    await updateDoc(docRef, { ...updates, updatedAt: new Date().toISOString() });
  },

  async delete(userId: string, id: string): Promise<void> {
    const docRef = doc(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.INSULIN), id);
    await deleteDoc(docRef);
  },

  async getByDateRange(userId: string, startDate: Date, endDate: Date): Promise<InsulinLog[]> {
    const colRef = collection(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.INSULIN));
    const q = query(
      colRef,
      where('timestamp', '>=', startDate.toISOString()),
      where('timestamp', '<=', endDate.toISOString()),
      orderBy('timestamp', 'desc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as InsulinLog));
  },
};

// ─── Food Service ──────────────────────────────────────────────────────────────

export const foodService = {
  async add(userId: string, log: Omit<FoodLog, 'id' | 'isSynced'>): Promise<string> {
    const colRef = collection(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.FOOD));
    const docRef = await addDoc(colRef, { ...log, isSynced: true });
    return docRef.id;
  },

  async update(userId: string, id: string, updates: Partial<FoodLog>): Promise<void> {
    const docRef = doc(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.FOOD), id);
    await updateDoc(docRef, { ...updates, updatedAt: new Date().toISOString() });
  },

  async delete(userId: string, id: string): Promise<void> {
    const docRef = doc(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.FOOD), id);
    await deleteDoc(docRef);
  },

  async getByDateRange(userId: string, startDate: Date, endDate: Date): Promise<FoodLog[]> {
    const colRef = collection(db, getUserCollectionPath(userId, FIRESTORE_COLLECTIONS.FOOD));
    const q = query(
      colRef,
      where('timestamp', '>=', startDate.toISOString()),
      where('timestamp', '<=', endDate.toISOString()),
      orderBy('timestamp', 'desc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as FoodLog));
  },
};

// ─── Water Service ────────────────────────────────────────────────────────────

export const waterService = {
  async add(userId: string, log: Omit<WaterLog, 'id' | 'isSynced'>): Promise<string> {
    const colRef = collection(db, getUserCollectionPath(userId, 'water'));
    const docRef = await addDoc(colRef, { ...log, isSynced: true });
    return docRef.id;
  },

  async getTodayTotal(userId: string): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const colRef = collection(db, getUserCollectionPath(userId, 'water'));
    const q = query(colRef, where('timestamp', '>=', today.toISOString()));
    const snap = await getDocs(q);
    return snap.docs.reduce((sum, d) => sum + (d.data().amount || 0), 0);
  },
};
