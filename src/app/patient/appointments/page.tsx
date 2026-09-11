import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AppointmentsOverview } from '@/components/sections/AppointmentsOverview';

export default function PatientAppointmentsPage() {
  return (
    <DashboardLayout>
      <AppointmentsOverview />
    </DashboardLayout>
  );
}
