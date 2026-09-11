'use client';

import { Patient } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Droplet,
  Shield,
  AlertTriangle,
  Pill,
  Calendar,
  Heart,
} from 'lucide-react';
import { calculateAge } from '@/lib/utils';

interface PatientDetailDialogProps {
  patient: Patient | null;
  open: boolean;
  onClose: () => void;
}

export function PatientDetailDialog({ patient, open, onClose }: PatientDetailDialogProps) {
  if (!patient) return null;

  const age = calculateAge(patient.dateOfBirth);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center text-lg font-bold shrink-0">
              {patient.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <DialogTitle>{patient.name}</DialogTitle>
              <DialogDescription>
                {patient.id} · {age} years old · {patient.gender}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* Status & Quick Info */}
          <div className="flex flex-wrap gap-2">
            <Badge
              className={
                patient.status === 'active'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200'
                  : 'bg-slate-100 text-slate-700'
              }
            >
              {patient.status}
            </Badge>
            <Badge variant="outline">Blood {patient.bloodType}</Badge>
            <Badge variant="outline">{patient.gender}</Badge>
          </div>

          {/* Contact Info */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Contact Information
            </h4>
            <div className="grid grid-cols-1 gap-2 text-sm">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{patient.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{patient.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{patient.address}</span>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Emergency Contact
            </h4>
            <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{patient.emergencyContact}</span>
            </div>
          </div>

          {/* Medical Info */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Medical Information
            </h4>

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
                <Heart className="w-3 h-3" /> Medical History
              </p>
              <div className="flex flex-wrap gap-1">
                {patient.medicalHistory.length > 0 ? (
                  patient.medicalHistory.map((condition) => (
                    <Badge key={condition} variant="secondary" className="text-xs">
                      {condition}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">None reported</span>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Allergies
              </p>
              <div className="flex flex-wrap gap-1">
                {patient.allergies.length > 0 ? (
                  patient.allergies.map((allergy) => (
                    <Badge key={allergy} className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 text-xs">
                      {allergy}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No known allergies</span>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
                <Pill className="w-3 h-3" /> Current Medications
              </p>
              <div className="flex flex-wrap gap-1">
                {patient.currentMedications.length > 0 ? (
                  patient.currentMedications.map((med) => (
                    <Badge key={med} variant="outline" className="text-xs">
                      {med}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No current medications</span>
                )}
              </div>
            </div>
          </div>

          {/* Insurance */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Insurance
            </h4>
            <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <Shield className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{patient.insuranceProvider} — Policy #{patient.insurancePolicyNumber}</span>
            </div>
          </div>

          {/* Last Visit */}
          <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 pt-2">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>Last visit: {new Date(patient.lastVisit).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button className="flex-1">Book Appointment</Button>
            <Button variant="outline" className="flex-1">View History</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
