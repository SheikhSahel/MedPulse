'use client';

import { motion } from 'framer-motion';
import { Clock, MapPin, Play, Check, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Appointment } from '@/types';
import { formatTime, formatDate } from '@/lib/utils';
import { useToastStore } from '@/components/ui/toast';

interface AppointmentCardProps {
  appointment: Appointment;
  delay?: number;
}

export function AppointmentCard({ appointment, delay = 0 }: AppointmentCardProps) {
  const addToast = useToastStore((s) => s.addToast);

  const statusColors = {
    scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    'in-progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    emergency: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  };

  const typeColors = {
    consultation: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    'follow-up': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    checkup: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    emergency: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  };

  const handleStart = () => {
    addToast({
      type: 'success',
      title: 'Appointment started',
      message: `Now seeing ${appointment.patientName}.`,
    });
  };

  const handleComplete = () => {
    addToast({
      type: 'success',
      title: 'Appointment completed',
      message: `${appointment.patientName}'s visit has been marked as complete.`,
    });
  };

  const handleCancel = () => {
    addToast({
      type: 'warning',
      title: 'Appointment cancelled',
      message: `${appointment.patientName}'s appointment has been cancelled.`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ y: -2 }}
    >
      <Card className="p-4 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-md hover:shadow-lg transition-all">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100">
              {appointment.patientName}
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">{appointment.doctorName}</p>
          </div>
          <div className="flex gap-2">
            <Badge
              className={`${statusColors[appointment.status as keyof typeof statusColors]}`}
              variant="secondary"
            >
              {appointment.status}
            </Badge>
            <Badge
              className={`${typeColors[appointment.type as keyof typeof typeColors]}`}
              variant="secondary"
            >
              {appointment.type}
            </Badge>
          </div>
        </div>

        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>
              {formatDate(appointment.date)} at {formatTime(appointment.time)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>{appointment.department}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50">
          {appointment.status === 'scheduled' && (
            <>
              <Button size="sm" className="flex-1 gap-1" onClick={handleStart}>
                <Play className="w-3 h-3" />
                Start
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                onClick={handleCancel}
              >
                <X className="w-3 h-3" />
                Cancel
              </Button>
            </>
          )}
          {appointment.status === 'in-progress' && (
            <Button size="sm" className="flex-1 gap-1" onClick={handleComplete}>
              <Check className="w-3 h-3" />
              Complete Visit
            </Button>
          )}
          {appointment.status === 'completed' && (
            <span className="text-xs text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Completed
            </span>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
