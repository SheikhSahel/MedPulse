'use client';

import { useState, useCallback, useMemo, useRef } from 'react';
import { Appointment } from '@/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useAppData } from '@/providers/AppDataProvider';
import { useToastStore } from '@/components/ui/toast';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/providers/AuthProvider';
import { audit } from '@/lib/audit-log';
import { GripVertical, ArrowRight, X } from 'lucide-react';

interface AppointmentBoardProps {
  appointments: Appointment[];
}

type StatusKey = Appointment['status'] | 'emergency';

const statusColumns: StatusKey[] = [
  'scheduled',
  'in-progress',
  'completed',
  'emergency',
  'cancelled',
];

const statusColors: Record<StatusKey, string> = {
  scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200',
  'in-progress': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200',
  emergency: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200',
  cancelled: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

function getWeekDates(): { day: string; date: number; sessions: number }[] {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return dayNames.map((day, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { day, date: d.getDate(), sessions: 2 + Math.floor(Math.random() * 4) };
  });
}

function getWeekRange(): string {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${fmt(monday)} - ${fmt(sunday)}`;
}

// Which status transitions are valid (emergency is virtual, based on type)
const validTransitions: Record<string, Appointment['status'][]> = {
  scheduled: ['in-progress', 'cancelled'],
  'in-progress': ['completed', 'cancelled'],
  emergency: ['in-progress', 'cancelled'],
  completed: [],
  cancelled: [],
};

export function AppointmentBoard({ appointments }: AppointmentBoardProps) {
  const { updateAppointment } = useAppData();
  const addToast = useToastStore((s) => s.addToast);
  const { t } = useI18n();
  const { user: authUser } = useAuth();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [cancelConfirm, setCancelConfirm] = useState<{ apt: Appointment; toStatus: Appointment['status'] } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const statusLabels: Record<StatusKey, string> = useMemo(() => ({
    scheduled: t.scheduled,
    'in-progress': t.inProgressStatus,
    completed: t.completedStatus,
    emergency: t.emergency || 'Emergency',
    cancelled: t.cancelled || 'Cancelled',
  }), [t]);

  const grouped = statusColumns.reduce(
    (acc, status) => {
      acc[status] = appointments.filter((apt) =>
        status === 'emergency'
          ? apt.type === 'emergency'
          : apt.status === status && apt.type !== 'emergency'
      );
      return acc;
    },
    {} as Record<StatusKey, Appointment[]>
  );

  // Flat list of all appointment IDs for keyboard navigation
  const allAptIds = useMemo(() => statusColumns.flatMap((s) => grouped[s]?.map((a) => a.id) || []), [grouped]);

  // Keyboard handler for arrow navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, allAptIds.length - 1));
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    }
  }, [allAptIds.length]);

  const handleDragStart = useCallback(
    (e: React.DragEvent, aptId: string) => {
      setDraggedId(aptId);
      e.dataTransfer.effectAllowed = 'move';
    },
    []
  );

  const handleDragOver = useCallback((e: React.DragEvent, colStatus: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCol(colStatus);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverCol(null);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent, targetStatus: StatusKey) => {
      e.preventDefault();
      setDragOverCol(null);

      if (!draggedId) return;

      const apt = appointments.find((a) => a.id === draggedId);
      if (!apt) return;

      const valid = validTransitions[apt.status] || [];
      if (!valid.includes(targetStatus as Appointment['status']) && targetStatus !== apt.status) {
        addToast({
          type: 'warning',
          title: 'Invalid transition',
          message: `Cannot move from "${statusLabels[apt.status]}" to "${statusLabels[targetStatus as StatusKey]}".`,
        });
        return;
      }

      await updateAppointment(draggedId, { status: targetStatus as Appointment['status'] });
      if (authUser) {
        audit.appointmentUpdated(authUser.uid, authUser.fullName, authUser.role, `${apt.patientName} moved to ${targetStatus}`);
      }
      addToast({
        type: 'success',
        title: 'Status updated',
        message: `${apt.patientName} moved to ${statusLabels[targetStatus]}.`,
      });
      setDraggedId(null);
    },
    [draggedId, appointments, updateAppointment, addToast, statusLabels]
  );

  const quickTransition = useCallback(
    async (apt: Appointment, toStatus: Appointment['status']) => {
      // Show confirmation for destructive actions
      if (toStatus === 'cancelled') {
        setCancelConfirm({ apt, toStatus });
        return;
      }
      await updateAppointment(apt.id, { status: toStatus });
      if (authUser) {
        audit.appointmentUpdated(authUser.uid, authUser.fullName, authUser.role, `${apt.patientName} → ${toStatus}`);
      }
      addToast({
        type: 'success',
        title: 'Status updated',
        message: `${apt.patientName} → ${statusLabels[toStatus]}`,
      });
    },
    [updateAppointment, addToast, statusLabels, authUser]
  );

  const confirmCancel = useCallback(async () => {
    if (!cancelConfirm) return;
    const { apt, toStatus } = cancelConfirm;
    await updateAppointment(apt.id, { status: toStatus });
    if (authUser) {
      audit.appointmentUpdated(authUser.uid, authUser.fullName, authUser.role, `${apt.patientName} → ${toStatus}`);
    }
    addToast({
      type: 'info',
      title: 'Appointment cancelled',
      message: `${apt.patientName}'s appointment has been cancelled.`,
    });
    setCancelConfirm(null);
  }, [cancelConfirm, updateAppointment, addToast, authUser]);

  return (
    <div className="space-y-6">
      {/* Cancel Confirmation Dialog */}
      <Dialog open={!!cancelConfirm} onOpenChange={(open) => !open && setCancelConfirm(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Cancel Appointment</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel {cancelConfirm?.apt.patientName}&apos;s appointment?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelConfirm(null)}>Keep Appointment</Button>
            <Button variant="destructive" onClick={confirmCancel}>Cancel Appointment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Weekly Calendar */}
      <Card className="p-5 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.weeklyCalendar}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t.dragHint}
            </p>
          </div>
          <Badge variant="outline" className="text-xs">
            {getWeekRange()}
          </Badge>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-7">
          {getWeekDates().map(({ day, date, sessions }) => {
            const isToday = date === new Date().getDate();
            return (
              <div
                key={`${day}-${date}`}
                className={`rounded-xl border px-3 py-4 transition-colors ${
                  isToday
                    ? 'border-blue-300 dark:border-blue-600 bg-blue-50/80 dark:bg-blue-900/30'
                    : 'border-slate-200/60 dark:border-slate-700/60 bg-slate-50/60 dark:bg-slate-900/40'
                }`}
              >
                <p className={`text-xs font-semibold ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-300'}`}>
                  {day}
                </p>
                <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  {date}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  {sessions} {t.sessions}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Status Columns — Draggable Board */}
      <div className="grid gap-4 lg:grid-cols-5" ref={boardRef} onKeyDown={handleKeyDown} role="grid" aria-label="Appointment board">
        {statusColumns.map((status) => {
          const items = grouped[status];
          const isDragOver = dragOverCol === status;

          return (
            <Card
              key={status}
              className={`p-4 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg transition-colors ${
                isDragOver ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-800' : ''
              }`}
              onDragOver={(e) => handleDragOver(e, status)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, status)}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {statusLabels[status]}
                </h4>
                <Badge className={statusColors[status]}>{items.length}</Badge>
              </div>
              <div className="space-y-3 min-h-[120px]">
                {items.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-6 italic">
                    {t.noItems}
                  </p>
                ) : (
                  items.map((apt) => (
                    <div
                      key={apt.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, apt.id)}
                      tabIndex={0}
                      role="button"
                      aria-label={`${apt.patientName} - ${statusLabels[status as StatusKey]} - ${apt.department}`}
                      className="cursor-grab active:cursor-grabbing rounded-lg border border-slate-200/70 dark:border-slate-700/70 bg-slate-50/80 dark:bg-slate-900/40 px-3 py-2.5 transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 group"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {apt.patientName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {apt.department}
                          </p>
                          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>{apt.time}</span>
                            <span className="truncate ml-2">{apt.doctorName}</span>
                          </div>
                        </div>
                        <GripVertical className="w-4 h-4 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" />
                      </div>
                      {/* Quick action buttons */}
                      {validTransitions[status].length > 0 && (
                        <div className="mt-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {validTransitions[status].map((nextStatus) => (
                            <Button
                              key={nextStatus}
                              size="sm"
                              variant={nextStatus === 'cancelled' ? 'destructive' : 'default'}
                              className="h-6 text-[10px] px-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                quickTransition(apt, nextStatus as Appointment['status']);
                              }}
                            >
                              {nextStatus === 'cancelled' ? (
                                <X className="w-3 h-3 mr-0.5" />
                              ) : (
                                <ArrowRight className="w-3 h-3 mr-0.5" />
                              )}
                              {statusLabels[nextStatus as StatusKey]}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
