'use client';

import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { ActivityLog } from '@/types';
import { useI18n } from '@/lib/i18n';
import {
  UserPlus,
  Calendar,
  FileText,
  Pill,
  HardDrive,
  Activity,
} from 'lucide-react';

interface ActivityTimelineProps {
  activities: ActivityLog[];
}

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  const { t } = useI18n();

  const getIcon = (category: string) => {
    const iconProps = 'w-4 h-4';
    switch (category) {
      case 'admission':
        return <UserPlus className={iconProps} />;
      case 'appointment':
        return <Calendar className={iconProps} />;
      case 'report':
        return <FileText className={iconProps} />;
      case 'prescription':
        return <Pill className={iconProps} />;
      case 'system':
        return <HardDrive className={iconProps} />;
      default:
        return <Activity className={iconProps} />;
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      admission: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      appointment: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      report: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      prescription: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      system: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
    };
    return colors[category] || colors.system;
  };

  return (
    <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <div className="p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-6">
          {t.recentActivity || 'Recent Activity'}
        </h3>

        <div className="relative space-y-6" role="list" aria-label="Activity timeline">
          {activities.slice(0, 6).map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex gap-4"
              role="listitem"
            >
              {index !== activities.length - 1 && (
                <div className="absolute left-6 top-12 w-0.5 h-12 bg-linear-to-b from-blue-300 dark:from-blue-600/50 to-transparent" aria-hidden="true" />
              )}

              <div className="relative z-10">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(activity.category)}`}
                  aria-hidden="true"
                >
                  {getIcon(activity.category)}
                </div>
              </div>

              <div className="flex-1 pt-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {activity.action}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {activity.description}
                </p>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-500 dark:text-slate-500">
                  <span className="font-medium">{activity.user}</span>
                  <span aria-hidden="true">•</span>
                  <time>
                    {new Date(activity.timestamp).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Card>
  );
}
