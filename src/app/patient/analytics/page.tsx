import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AnalyticsOverview } from '@/components/sections/AnalyticsOverview';

export default function PatientAnalyticsPage() {
  return (
    <DashboardLayout>
      <AnalyticsOverview />
    </DashboardLayout>
  );
}
