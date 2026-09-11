'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';
import { FIRESTORE_ENABLED, getDb } from '@/lib/firebase';
import { cacheCollection, getCachedCollection } from '@/lib/offline-cache';

// Tenant ID for multi-tenant Firestore scoping
let _tenantId: string | null = null;
export function setTenantId(id: string | null) {
  _tenantId = id;
}
export function getTenantId() {
  return _tenantId;
}
import type {
  Patient, Doctor, Appointment, NotificationAlert,
  AnalyticsData, DepartmentAnalytics, ActivityLog,
  MedicalTimelineEvent, ReportSummary, Department,
} from '@/types';
import {
  mockPatients,
  mockDoctors,
  mockAppointments,
  mockNotifications,
  mockAnalyticsData,
  mockDepartmentAnalytics,
  mockActivityLog,
  mockMedicalTimeline,
  mockReports,
  mockDepartments,
} from '@/data/mock';

// Global flag — once Firestore fails, never try again during this session
let firestoreHealthy = FIRESTORE_ENABLED;
let healthChecked = false;

// Quick one-time health check with aggressive timeout
async function checkFirestoreHealth(): Promise<boolean> {
  if (healthChecked) return firestoreHealthy;
  const db = getDb();
  if (!db) {
    firestoreHealthy = false;
    healthChecked = true;
    return false;
  }

  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Firestore timeout')), 3000)
    );
    await Promise.race([
      getDocs(collection(db, '__health_check__')).catch(() => null),
      timeoutPromise,
    ]);
    firestoreHealthy = true;
    healthChecked = true;
    return true;
  } catch {
    firestoreHealthy = false;
    healthChecked = true;
    console.warn('Firestore marked as unavailable — using cached/mock data');
    return false;
  }
}

// Priority: Firestore > IndexedDB Cache > Mock Data
async function loadWithFallback<T extends { id: string }>(
  collectionName: string,
  mockData: T[]
): Promise<T[]> {
  // 1. Try Firestore first
  if (firestoreHealthy || !healthChecked) {
    const db = getDb();
    if (db) {
      const healthy = healthChecked ? firestoreHealthy : await checkFirestoreHealth();
      if (healthy) {
        try {
          const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('timeout')), 5000)
          );
          // Tenant-scoped query: if tenantId is set, filter by it
          const colRef = collection(db, collectionName);
          const qRef = _tenantId
            ? (await import('firebase/firestore')).query(colRef, (await import('firebase/firestore')).where('tenantId', '==', _tenantId))
            : colRef;
          const snapshot = await Promise.race([
            getDocs(qRef as any),
            timeoutPromise,
          ]) as Awaited<ReturnType<typeof getDocs>>;

          if (!snapshot.empty) {
            const data = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) })) as T[];
            // Cache to IndexedDB for offline use
            cacheCollection(collectionName, data).catch(() => {});
            return data;
          }
        } catch {
          firestoreHealthy = false;
        }
      }
    }
  }

  // 2. Try IndexedDB cache
  try {
    const cached = await getCachedCollection<T>(collectionName);
    if (cached && cached.length > 0) {
      return cached;
    }
  } catch {
    // IndexedDB not available
  }

  // 3. Fall back to mock data
  return mockData;
}

