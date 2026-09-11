'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Users, Stethoscope, BedDouble, DollarSign } from 'lucide-react';
import { StatsCard } from '@/components/cards/StatsCard';
import { AlertBanner } from '@/components/cards/AlertBanner';
import { ActivityTimeline } from '@/components/cards/ActivityTimeline';
import { NotificationPanel } from '@/components/cards/NotificationPanel';
import { AssistantPanel } from '@/components/cards/AssistantPanel';
import { QueueIndicator } from '@/components/cards/QueueIndicator';
import { WelcomeHeader } from '@/components/cards/WelcomeHeader';
import { SectionSkeleton } from '@/components/ui/section-skeleton';
import { ChartSkeleton } from '@/components/charts/ChartSkeleton';
import { useAppData } from '@/providers/AppDataProvider';
import { useI18n } from '@/lib/i18n';

const AppointmentLineChart = dynamic(
  () => import('@/components/charts/Charts').then((mod) => mod.AppointmentLineChart),
  { ssr: false, loading: () => <ChartSkeleton title="Appointments Over Time" /> }
);
const DepartmentBarChart = dynamic(
  () => import('@/components/charts/Charts').then((mod) => mod.DepartmentBarChart),
  { ssr: false, loading: () => <ChartSkeleton title="Department Distribution" /> }
);
const BedOccupancyPieChart = dynamic(
  () => import('@/components/charts/Charts').then((mod) => mod.BedOccupancyPieChart),
  { ssr: false, loading: () => <ChartSkeleton title="Bed Occupancy Rate" /> }
);
const RevenueChart = dynamic(
  () => import('@/components/charts/Charts').then((mod) => mod.RevenueChart),
  { ssr: false, loading: () => <ChartSkeleton title="Revenue Trends" /> }
);

export function AdminDashboard() {
  const {
    patients, doctors, appointments, departments, analyticsData,
    departmentAnalytics, notifications, activityLog, loading, error,
  } = useAppData();
  const { t } = useI18n();

  const occupiedBeds = departments.reduce((total, d) => total + d.beds_occupied, 0);
  const totalBeds = departments.reduce((total, d) => total + d.beds_total, 0);

  const bedData = useMemo(() => {
    if (!totalBeds) return [{ name: t.occupied, value: 0 }, { name: t.available, value: 0 }];
    return [
      { name: t.occupied, value: Math.round((occupiedBeds / totalBeds) * 100) },
      { name: t.available, value: Math.round(((totalBeds - occupiedBeds) / totalBeds) * 100) },
    ];
  }, [occupiedBeds, totalBeds, t.occupied, t.available]);

  const { patientSparkline, revenueSparkline, patientChange, revenueChange } = useMemo(() => {
    const sparkline = (data: number[]) => data.slice(-7);
    const computeChange = (arr: number[]) => {
      if (arr.length < 2) return 0;
      const recent = arr.slice(-2).reduce((s, v) => s + v, 0) / 2;
      const older = arr.slice(-4, -2).reduce((s, v) => s + v, 0) / 2 || 1;
      return Math.round(((recent - older) / older) * 100);
    };
    return {
      patientSparkline: sparkline(analyticsData.map((d) => d.patients)),
      appointmentSparkline: sparkline(analyticsData.map((d) => d.appointments)),
      revenueSparkline: sparkline(analyticsData.map((d) => d.revenue)),
      patientChange: computeChange(analyticsData.map((d) => d.patients)),
      appointmentChange: computeChange(analyticsData.map((d) => d.appointments)),
      revenueChange: computeChange(analyticsData.map((d) => d.revenue)),
    };
  }, [analyticsData]);

  const bedChange = totalBeds > 0 ? Math.round(((occupiedBeds / totalBeds) * 100) - 70) : 0;

  const queue = appointments.slice(0, 4).map((apt, i) => ({
    id: apt.id, name: apt.patientName, waitMinutes: 8 + i * 5,
    priority: (i === 0 ? 'critical' : i === 1 ? 'urgent' : 'standard') as 'critical' | 'urgent' | 'standard',
  }));

  if (loading) return <SectionSkeleton title="Admin Overview" cards={4} rows={3} />;
  if (error) return <AlertBanner variant="warning" title={t.dataUnavailable} message={t.dataUnavailableMsg} />;

  return (
    <div className="space-y-8">
      <AlertBanner variant="warning" title={t.highOccupancy} message={t.highOccupancyMsg} />
      <WelcomeHeader />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label={t.totalPatients} value={patients.length} change={Math.abs(patientChange)} trend={patientChange > 0 ? 'up' : patientChange < 0 ? 'down' : 'neutral'} icon={<Users className="h-5 w-5" />} delay={0.1} sparklineData={patientSparkline} />
        <StatsCard label={t.doctorsOnDuty} value={doctors.length} change={2} trend="up" icon={<Stethoscope className="h-5 w-5" />} delay={0.2} />
        <StatsCard label={t.occupiedBeds} value={`${occupiedBeds}/${totalBeds}`} change={Math.abs(bedChange)} trend={bedChange > 0 ? 'up' : bedChange < 0 ? 'down' : 'neutral'} icon={<BedDouble className="h-5 w-5" />} delay={0.3} />
        <StatsCard label={t.revenue} value={analyticsData.length ? `$${analyticsData[analyticsData.length - 1].revenue.toLocaleString()}` : '$0'} change={Math.abs(revenueChange)} trend={revenueChange > 0 ? 'up' : revenueChange < 0 ? 'down' : 'neutral'} icon={<DollarSign className="h-5 w-5" />} delay={0.4} sparklineData={revenueSparkline} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <AppointmentLineChart data={analyticsData} />
          <div className="grid gap-6 md:grid-cols-2">
            <DepartmentBarChart data={departmentAnalytics} />
            <BedOccupancyPieChart data={bedData} />
          </div>
          <RevenueChart data={analyticsData} />
        </div>
        <div className="lg:col-span-4 space-y-6">
          <QueueIndicator queue={queue} />
          <NotificationPanel notifications={notifications} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ActivityTimeline activities={activityLog} />
        </div>
        <div className="lg:col-span-5">
          <AssistantPanel insights={[
            t.askAboutOps,
            t.clickToSeeDetails,
            t.departmentDetails,
          ]} />
        </div>
      </div>
    </div>
  );
}
