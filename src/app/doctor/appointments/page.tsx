import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AppointmentsOverview } from '@/components/sections/AppointmentsOverview';

export default function DoctorAppointmentsPage() {
  return (
    <DashboardLayout>
      <AppointmentsOverview />
    </DashboardLayout>
  );
}
