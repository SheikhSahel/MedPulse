import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AdminDashboard } from '@/components/sections/AdminDashboard';

export default function AdminPage() {
  return (
    <DashboardLayout>
      <AdminDashboard />
    </DashboardLayout>
  );
}
