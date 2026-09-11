import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PatientsOverview } from '@/components/sections/PatientsOverview';

export default function DoctorPatientsPage() {
  return (
    <DashboardLayout>
      <PatientsOverview />
    </DashboardLayout>
  );
}
