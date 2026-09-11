'use client';

import { AppointmentBoard } from '@/components/cards/AppointmentBoard';
import { AlertBanner } from '@/components/cards/AlertBanner';
import { SectionSkeleton } from '@/components/ui/section-skeleton';
import { useAppData } from '@/providers/AppDataProvider';

export function AppointmentsOverview() {
  const { appointments, loading, error } = useAppData();

  if (loading) {
    return <SectionSkeleton title="Appointment Management" cards={3} rows={2} />;
  }

  if (error) {
    return (
      <AlertBanner
        variant="warning"
        title="Appointments unavailable"
        message="We could not load appointment data."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-slate-100">
          Appointment Management
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Visualize schedules, drag cards, and monitor queue status.
        </p>
      </div>

      <AppointmentBoard appointments={appointments} />
    </div>
  );
}
