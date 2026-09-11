'use client';

import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { MedicalTimelineEvent } from '@/types';
import { Calendar, Activity, Pill, Stethoscope } from 'lucide-react';

interface MedicalTimelineProps {
  events: MedicalTimelineEvent[];
}

const icons: Record<MedicalTimelineEvent['category'], ReactNode> = {
  visit: <Stethoscope className="h-4 w-4" />,
  lab: <Activity className="h-4 w-4" />,
  medication: <Pill className="h-4 w-4" />,
  procedure: <Calendar className="h-4 w-4" />,
};

export function MedicalTimeline({ events }: MedicalTimelineProps) {
  return (
    <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        Medical Timeline
      </h3>
      <div className="mt-4 space-y-4">
        {events.map((event) => (
          <div key={event.id} className="flex gap-4">
            <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 flex items-center justify-center">
              {icons[event.category]}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {event.title}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{event.provider}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {event.summary}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {new Date(event.date).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
