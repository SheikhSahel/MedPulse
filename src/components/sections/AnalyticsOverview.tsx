'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { ChartSkeleton } from '@/components/charts/ChartSkeleton';
import { AlertBanner } from '@/components/cards/AlertBanner';
import { useAppData } from '@/providers/AppDataProvider';
import { useI18n } from '@/lib/i18n';
import { DateRangePicker, type DateRange } from '@/components/ui/DateRangePicker';
import { DepartmentDrilldown } from '@/components/charts/DepartmentDrilldown';
import { ChartDetailModal } from '@/components/charts/ChartDetailModal';
import { Button } from '@/components/ui/button';
import { ArrowLeftRight } from 'lucide-react';
import type { DepartmentAnalytics, AnalyticsData, BedOccupancyData } from '@/types';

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

function generateComparisonData(
  current: { date: string; appointments: number; patients: number; revenue: number }[],
  previous: { date: string; appointments: number; patients: number; revenue: number }[]
) {
  const currentTotal = current.reduce((s, d) => s + d.appointments, 0);
  const previousTotal = previous.reduce((s, d) => s + d.appointments, 0);
  const currentRevenue = current.reduce((s, d) => s + d.revenue, 0);
  const previousRevenue = previous.reduce((s, d) => s + d.revenue, 0);
  const currentPatients = current.reduce((s, d) => s + d.patients, 0);
  const previousPatients = previous.reduce((s, d) => s + d.patients, 0);

  return {
    appointments: { current: currentTotal, previous: previousTotal, change: previousTotal > 0 ? Math.round(((currentTotal - previousTotal) / previousTotal) * 100) : 0 },
    revenue: { current: currentRevenue, previous: previousRevenue, change: previousRevenue > 0 ? Math.round(((currentRevenue - previousRevenue) / previousRevenue) * 100) : 0 },
    patients: { current: currentPatients, previous: previousPatients, change: previousPatients > 0 ? Math.round(((currentPatients - previousPatients) / previousPatients) * 100) : 0 },
  };
}

function splitDataByDateRange(
  data: { date: string; appointments: number; patients: number; revenue: number }[],
  start: string,
  end: string
) {
  return data.filter((d) => {
    // Parse the display date (e.g., "Jan 1") to a comparable date
    const dDate = new Date(d.date + ' ' + new Date().getFullYear());
    const startDate = new Date(start + 'T00:00:00');
    const endDate = new Date(end + 'T23:59:59');
    return dDate >= startDate && dDate <= endDate;
  });
}

