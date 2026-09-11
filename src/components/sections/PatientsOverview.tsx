'use client';

import { PatientTable } from '@/components/tables/PatientTable';
import { PatientCard } from '@/components/cards/PatientCard';
import { MedicalTimeline } from '@/components/cards/MedicalTimeline';
import { AlertBanner } from '@/components/cards/AlertBanner';
import { SectionSkeleton } from '@/components/ui/section-skeleton';
import { useAppData } from '@/providers/AppDataProvider';

export function PatientsOverview() {
  const { patients, medicalTimeline, loading, error } = useAppData();

  if (loading) {
    return <SectionSkeleton title="Patient Management" cards={4} rows={2} />;
  }

  if (error) {
    return (
      <AlertBanner
        variant="warning"
        title="Patient records unavailable"
        message="We could not load patient records."
      />
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-slate-100">
          Patient Management
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Search, filter, and monitor patient records in real time.
        </p>
      </div>

      <PatientTable patients={patients} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {patients.slice(0, 4).map((patient) => (
          <PatientCard key={patient.id} patient={patient} />
        ))}
      </div>

      <MedicalTimeline events={medicalTimeline} />
    </div>
  );
}
