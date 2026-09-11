'use client';

import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Microscope, Scan, Download, Eye } from 'lucide-react';
import { ReportSummary } from '@/types';
import { useToastStore } from '@/components/ui/toast';

interface ReportsPanelProps {
  reports: ReportSummary[];
}

const reportIcons: Record<ReportSummary['type'], ReactNode> = {
  lab: <Microscope className="h-4 w-4" />,
  imaging: <Scan className="h-4 w-4" />,
  general: <FileText className="h-4 w-4" />,
};

export function ReportsPanel({ reports }: ReportsPanelProps) {
  const addToast = useToastStore((s) => s.addToast);

  const handleView = (report: ReportSummary) => {
    addToast({
      type: 'info',
      title: 'Opening report',
      message: `Loading ${report.title}...`,
    });
  };

  const handleDownload = (report: ReportSummary) => {
    if (report.status === 'pending') {
      addToast({
        type: 'warning',
        title: 'Report pending',
        message: `${report.title} is still being processed.`,
      });
      return;
    }
    addToast({
      type: 'success',
      title: 'Download started',
      message: `Downloading ${report.title}...`,
    });
  };

  return (
    <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        Reports & Results
      </h3>
      <div className="mt-4 space-y-3">
        {reports.map((report) => (
          <div
            key={report.id}
            className="flex items-center justify-between rounded-lg border border-slate-200/60 dark:border-slate-700/60 px-3 py-2.5 group hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-200">
                {reportIcons[report.type]}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {report.title}
                </p>
                <p className="text-xs text-slate-500">{report.doctor}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <Badge
                  className={
                    report.status === 'ready'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'
                  }
                >
                  {report.status}
                </Badge>
                <p className="text-xs text-slate-500 mt-1">
                  {new Date(report.date).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleView(report)}
                  title="View report"
                >
                  <Eye className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleDownload(report)}
                  title="Download report"
                >
                  <Download className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
