'use client';

import { FIRESTORE_ENABLED, getDb } from '@/lib/firebase';

export interface AuditLogEntry {
  action: string;
  userId: string;
  userName: string;
  userRole: string;
  targetType: 'patient' | 'appointment' | 'settings' | 'auth' | 'system';
  targetId?: string;
  details: string;
  timestamp: number;
}

export async function logAuditAction(
  entry: Omit<AuditLogEntry, 'timestamp'>
): Promise<void> {
  if (!FIRESTORE_ENABLED) return; // Skip when Firestore is disabled
  try {
    const db = getDb();
    if (!db) return;
    const { collection, addDoc, Timestamp } = await import('firebase/firestore');
    await addDoc(collection(db, 'audit_logs'), {
      ...entry,
      timestamp: Timestamp.now().toMillis(),
    });
  } catch {
    // Silently fail — audit logging should never break the app
  }
}

export const audit = {
  patientCreated: (userId: string, userName: string, userRole: string, patientName: string) =>
    logAuditAction({ action: 'patient_created', userId, userName, userRole, targetType: 'patient', details: `Created patient: ${patientName}` }),

  patientUpdated: (userId: string, userName: string, userRole: string, patientName: string) =>
    logAuditAction({ action: 'patient_updated', userId, userName, userRole, targetType: 'patient', details: `Updated patient: ${patientName}` }),

  patientDeleted: (userId: string, userName: string, userRole: string, patientName: string) =>
    logAuditAction({ action: 'patient_deleted', userId, userName, userRole, targetType: 'patient', details: `Deleted patient: ${patientName}` }),

  appointmentCreated: (userId: string, userName: string, userRole: string, details: string) =>
    logAuditAction({ action: 'appointment_created', userId, userName, userRole, targetType: 'appointment', details }),

  appointmentUpdated: (userId: string, userName: string, userRole: string, details: string) =>
    logAuditAction({ action: 'appointment_updated', userId, userName, userRole, targetType: 'appointment', details }),

  settingsSaved: (userId: string, userName: string, userRole: string) =>
    logAuditAction({ action: 'settings_saved', userId, userName, userRole, targetType: 'settings', details: 'User saved settings' }),

  signIn: (userId: string, userName: string, userRole: string) =>
    logAuditAction({ action: 'sign_in', userId, userName, userRole, targetType: 'auth', details: 'User signed in' }),

  signOut: (userId: string, userName: string, userRole: string) =>
    logAuditAction({ action: 'sign_out', userId, userName, userRole, targetType: 'auth', details: 'User signed out' }),
};
