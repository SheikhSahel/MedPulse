import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AnalyticsOverview } from '@/components/sections/AnalyticsOverview';

export default function DoctorAnalyticsPage() {
  return (
    <DashboardLayout>
      <AnalyticsOverview />
    </DashboardLayout>
  );
}
