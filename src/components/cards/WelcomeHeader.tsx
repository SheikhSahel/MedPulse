'use client';

import { useEffect, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/lib/i18n';

export function WelcomeHeader() {
  const { userRole } = useAppStore();
  const { user: authUser } = useAuth();
  const { t } = useI18n();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return t.goodMorning;
    if (hour < 17) return t.goodAfternoon;
    return t.goodEvening;
  };

  const roleGreetings: Record<string, string> = {
    admin: t.adminGreeting,
    doctor: t.doctorGreeting,
    patient: t.patientGreeting,
  };

  const displayName = authUser?.fullName || 'Dr. Sheikh Sahel';

  const dateStr = currentTime.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const timeStr = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-2">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-slate-100">
          {getGreeting()}, {displayName}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {roleGreetings[userRole] || t.dashboard}
        </p>
      </div>
      <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4" />
          {mounted ? (
            <span>{dateStr}</span>
          ) : (
            <span className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
          )}
        </div>
        <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums">
          <Clock className="w-4 h-4" />
          {mounted ? (
            <span>{timeStr}</span>
          ) : (
            <span className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
          )}
        </div>
      </div>
    </div>
  );
}
