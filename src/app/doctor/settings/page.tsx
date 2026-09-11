import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SettingsOverview } from '@/components/sections/SettingsOverview';

export default function DoctorSettingsPage() {
  return (
    <DashboardLayout>
      <SettingsOverview />
    </DashboardLayout>
  );
}
