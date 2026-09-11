'use client';

import type { ReactNode } from 'react';
import { memo, useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { AnalyticsData, DepartmentAnalytics } from '@/types';
import { useI18n } from '@/lib/i18n';

// Theme-aware colors for charts
const CHART_COLORS = {
  light: {
    grid: '#e2e8f0',
    axis: '#64748b',
    tick: '#64748b',
    tooltipBg: '#1e293b',
    tooltipBorder: '#475569',
    tooltipText: '#f1f5f9',
    labelText: '#94a3b8',
    lineBlue: '#3b82f6',
    lineGreen: '#10b981',
    barBlue: '#3b82f6',
    barGreen: '#10b981',
    pieOccupied: '#3b82f6',
    pieAvailable: '#94a3b8',
    legendText: '#374151',
  },
  dark: {
    grid: 'rgba(255, 255, 255, 0.06)',
    axis: '#94a3b8',
    tick: '#94a3b8',
    tooltipBg: '#0f172a',
    tooltipBorder: '#334155',
    tooltipText: '#f1f5f9',
    labelText: '#cbd5e1',
    lineBlue: '#60a5fa',
    lineGreen: '#34d399',
    barBlue: '#60a5fa',
    barGreen: '#34d399',
    pieOccupied: '#60a5fa',
    pieAvailable: '#475569',
    legendText: '#94a3b8',
  },
};

function useChartColors() {
  if (typeof window !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return CHART_COLORS.dark;
  }
  return CHART_COLORS.light;
}

/** Hook that detects if viewport is mobile-sized */
function useIsMobile(breakpoint = 640) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [breakpoint]);
  return isMobile;
}

/** Mobile-optimized chart card */
function ChartCard({ title, children }: ChartCardProps) {
  return (
    <Card className="p-4 sm:p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3 sm:mb-4">
        {title}
      </h3>
      {children}
    </Card>
  );
}

interface ChartCardProps {
  title: string;
  children: ReactNode;
}

function ChartTooltipContent({
  active,
  payload,
  label,
  formatter,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  formatter?: (value: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        backgroundColor: '#1e293b',
        border: '1px solid #475569',
        borderRadius: '8px',
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        maxWidth: 200,
      }}
    >
      {label && (
        <p style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 600, marginBottom: 2 }}>
          {label}
        </p>
      )}
      {payload.map((item, i) => (
        <p
          key={i}
          style={{
            color: '#f1f5f9',
            fontSize: '12px',
            fontWeight: 500,
            marginTop: i === 0 ? 0 : 1,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: item.color,
              flexShrink: 0,
            }}
          />
          {item.name}: <strong>{formatter ? formatter(item.value) : item.value}</strong>
        </p>
      ))}
    </div>
  );
}

interface AppointmentChartProps {
  data: AnalyticsData[];
  onPointClick?: (data: AnalyticsData) => void;
}

