import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DoctorDashboard } from '@/components/sections/DoctorDashboard';

export default function DoctorPage() {
  return (
    <DashboardLayout>
      <DoctorDashboard />
    </DashboardLayout>
  );
}
