'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Phone, CheckCircle } from 'lucide-react';
import { useToastStore } from '@/components/ui/toast';
import { useI18n } from '@/lib/i18n';

interface QueueItem {
  id: string;
  name: string;
  waitMinutes: number;
  priority: 'standard' | 'urgent' | 'critical';
}

interface QueueIndicatorProps {
  title?: string;
  queue: QueueItem[];
}

const priorityStyles: Record<QueueItem['priority'], string> = {
  standard: 'bg-surface-muted text-neutral dark:bg-surface-muted/40 dark:text-neutral',
  urgent: 'bg-warning/15 text-warning dark:bg-warning/25 dark:text-warning',
  critical: 'bg-danger/15 text-danger dark:bg-danger/25 dark:text-danger',
};

export function QueueIndicator({ title, queue: initialQueue }: QueueIndicatorProps) {
  const [queue, setQueue] = useState(initialQueue);
  const addToast = useToastStore((s) => s.addToast);
  const { t } = useI18n();

  const callPatient = (name: string) => {
    addToast({
      type: 'info',
      title: t.callingPatient || 'Calling patient',
      message: `${t.paging || 'Paging'} ${name} ${t.toReception || 'to the reception desk.'}`,
    });
  };

  const completePatient = (id: string, name: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
    addToast({
      type: 'success',
      title: t.patientCheckedIn || 'Patient checked in',
      message: `${name} ${t.hasBeenMoved || 'has been moved from the queue.'}`,
    });
  };

  return (
    <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {title || t.livePatientQueue || 'Live Patient Queue'}
        </h3>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
          {t.live || 'Live'}
        </span>
      </div>

      <div className="mt-4 space-y-3" role="list" aria-label={title || 'Patient queue'}>
        {queue.map((item, index) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between rounded-lg border border-slate-200/60 dark:border-slate-700/60 px-3 py-2.5 group"
            role="listitem"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                {item.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.wait || 'Wait'} {item.waitMinutes} {t.mins || 'mins'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={priorityStyles[item.priority]}>{item.priority}</Badge>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => callPatient(item.name)}
                  aria-label={`${t.call || 'Call'} ${item.name}`}
                >
                  <Phone className="w-3 h-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => completePatient(item.id, item.name)}
                  aria-label={`${t.checkIn || 'Check in'} ${item.name}`}
                  className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20"
                >
                  <CheckCircle className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </motion.div>
        ))}

        {queue.length === 0 && (
          <div className="text-center py-6">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-sm text-slate-500">{t.queueEmpty || 'Queue is empty'}</p>
          </div>
        )}
      </div>
    </Card>
  );
}