export function AnalyticsOverview() {
  const { t } = useI18n();
  const {
    analyticsData,
    departmentAnalytics,
    departments,
    loading,
    error,
  } = useAppData();

  const [dateRange, setDateRange] = useState<DateRange>({
    preset: 'thisMonth',
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  const [comparisonMode, setComparisonMode] = useState(false);
  const [drilldownDept, setDrilldownDept] = useState<DepartmentAnalytics | null>(null);
  const [drilldownPoint, setDrilldownPoint] = useState<AnalyticsData | null>(null);
  const [drilldownPieSlice, setDrilldownPieSlice] = useState<BedOccupancyData | null>(null);

  // Filter data by date range
  const filteredAnalyticsData = useMemo(() => {
    return splitDataByDateRange(analyticsData, dateRange.start, dateRange.end);
  }, [analyticsData, dateRange.start, dateRange.end]);

  // Previous period data for comparison
  const previousAnalyticsData = useMemo(() => {
    const startD = new Date(dateRange.start + 'T00:00:00');
    const endD = new Date(dateRange.end + 'T23:59:59');
    const diff = endD.getTime() - startD.getTime();
    const prevStart = new Date(startD.getTime() - diff).toISOString().split('T')[0];
    const prevEnd = new Date(startD.getTime() - 86400000).toISOString().split('T')[0];
    return splitDataByDateRange(analyticsData, prevStart, prevEnd);
  }, [analyticsData, dateRange.start, dateRange.end]);

  const comparison = useMemo(
    () => generateComparisonData(filteredAnalyticsData, previousAnalyticsData),
    [filteredAnalyticsData, previousAnalyticsData]
  );

  const occupiedBeds = departments.reduce(
    (total, department) => total + department.beds_occupied,
    0
  );
  const totalBeds = departments.reduce(
    (total, department) => total + department.beds_total,
    0
  );

  const bedData = totalBeds
    ? [
        { name: 'Occupied', value: Math.round((occupiedBeds / totalBeds) * 100) },
        { name: 'Available', value: Math.round(((totalBeds - occupiedBeds) / totalBeds) * 100) },
      ]
    : [
        { name: 'Occupied', value: 0 },
        { name: 'Available', value: 0 },
      ];

  if (error) {
    return (
      <AlertBanner
        variant="warning"
        title="Analytics unavailable"
        message="Live analytics could not be loaded."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            {t.analyticsCenter}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t.trackFlow}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <Button
            variant={comparisonMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => setComparisonMode(!comparisonMode)}
            className="gap-1.5"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span className="hidden sm:inline">{t.comparisonMode}</span>
          </Button>
        </div>
      </div>

      {/* Comparison Summary Cards */}
      {comparisonMode && (
        <div className="grid gap-4 md:grid-cols-3">
          <ComparisonCard
            label={t.appointments}
            current={comparison.appointments.current}
            previous={comparison.appointments.previous}
            change={comparison.appointments.change}
          />
          <ComparisonCard
            label={t.revenue}
            current={comparison.revenue.current}
            previous={comparison.revenue.previous}
            change={comparison.revenue.change}
            format="currency"
          />
          <ComparisonCard
            label="Patients Seen"
            current={comparison.patients.current}
            previous={comparison.patients.previous}
            change={comparison.patients.change}
          />
        </div>
      )}

      <div className="space-y-6">
        {loading ? (
          <ChartSkeleton title={t.appointmentsOverTime} />
        ) : (
          <AppointmentLineChart
            data={filteredAnalyticsData.length > 0 ? filteredAnalyticsData : analyticsData}
            onPointClick={(point) => setDrilldownPoint(point)}
          />
        )}
        <div className="grid gap-6 lg:grid-cols-2">
          {loading ? (
            <ChartSkeleton title={t.departmentDistribution} />
          ) : (
            <DepartmentBarChart
              data={departmentAnalytics}
              onBarClick={(dept) => setDrilldownDept(dept)}
            />
          )}
          {loading ? (
            <ChartSkeleton title={t.bedOccupancyRate} />
          ) : (
            <BedOccupancyPieChart
              data={bedData}
              onSliceClick={(slice) => setDrilldownPieSlice(slice)}
            />
          )}
        </div>
        {loading ? (
          <ChartSkeleton title={t.revenueTrends} />
        ) : (
          <RevenueChart
            data={filteredAnalyticsData.length > 0 ? filteredAnalyticsData : analyticsData}
            onPointClick={(point) => setDrilldownPoint(point)}
          />
        )}
      </div>

      {/* Department Drill-down Modal */}
      <DepartmentDrilldown
        department={drilldownDept}
        onClose={() => setDrilldownDept(null)}
      />

      {/* Line/Revenue Chart Drill-down Modal */}
      <ChartDetailModal
        open={!!drilldownPoint}
        onClose={() => setDrilldownPoint(null)}
        title={drilldownPoint ? `Details for ${drilldownPoint.date}` : ''}
        data={drilldownPoint ? [
          { name: 'Appointments', count: drilldownPoint.appointments, date: drilldownPoint.date },
          { name: 'Patients Seen', count: drilldownPoint.patients, date: drilldownPoint.date },
          { name: 'Revenue', revenue: drilldownPoint.revenue, date: drilldownPoint.date },
        ] : []}
        columns={[
          { key: 'name', label: 'Metric' },
          { key: 'count', label: 'Value', format: 'number' },
          { key: 'revenue', label: 'Revenue', format: 'currency' },
        ]}
      />

      {/* Pie Chart Drill-down Modal */}
      <ChartDetailModal
        open={!!drilldownPieSlice}
        onClose={() => setDrilldownPieSlice(null)}
        title={drilldownPieSlice ? `${drilldownPieSlice.name} Details` : ''}
        data={drilldownPieSlice ? [
          { name: drilldownPieSlice.name, value: drilldownPieSlice.value, total: totalBeds },
        ] : []}
        columns={[
          { key: 'name', label: 'Category' },
          { key: 'value', label: 'Percentage', format: 'percent' },
          { key: 'total', label: 'Total Beds', format: 'number' },
        ]}
      />
    </div>
  );
}

function ComparisonCard({
  label,
  current,
  previous,
  change,
  format,
}: {
  label: string;
  current: number;
  previous: number;
  change: number;
  format?: 'currency';
}) {
  const isPositive = change > 0;
  return (
    <div className="p-4 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {format === 'currency' ? `$${current.toLocaleString()}` : current.toLocaleString()}
        </span>
        <span
          className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
            isPositive
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
              : change < 0
              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
          }`}
        >
          {isPositive ? '+' : ''}{change}%
        </span>
      </div>
      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
        vs {format === 'currency' ? `$${previous.toLocaleString()}` : previous.toLocaleString()} previous period
      </p>
    </div>
  );
}
