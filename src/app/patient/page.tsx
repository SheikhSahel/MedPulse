import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PatientDashboard } from '@/components/sections/PatientDashboard';

export default function PatientPage() {
  return (
    <DashboardLayout>
      <PatientDashboard />
    </DashboardLayout>
  );
}
