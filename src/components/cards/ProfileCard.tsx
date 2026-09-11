'use client';

import { Patient } from '@/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Shield, MapPin, Phone } from 'lucide-react';

interface ProfileCardProps {
  patient: Patient;
}

export function ProfileCard({ patient }: ProfileCardProps) {
  return (
    <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="bg-primary rounded-full p-2 text-white">
          <User className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {patient.name}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Patient ID {patient.id}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 text-sm text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4" />
          <span>{patient.phone}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <span>{patient.address}</span>
        </div>
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4" />
          <span>{patient.insuranceProvider}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Badge variant="outline">Blood {patient.bloodType}</Badge>
        <Badge variant="outline">{patient.gender}</Badge>
      </div>
    </Card>
  );
}
