'use client';

import { Patient } from '@/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Mail, Phone, Droplet, Eye, Calendar } from 'lucide-react';
import { useToastStore } from '@/components/ui/toast';

interface PatientCardProps {
  patient: Patient;
}

export function PatientCard({ patient }: PatientCardProps) {
  const addToast = useToastStore((s) => s.addToast);

  const statusClass =
    patient.status === 'active'
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200'
      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

  return (
    <Card className="p-5 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-md hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {patient.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{patient.id}</p>
        </div>
        <Badge className={statusClass}>{patient.status}</Badge>
      </div>

      <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <Mail className="h-3.5 w-3.5" />
          <span>{patient.email}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="h-3.5 w-3.5" />
          <span>{patient.phone}</span>
        </div>
        <div className="flex items-center gap-2">
          <Droplet className="h-3.5 w-3.5" />
          <span>Blood type {patient.bloodType}</span>
        </div>
      </div>

      <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        Last visit {new Date(patient.lastVisit).toLocaleDateString()}
      </div>

      <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/50">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-1"
          onClick={() =>
            addToast({
              type: 'info',
              title: 'Viewing profile',
              message: `Opening ${patient.name}'s full profile.`,
            })
          }
        >
          <Eye className="w-3 h-3" />
          View
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-1"
          onClick={() =>
            addToast({
              type: 'info',
              title: 'Booking appointment',
              message: `Scheduling appointment for ${patient.name}.`,
            })
          }
        >
          <Calendar className="w-3 h-3" />
          Book
        </Button>
      </div>
    </Card>
  );
}