export const AppointmentLineChart = memo(function AppointmentLineChart({
  data,
  onPointClick,
}: AppointmentChartProps) {
  const c = useChartColors();
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const fontSize = isMobile ? 10 : 12;
  return (
    <ChartCard title={t.appointmentsOverTime}>
      <ResponsiveContainer width="100%" height={isMobile ? 220 : 300}>
        <LineChart
          data={data}
          margin={isMobile ? { top: 5, right: 10, left: -10, bottom: 5 } : undefined}
          onClick={(e: any) => {
            if (e?.activePayload?.[0]?.payload && onPointClick) {
              onPointClick(e.activePayload[0].payload as AnalyticsData);
            }
          }}
          style={{ cursor: onPointClick ? 'pointer' : 'default' }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={c.grid} />
          <XAxis dataKey="date" stroke={c.axis} tick={{ fill: c.tick, fontSize }} interval={isMobile ? 1 : 0} />
          <YAxis stroke={c.axis} tick={{ fill: c.tick, fontSize }} width={isMobile ? 30 : 40} />
          <Tooltip content={<ChartTooltipContent />} />
          <Legend wrapperStyle={{ color: c.legendText, fontSize: isMobile ? 10 : 12 }} />
          <Line
            type="monotone"
            dataKey="appointments"
            stroke={c.lineBlue}
            strokeWidth={isMobile ? 1.5 : 2}
            dot={{ fill: c.lineBlue, r: isMobile ? 2 : 4, cursor: onPointClick ? 'pointer' : 'default' }}
            activeDot={{ r: isMobile ? 4 : 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});

interface DepartmentBarChartProps {
  data: DepartmentAnalytics[];
  onBarClick?: (dept: DepartmentAnalytics) => void;
}

export const DepartmentBarChart = memo(function DepartmentBarChart({
  data,
  onBarClick,
}: DepartmentBarChartProps) {
  const c = useChartColors();
  const { t } = useI18n();
  return (
    <ChartCard title={t.departmentDistribution}>
      <div className="mb-2 text-xs text-slate-400 dark:text-slate-500">
        {t.clickToSeeDetails}
      </div>
      <ResponsiveContainer width="100%" height={300}><BarChart
            data={data}
            onClick={(e: any) => {
              if (e?.activePayload?.[0]?.payload && onBarClick) {
                onBarClick(e.activePayload[0].payload as DepartmentAnalytics);
              }
            }}
            style={{ cursor: onBarClick ? 'pointer' : 'default' }}
          >
          <CartesianGrid strokeDasharray="3 3" stroke={c.grid} />
          <XAxis dataKey="name" stroke={c.axis} tick={{ fill: c.tick, fontSize: 12 }} />
          <YAxis stroke={c.axis} tick={{ fill: c.tick, fontSize: 12 }} />
          <Tooltip content={<ChartTooltipContent />} />
          <Legend wrapperStyle={{ color: c.legendText }} />
          <Bar dataKey="patients" fill={c.barBlue} radius={[8, 8, 0, 0]} />
          <Bar dataKey="doctors" fill={c.barGreen} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});

interface BedOccupancyData {
  name: string;
  value: number;
}

function PieTooltipContent({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: BedOccupancyData }>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const COLORS = ['#3b82f6', '#94a3b8'];
  const dataIndex = item.name === 'Occupied' ? 0 : 1;
  return (
    <div
      style={{
        backgroundColor: '#1e293b',
        border: '1px solid #475569',
        borderRadius: '8px',
        padding: '10px 14px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      <p
        style={{
          color: '#f1f5f9',
          fontSize: '13px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: 2,
        }}
      >
        <span
          style={{
            display: 'inline-block',
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: COLORS[dataIndex],
          }}
        />
        {item.name}
      </p>
      <p style={{ color: '#f1f5f9', fontSize: '15px', fontWeight: 700 }}>
        {item.value}%
      </p>
    </div>
  );
}

export const BedOccupancyPieChart = memo(function BedOccupancyPieChart({
  data,
  onSliceClick,
}: {
  data: BedOccupancyData[];
  onSliceClick?: (data: BedOccupancyData) => void;
}) {
  const c = useChartColors();
  const { t } = useI18n();
  const COLORS = [c.pieOccupied, c.pieAvailable];

  const renderOuterLabel = (props: any) => {
    const {
      cx = 0,
      cy = 0,
      midAngle = 0,
      innerRadius = 0,
      outerRadius = 0,
      name = '',
      value = 0,
    } = props;
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 30;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const textAnchor = x > cx ? 'start' : 'end';

    return (
      <text
        x={x}
        y={y}
        fill="#475569"
        textAnchor={textAnchor}
        dominantBaseline="central"
        fontSize={13}
        fontWeight={600}
        className="dark:fill-slate-300"
      >
        {name}: {value}%
      </text>
    );
  };

  return (
    <ChartCard title={t.bedOccupancyRate}>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart
          onClick={(e: any) => {
            if (e?.activePayload?.[0]?.payload && onSliceClick) {
              onSliceClick(e.activePayload[0].payload as BedOccupancyData);
            }
          }}
          style={{ cursor: onSliceClick ? 'pointer' : 'default' }}
        >
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={true}
            label={renderOuterLabel}
            stroke="none"
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index]} cursor={onSliceClick ? 'pointer' : 'default'} />
            ))}
          </Pie>
          <Tooltip content={<PieTooltipContent />} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});

export const RevenueChart = memo(function RevenueChart({
  data,
  onPointClick,
}: AppointmentChartProps & { onPointClick?: (data: AnalyticsData) => void }) {
  const c = useChartColors();
  const { t } = useI18n();
  return (
    <ChartCard title={t.revenueTrends}>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={data}
          onClick={(e: any) => {
            if (e?.activePayload?.[0]?.payload && onPointClick) {
              onPointClick(e.activePayload[0].payload as AnalyticsData);
            }
          }}
          style={{ cursor: onPointClick ? 'pointer' : 'default' }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={c.grid} />
          <XAxis dataKey="date" stroke={c.axis} tick={{ fill: c.tick, fontSize: 12 }} />
          <YAxis stroke={c.axis} tick={{ fill: c.tick, fontSize: 12 }} />
          <Tooltip
            content={<ChartTooltipContent formatter={(v) => `$${Number(v).toLocaleString()}`} />}
          />
          <Legend wrapperStyle={{ color: c.legendText }} />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke={c.lineGreen}
            strokeWidth={2}
            dot={{ fill: c.lineGreen, r: 4, cursor: onPointClick ? 'pointer' : 'default' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});
