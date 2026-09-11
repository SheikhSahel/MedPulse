'use client';

import { useMemo } from 'react';
import { AppointmentBooking } from '@/components/cards/AppointmentBooking';
import { ProfileCard } from '@/components/cards/ProfileCard';
import { MedicalTimeline } from '@/components/cards/MedicalTimeline';
import { ReportsPanel } from '@/components/cards/ReportsPanel';
import { AlertBanner } from '@/components/cards/AlertBanner';
import { WelcomeHeader } from '@/components/cards/WelcomeHeader';
import { SectionSkeleton } from '@/components/ui/section-skeleton';
import { useAppData } from '@/providers/AppDataProvider';
import { useI18n } from '@/lib/i18n';

export function PatientDashboard() {
  const {
    patients,
    departments: departmentList,
    doctors: doctorList,
    medicalTimeline,
    reports,
    loading,
    error,
  } = useAppData();
  const { t } = useI18n();
  const patient = patients[0];

  const departmentNames = useMemo(
    () => departmentList.map((dept) => dept.name),
    [departmentList]
  );

  const doctorNames = useMemo(
    () => doctorList.map((doctor) => doctor.name),
    [doctorList]
  );

  if (loading) {
    return <SectionSkeleton title={t.patientGreeting} cards={2} rows={3} />;
  }

  if (error || !patient) {
    return (
      <AlertBanner
        variant="warning"
        title={t.dataUnavailable}
        message={t.dataUnavailableMsg}
      />
    );
  }

  return (
    <div className="space-y-8">
      <WelcomeHeader />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ProfileCard patient={patient} />
        </div>
        <div className="lg:col-span-8">
          <AppointmentBooking departments={departmentNames} doctors={doctorNames} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MedicalTimeline events={medicalTimeline} />
        </div>
        <div className="lg:col-span-5">
          <ReportsPanel reports={reports} />
        </div>
      </div>
    </div>
  );
}
