'use client';

import { useMemo } from 'react';
const TODAY = new Date().toISOString().slice(0, 10);
import { Stethoscope, Clock3, CheckCircle2, Users } from 'lucide-react';
import { StatsCard } from '@/components/cards/StatsCard';
import { AppointmentCard } from '@/components/cards/AppointmentCard';
import { QueueIndicator } from '@/components/cards/QueueIndicator';
import { ScheduleTimeline } from '@/components/cards/ScheduleTimeline';
import { AlertBanner } from '@/components/cards/AlertBanner';
import { WelcomeHeader } from '@/components/cards/WelcomeHeader';
import { SectionSkeleton } from '@/components/ui/section-skeleton';
import { useAppData } from '@/providers/AppDataProvider';
import { useI18n } from '@/lib/i18n';

export function DoctorDashboard() {
  const { appointments, loading, error } = useAppData();
  const { t } = useI18n();

  const todaysAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.date === TODAY),
    [appointments]
  );

  const inProgress = todaysAppointments.filter((appointment) => appointment.status === 'in-progress');
  const completed = todaysAppointments.filter((appointment) => appointment.status === 'completed');

  const queue = todaysAppointments.slice(0, 4).map((appointment, index) => ({
    id: appointment.id,
    name: appointment.patientName,
    waitMinutes: 6 + index * 4,
    priority: (index === 0 ? 'urgent' : 'standard') as 'urgent' | 'standard',
  }));

  if (loading) return <SectionSkeleton title="Doctor Command Center" />;
  if (error) return <AlertBanner variant="warning" title={t.dataUnavailable} message={t.dataUnavailableMsg} />;

  return (
    <div className="space-y-8">
      <WelcomeHeader />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label={t.todayAppointments} value={todaysAppointments.length} change={8} trend="up" icon={<Stethoscope className="h-5 w-5" />} />
        <StatsCard label={t.inProgress} value={inProgress.length} change={0} trend="neutral" icon={<Clock3 className="h-5 w-5" />} />
        <StatsCard label={t.completed} value={completed.length} change={6} trend="up" icon={<CheckCircle2 className="h-5 w-5" />} />
        <StatsCard label={t.queue} value={`${queue.length} ${t.waiting}`} change={2} trend="up" icon={<Users className="h-5 w-5" />} />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.todayAppointments}</h2>
          <div className="grid gap-4">
            {todaysAppointments.map((appointment, index) => (
              <AppointmentCard key={appointment.id} appointment={appointment} delay={index * 0.05} />
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 space-y-6">
          <QueueIndicator queue={queue} />
          <ScheduleTimeline appointments={todaysAppointments.slice(0, 4)} />
        </div>
      </div>
    </div>
  );
}
