import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SettingsOverview } from '@/components/sections/SettingsOverview';

export default function AdminSettingsPage() {
  return (
    <DashboardLayout>
      <SettingsOverview />
    </DashboardLayout>
  );
}