// Generic hook — starts with mock/cached data, attempts Firestore read,
// then sets up real-time listener if Firestore is healthy
function useFirestoreCollection<T extends { id: string }>(
  collectionName: string,
  mockData: T[]
) {
  const [data, setData] = useState<T[]>(mockData);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let unsubscribe: (() => void) | undefined;

    async function loadData() {
      // Load from best available source (Firestore > Cache > Mock)
      const loaded = await loadWithFallback(collectionName, mockData);
      if (mountedRef.current) {
        setData(loaded);
      }

      // Set up real-time listener only if Firestore is healthy
      if (firestoreHealthy) {
        const db = getDb();
        if (db) {
          try {
            const listenCol = collection(db, collectionName);
            const listenRef = _tenantId
              ? (await import('firebase/firestore')).query(listenCol, (await import('firebase/firestore')).where('tenantId', '==', _tenantId))
              : listenCol;
            unsubscribe = onSnapshot(
              listenRef as any,
              (snap: any) => {
                if (!mountedRef.current) return;
                if (!snap.empty) {
                  const freshData = snap.docs.map((d: any) => ({
                    id: d.id,
                    ...(d.data() as Record<string, unknown>),
                  })) as T[];
                  setData(freshData);
                  // Update cache in background
                  cacheCollection(collectionName, freshData).catch(() => {});
                }
              },
              (error: any) => {
                console.warn(`Firestore listener error (${collectionName}):`, error.message);
              }
            );
          } catch {
            // onSnapshot setup failed — data is already loaded
          }
        }
      }
    }

    loadData();

    return () => {
      mountedRef.current = false;
      unsubscribe?.();
    };
  }, [collectionName]); // eslint-disable-line react-hooks/exhaustive-deps

  const add = useCallback(
    async (item: Omit<T, 'id'>) => {
      const db = getDb();
      if (db && firestoreHealthy) {
        try {
          const ref = await addDoc(collection(db, collectionName), {
            ...item,
            createdAt: Timestamp.now().toMillis(),
          });
          return ref.id;
        } catch {
          // fall through to local
        }
      }
      const newItem = { ...item, id: `local-${Date.now()}` } as T;
      setData((prev) => [...prev, newItem]);
      return newItem.id;
    },
    [collectionName]
  );

  const update = useCallback(
    async (id: string, updates: Partial<T>) => {
      const db = getDb();
      if (db && firestoreHealthy) {
        try {
          await updateDoc(doc(db, collectionName, id), updates as any);
          return;
        } catch {
          // fall through to local
        }
      }
      setData((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
    },
    [collectionName]
  );

  const remove = useCallback(
    async (id: string) => {
      const db = getDb();
      if (db && firestoreHealthy) {
        try {
          await deleteDoc(doc(db, collectionName, id));
          return;
        } catch {
          // fall through to local
        }
      }
      setData((prev) => prev.filter((item) => item.id !== id));
    },
    [collectionName]
  );

  return { data, loading: false, error: null, add, update, remove };
}

// Seed — safe to call, no-ops if Firestore is unhealthy
export async function seedFirestore() {
  const db = getDb();
  if (!db || !firestoreHealthy) return;

  const healthy = await checkFirestoreHealth();
  if (!healthy) return;

  const collections: { name: string; data: any[] }[] = [
    { name: 'patients', data: mockPatients },
    { name: 'doctors', data: mockDoctors },
    { name: 'appointments', data: mockAppointments },
    { name: 'notifications', data: mockNotifications },
    { name: 'analyticsData', data: mockAnalyticsData.map((d, i) => ({ ...d, id: `AD${i}` })) },
    { name: 'departmentAnalytics', data: mockDepartmentAnalytics.map((d, i) => ({ ...d, id: `DA${i}` })) },
    { name: 'activityLog', data: mockActivityLog },
    { name: 'medicalTimeline', data: mockMedicalTimeline },
    { name: 'reports', data: mockReports },
    { name: 'departments', data: mockDepartments },
  ];

  for (const { name, data } of collections) {
    try {
      const snapshot = await getDocs(collection(db, name));
      if (snapshot.empty) {
        for (const item of data) {
          try {
            const { id: _id, ...rest } = item as any;
            await addDoc(collection(db, name), rest);
          } catch {
            // skip
          }
        }
      }
    } catch {
      // skip
    }
  }
}

export function usePatients() {
  return useFirestoreCollection<Patient>('patients', mockPatients);
}

export function useDoctors() {
  return useFirestoreCollection<Doctor>('doctors', mockDoctors);
}

export function useAppointments() {
  return useFirestoreCollection<Appointment>('appointments', mockAppointments);
}

export function useNotifications() {
  return useFirestoreCollection<NotificationAlert>('notifications', mockNotifications);
}

export function useAnalyticsData() {
  return useFirestoreCollection<AnalyticsData & { id: string }>('analyticsData', mockAnalyticsData as (AnalyticsData & { id: string })[]);
}

export function useDepartmentAnalytics() {
  return useFirestoreCollection<DepartmentAnalytics & { id: string }>('departmentAnalytics', mockDepartmentAnalytics as (DepartmentAnalytics & { id: string })[]);
}

export function useActivityLog() {
  return useFirestoreCollection<ActivityLog>('activityLog', mockActivityLog);
}

export function useMedicalTimeline() {
  return useFirestoreCollection<MedicalTimelineEvent>('medicalTimeline', mockMedicalTimeline);
}

export function useReports() {
  return useFirestoreCollection<ReportSummary>('reports', mockReports);
}

export function useDepartments() {
  return useFirestoreCollection<Department>('departments', mockDepartments);
}
