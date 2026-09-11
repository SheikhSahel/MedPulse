'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Users, Stethoscope, BedDouble, Activity, TrendingUp } from 'lucide-react';
import { useAppData } from '@/providers/AppDataProvider';
import type { DepartmentAnalytics } from '@/types';

interface DepartmentDrilldownProps {
  department: DepartmentAnalytics | null;
  onClose: () => void;
}

export function DepartmentDrilldown({ department, onClose }: DepartmentDrilldownProps) {
  const { departments, patients, doctors, appointments } = useAppData();

  if (!department) return null;

  const dept = departments.find(
    (d) => d.name.toLowerCase() === department.name.toLowerCase()
  );

  const deptDoctors = doctors.filter(
    (doc) => doc.department.toLowerCase() === department.name.toLowerCase()
  );

  const deptPatients = patients.slice(0, Math.min(department.patients, 10));

  const deptAppointments = appointments.filter(
    (apt) => apt.department.toLowerCase() === department.name.toLowerCase()
  );

  const completedCount = deptAppointments.filter((a) => a.status === 'completed').length;
  const scheduledCount = deptAppointments.filter((a) => a.status === 'scheduled').length;
  const inProgressCount = deptAppointments.filter((a) => a.status === 'in-progress').length;

  return (
    <AnimatePresence>
      {department && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-4 md:inset-x-auto md:inset-y-8 md:max-w-2xl md:mx-auto z-50 overflow-hidden rounded-2xl border border-slate-200/50 dark:border-slate-700/50 shadow-2xl bg-white dark:bg-slate-900 flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-200/50 dark:border-slate-700/50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {department.name}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Department Overview & Analytics
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close drill-down">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Stats Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatBox icon={<Users className="w-5 h-5" />} label="Patients" value={department.patients} color="blue" />
                <StatBox icon={<Stethoscope className="w-5 h-5" />} label="Doctors" value={department.doctors} color="green" />
                <StatBox
                  icon={<BedDouble className="w-5 h-5" />}
                  label="Beds"
                  value={dept ? `${dept.beds_occupied}/${dept.beds_total}` : department.beds}
                  color="purple"
                />
                <StatBox
                  icon={<Activity className="w-5 h-5" />}
                  label="Appointments"
                  value={deptAppointments.length}
                  color="orange"
                />
              </div>

              {/* Description */}
              {dept && (
                <Card className="p-4 bg-slate-50/80 dark:bg-slate-800/50">
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                        About this Department
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                        {dept.description}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                        Managed by {dept.manager} • {dept.beds_occupied}/{dept.beds_total} beds occupied
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {/* Appointment Status Breakdown */}
              <Card className="p-4">
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-3">
                  Appointment Status
                </h4>
                <div className="space-y-2">
                  <StatusBar label="Scheduled" count={scheduledCount} total={deptAppointments.length} color="bg-blue-500" />
                  <StatusBar label="In Progress" count={inProgressCount} total={deptAppointments.length} color="bg-yellow-500" />
                  <StatusBar label="Completed" count={completedCount} total={deptAppointments.length} color="bg-green-500" />
                </div>
              </Card>

              {/* Doctors List */}
              {deptDoctors.length > 0 && (
                <Card className="p-4">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-3">
                    Department Doctors
                  </h4>
                  <div className="space-y-2">
                    {deptDoctors.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-slate-50/80 dark:bg-slate-800/50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                            {doc.name.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{doc.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{doc.specialization}</p>
                          </div>
                        </div>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            doc.status === 'available'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : doc.status === 'busy'
                              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Recent Patients (sample) */}
              {deptPatients.length > 0 && (
                <Card className="p-4">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-3">
                    Recent Patients (showing {Math.min(10, department.patients)} of {department.patients})
                  </h4>
                  <div className="space-y-2">
                    {deptPatients.map((patient) => (
                      <div
                        key={patient.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-slate-50/80 dark:bg-slate-800/50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                            {patient.name.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{patient.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{patient.email}</p>
                          </div>
                        </div>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            patient.status === 'active'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                          }`}
                        >
                          {patient.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function StatBox({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: 'blue' | 'green' | 'purple' | 'orange';
}) {
  const colorMap = {
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
  };

  return (
    <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 text-center">
      <div className={`w-10 h-10 rounded-lg mx-auto mb-2 flex items-center justify-center ${colorMap[color]}`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</p>
    </div>
  );
}

function StatusBar({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-slate-600 dark:text-slate-300 w-24 shrink-0">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
      <span className="text-xs font-medium text-slate-600 dark:text-slate-300 w-12 text-right">
        {count}
      </span>
    </div>
  );
}
