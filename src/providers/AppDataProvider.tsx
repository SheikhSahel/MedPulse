'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useMemo } from 'react';
import {
  usePatients as useFsPatients,
  useDoctors as useFsDoctors,
  useAppointments as useFsAppointments,
  useNotifications as useFsNotifications,
  useAnalyticsData as useFsAnalyticsData,
  useDepartmentAnalytics as useFsDeptAnalytics,
  useActivityLog as useFsActivityLog,
  useMedicalTimeline as useFsMedicalTimeline,
  useReports as useFsReports,
  useDepartments as useFsDepartments,
} from '@/lib/firestore-hooks';
import type { Patient, Doctor, Appointment, NotificationAlert } from '@/types';
import {
  mockAnalyticsData,
  mockDepartmentAnalytics,
  mockActivityLog,
  mockMedicalTimeline,
  mockReports,
  mockDepartments,
} from '@/data/mock';

interface AppDataContextValue {
  patients: Patient[];
  doctors: Doctor[];
  appointments: Appointment[];
  notifications: NotificationAlert[];
  activityLog: typeof mockActivityLog;
  departments: typeof mockDepartments;
  analyticsData: typeof mockAnalyticsData;
  departmentAnalytics: typeof mockDepartmentAnalytics;
  reports: typeof mockReports;
  medicalTimeline: typeof mockMedicalTimeline;
  loading: boolean;
  error: string | null;
  refresh: () => void;

  // CRUD operations
  addAppointment: (apt: Omit<Appointment, 'id'>) => Promise<string>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => Promise<void>;
  removeAppointment: (id: string) => Promise<void>;

  addPatient: (patient: Omit<Patient, 'id'>) => Promise<string>;
  updatePatient: (id: string, updates: Partial<Patient>) => Promise<void>;
  removePatient: (id: string) => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const { data: patients, loading: pLoading, add: addPatientRaw, update: updatePatient, remove: removePatient } = useFsPatients();
  const { data: doctors, loading: dLoading } = useFsDoctors();
  const { data: appointments, loading: aLoading, add: addAppointmentRaw, update: updateAppointment, remove: removeAppointment } = useFsAppointments();
  const { data: notifications, loading: nLoading } = useFsNotifications();
  const { data: analyticsDataRaw, loading: analyticsLoading } = useFsAnalyticsData();
  const { data: deptAnalyticsRaw, loading: deptLoading } = useFsDeptAnalytics();
  const { data: activityLogRaw, loading: actLoading } = useFsActivityLog();
  const { data: medicalTimelineRaw, loading: medLoading } = useFsMedicalTimeline();
  const { data: reportsRaw, loading: repLoading } = useFsReports();
  const { data: departmentsRaw, loading: dept2Loading } = useFsDepartments();

  const loading = pLoading || dLoading || aLoading || nLoading || analyticsLoading || deptLoading || actLoading || medLoading || repLoading || dept2Loading;

  // Wrappers to add missing required fields
  const addAppointment = async (apt: Omit<Appointment, 'id'>) => {
    return addAppointmentRaw(apt as any);
  };

  const addPatient = async (patient: Omit<Patient, 'id'>) => {
    return addPatientRaw(patient as any);
  };

  const refresh = () => {
    // Real-time listeners auto-update
  };

  // Use Firestore data when available, fall back to mock data
  const analyticsData = useMemo(() => {
    if (analyticsDataRaw && analyticsDataRaw.length > 0) return analyticsDataRaw;
    return mockAnalyticsData;
  }, [analyticsDataRaw]);

  const departmentAnalytics = useMemo(() => {
    if (deptAnalyticsRaw && deptAnalyticsRaw.length > 0) return deptAnalyticsRaw;
    return mockDepartmentAnalytics;
  }, [deptAnalyticsRaw]);

  const activityLog = useMemo(() => {
    if (activityLogRaw && activityLogRaw.length > 0) return activityLogRaw;
    return mockActivityLog;
  }, [activityLogRaw]);

  const medicalTimeline = useMemo(() => {
    if (medicalTimelineRaw && medicalTimelineRaw.length > 0) return medicalTimelineRaw;
    return mockMedicalTimeline;
  }, [medicalTimelineRaw]);

  const reports = useMemo(() => {
    if (reportsRaw && reportsRaw.length > 0) return reportsRaw;
    return mockReports;
  }, [reportsRaw]);

  const departments = useMemo(() => {
    if (departmentsRaw && departmentsRaw.length > 0) return departmentsRaw;
    return mockDepartments;
  }, [departmentsRaw]);

  const value = useMemo(
    () => ({
      patients,
      doctors,
      appointments,
      notifications,
      activityLog,
      departments,
      analyticsData,
      departmentAnalytics,
      reports,
      medicalTimeline,
      loading,
      error: null,
      refresh,
      addAppointment,
      updateAppointment,
      removeAppointment,
      addPatient,
      updatePatient,
      removePatient,
    }),
    [patients, doctors, appointments, notifications, loading, activityLog, departments, analyticsData, departmentAnalytics, reports, medicalTimeline]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used within AppDataProvider');
  }
  return context;
}
