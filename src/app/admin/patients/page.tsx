import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PatientsOverview } from '@/components/sections/PatientsOverview';

export default function AdminPatientsPage() {
  return (
    <DashboardLayout>
      <PatientsOverview />
    </DashboardLayout>
  );
}
