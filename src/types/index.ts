import type { ReactNode } from 'react';

export type UserRole = 'admin' | 'doctor' | 'patient';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department?: string;
  specialization?: string;
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodType: string;
  address: string;
  emergencyContact: string;
  medicalHistory: string[];
  allergies: string[];
  currentMedications: string[];
  insuranceProvider: string;
  insurancePolicyNumber: string;
  lastVisit: string;
  status: 'active' | 'inactive';
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  department: string;
  qualifications: string[];
  licenseNumber: string;
  experience: number;
  availability: string[];
  consultationFee: number;
  rating: number;
  totalPatients: number;
  status: 'available' | 'busy' | 'offline';
  avatar?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  patientName: string;
  doctorName: string;
  department: string;
  date: string;
  time: string;
  duration: number;
  type: 'consultation' | 'follow-up' | 'checkup' | 'emergency';
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  notes?: string;
  prescription?: string;
  diagnosis?: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  doctor_count: number;
  patient_count: number;
  beds_total: number;
  beds_occupied: number;
  manager: string;
}

export interface Hospital {
  id: string;
  name: string;
  location: string;
  totalBeds: number;
  occupiedBeds: number;
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  completedAppointments: number;
  revenue: number;
  departments: Department[];
}

export interface AnalyticsData {
  date: string;
  appointments: number;
  patients: number;
  revenue: number;
}

export interface DepartmentAnalytics {
  name: string;
  patients: number;
  doctors: number;
  beds: number;
}

export interface NotificationAlert {
  id: string;
  type: 'alert' | 'info' | 'warning' | 'success';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  description: string;
  category: string;
}

export interface MedicalReport {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  type: 'lab' | 'imaging' | 'general';
  title: string;
  description: string;
  fileUrl?: string;
}

export interface MedicalTimelineEvent {
  id: string;
  date: string;
  title: string;
  summary: string;
  category: 'visit' | 'lab' | 'medication' | 'procedure';
  provider: string;
}

export interface ReportSummary {
  id: string;
  title: string;
  type: 'lab' | 'imaging' | 'general';
  status: 'ready' | 'pending';
  date: string;
  doctor: string;
}

export interface StatsCardData {
  label: string;
  value: string | number;
  change: number;
  icon: ReactNode;
  trend: 'up' | 'down' | 'neutral';
}

export interface BedOccupancyData {
  name: string;
  value: number;
}
