import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SettingsOverview } from '@/components/sections/SettingsOverview';

export default function PatientSettingsPage() {
  return (
    <DashboardLayout>
      <SettingsOverview />
    </DashboardLayout>
  );
}
