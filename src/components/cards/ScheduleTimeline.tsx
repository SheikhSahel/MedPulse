'use client';

import { Card } from '@/components/ui/card';
import { Appointment } from '@/types';

interface ScheduleTimelineProps {
  title?: string;
  appointments: Appointment[];
}

export function ScheduleTimeline({ title = 'Upcoming Schedule', appointments }: ScheduleTimelineProps) {
  return (
    <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      <div className="mt-4 space-y-4">
        {appointments.map((appointment) => (
          <div key={appointment.id} className="flex items-start gap-4">
            <div className="w-14 text-xs text-slate-500 dark:text-slate-400 mt-1">{appointment.time}</div>
            <div className="flex-1 rounded-lg border border-slate-200/60 dark:border-slate-700/60 px-3 py-2">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {appointment.patientName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {appointment.department} with {appointment.doctorName}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
