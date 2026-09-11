'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToastStore } from '@/components/ui/toast';
import { useAppData } from '@/providers/AppDataProvider';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/lib/i18n';
import { audit } from '@/lib/audit-log';
import { Calendar, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

const appointmentSchema = z.object({
  department: z.string().min(1, 'Department is required'),
  doctor: z.string().optional(),
  date: z.string().min(1, 'Date is required').refine((d) => {
    const date = new Date(d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  }, 'Date must be today or later'),
  time: z.string().min(1, 'Time is required'),
  videoLink: z.string().optional(),
  notes: z.string().max(500, 'Notes must be under 500 characters').optional(),
});

type AppointmentFormData = z.infer<typeof appointmentSchema>;

interface AppointmentBookingProps {
  departments: string[];
  doctors: string[];
}

export function AppointmentBooking({ departments, doctors }: AppointmentBookingProps) {
  const addToast = useToastStore((s) => s.addToast);
  const { addAppointment } = useAppData();
  const { user } = useAuth();
  const { t } = useI18n();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      department: '',
      doctor: '',
      date: '',
      time: '',
      videoLink: '',
      notes: '',
    },
  });

  const formData = watch();

  const onSubmit = async (type: 'in-person' | 'video') => {
    if (type === 'video') {
      if (!formData.date || !formData.time) {
        addToast({
          type: 'warning',
          title: t.missingFields,
          message: t.missingFieldsMsg,
        });
        return;
      }
    }

    setIsSubmitting(true);

    try {
      await addAppointment({
        patientId: user?.uid || 'P001',
        doctorId: 'D001',
        patientName: user?.fullName || 'John Smith',
        doctorName: formData.doctor || 'Dr. Sheikh Sahel',
        department: formData.department || 'General Medicine',
        date: formData.date,
        time: formData.time,
        duration: 30,
        type: 'consultation',
        status: 'scheduled',
        notes: formData.notes || undefined,
      });

      // Audit log
      if (user) {
        audit.appointmentCreated(
          user.uid, user.fullName, user.role,
          `Appointment booked: ${formData.department} on ${formData.date} at ${formData.time}`
        );
      }

      addToast({
        type: 'success',
        title: type === 'in-person' ? t.scheduledMsg : t.videoScheduledMsg,
        message:
          type === 'in-person'
            ? `Your ${formData.department} appointment is confirmed for ${formData.date} at ${formData.time}.`
            : `Video consultation scheduled for ${formData.date} at ${formData.time}.`,
      });

      reset();
    } catch {
      addToast({
        type: 'error',
        title: t.bookingFailed,
        message: t.bookingFailedMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldError = (field: keyof AppointmentFormData) => {
    if (errors[field]) {
      return (
        <p className="flex items-center gap-1 text-xs text-red-500 dark:text-red-400 mt-1">
          <AlertCircle className="w-3 h-3" />
          {errors[field]?.message}
        </p>
      );
    }
    return null;
  };

  return (
    <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <div className="flex items-center gap-2 mb-1">
        <Calendar className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {t.bookAppointment}
        </h3>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        {t.bookDesc}
      </p>

      <Tabs defaultValue="in-person" className="mt-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="in-person">{t.inPerson}</TabsTrigger>
          <TabsTrigger value="video">{t.videoConsultation}</TabsTrigger>
        </TabsList>
        <TabsContent value="in-person" className="mt-4 space-y-3">
          <div>
            <Select
              value={formData.department}
              onValueChange={(v) => setValue('department', v, { shouldValidate: true })}
            >
              <SelectTrigger className="w-full" aria-label="Select department">
                <SelectValue placeholder={t.selectDepartment} />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldError('department')}
          </div>
          <div>
            <Select
              value={formData.doctor}
              onValueChange={(v) => setValue('doctor', v)}
            >
              <SelectTrigger className="w-full" aria-label="Select doctor">
                <SelectValue placeholder={t.selectDoctor} />
              </SelectTrigger>
              <SelectContent>
                {doctors.map((doctor) => (
                  <SelectItem key={doctor} value={doctor}>
                    {doctor}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setValue('date', e.target.value, { shouldValidate: true })}
                aria-label="Appointment date"
              />
              {fieldError('date')}
            </div>
            <div>
              <Input
                type="time"
                value={formData.time}
                onChange={(e) => setValue('time', e.target.value, { shouldValidate: true })}
                aria-label="Appointment time"
              />
              {fieldError('time')}
            </div>
          </div>
          <div>
            <Input
              placeholder={t.additionalNotes}
              value={formData.notes || ''}
              onChange={(e) => setValue('notes', e.target.value)}
            />
            {fieldError('notes')}
          </div>
          <Button
            className="w-full"
            onClick={() => onSubmit('in-person')}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t.booking}
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                {t.requestAppointment}
              </>
            )}
          </Button>
        </TabsContent>
        <TabsContent value="video" className="mt-4 space-y-3">
          <Select
            value={formData.department}
            onValueChange={(v) => setValue('department', v)}
          >
            <SelectTrigger className="w-full" aria-label="Select department for video">
              <SelectValue placeholder={t.selectDepartment} />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setValue('date', e.target.value, { shouldValidate: true })}
                aria-label="Video appointment date"
              />
              {fieldError('date')}
            </div>
            <div>
              <Input
                type="time"
                value={formData.time}
                onChange={(e) => setValue('time', e.target.value, { shouldValidate: true })}
                aria-label="Video appointment time"
              />
              {fieldError('time')}
            </div>
          </div>
          <Button
            className="w-full"
            variant="outline"
            onClick={() => onSubmit('video')}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t.scheduling}
              </>
            ) : (
              t.scheduleVideoCall
            )}
          </Button>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
