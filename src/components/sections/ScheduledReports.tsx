'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useI18n } from '@/lib/i18n';
import { useToastStore } from '@/components/ui/toast';
import { useAuth } from '@/providers/AuthProvider';
import { audit } from '@/lib/audit-log';
import { Mail, Calendar, Clock, CheckCircle, Plus, Trash2, FileText, BarChart3 } from 'lucide-react';

interface ScheduledReport {
  id: string;
  name: string;
  type: 'daily' | 'weekly' | 'monthly';
  recipients: string;
  lastSent: string;
  enabled: boolean;
}

const REPORT_TYPES = {
  daily: { icon: Clock, label: 'Daily Summary', description: 'Key metrics and alerts every morning' },
  weekly: { icon: Calendar, label: 'Weekly Report', description: 'Comprehensive weekly analytics' },
  monthly: { icon: BarChart3, label: 'Monthly Report', description: 'Full monthly performance review' },
};

export function ScheduledReports() {
  const { t } = useI18n();
  const addToast = useToastStore((s) => s.addToast);
  const { user } = useAuth();
  const [reports, setReports] = useState<ScheduledReport[]>([
    { id: '1', name: 'Daily Operations Summary', type: 'daily', recipients: 'admin@hospital.com', lastSent: '2026-09-04', enabled: true },
    { id: '2', name: 'Weekly Analytics Report', type: 'weekly', recipients: 'admin@hospital.com, director@hospital.com', lastSent: '2026-09-01', enabled: true },
    { id: '3', name: 'Monthly Performance Review', type: 'monthly', recipients: 'board@hospital.com', lastSent: '2026-08-01', enabled: false },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<ScheduledReport['type']>('weekly');
  const [newRecipients, setNewRecipients] = useState('');

  const addReport = () => {
    if (!newName.trim() || !newRecipients.trim()) {
      addToast({ type: 'warning', title: 'Missing fields', message: 'Please fill in all fields.' });
      return;
    }
    const report: ScheduledReport = {
      id: Date.now().toString(),
      name: newName,
      type: newType,
      recipients: newRecipients,
      lastSent: 'Never',
      enabled: true,
    };
    setReports((prev) => [...prev, report]);
    setNewName('');
    setNewRecipients('');
    setShowAdd(false);
    addToast({ type: 'success', title: 'Report scheduled', message: `${report.name} has been created.` });
    if (user) {
      audit.settingsSaved(user.uid, user.fullName, user.role);
    }
  };

  const toggleReport = (id: string) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const deleteReport = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    addToast({ type: 'info', title: 'Report deleted', message: 'Scheduled report has been removed.' });
  };

  const sendTest = (report: ScheduledReport) => {
    addToast({ type: 'success', title: 'Test email sent', message: `A test report was sent to ${report.recipients}.` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Scheduled Reports</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Automate email summaries for your team</p>
        </div>
        <Button size="sm" onClick={() => setShowAdd(!showAdd)} className="gap-1.5">
          <Plus className="w-4 h-4" />
          New Report
        </Button>
      </div>

      {showAdd && (
        <Card className="p-4 bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 space-y-3">
          <Input placeholder="Report name" value={newName} onChange={(e) => setNewName(e.target.value)} aria-label="Report name" />
          <div className="flex gap-2">
            {(Object.entries(REPORT_TYPES) as [string, typeof REPORT_TYPES.daily][]).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <button
                  key={key}
                  onClick={() => setNewType(key as ScheduledReport['type'])}
                  className={`flex-1 p-3 rounded-lg border text-left transition-colors ${
                    newType === key ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Icon className={`w-4 h-4 mb-1 ${newType === key ? 'text-blue-600' : 'text-slate-400'}`} />
                  <p className="text-xs font-medium text-slate-900 dark:text-slate-100">{config.label}</p>
                </button>
              );
            })}
          </div>
          <Input placeholder="Recipients (comma-separated emails)" value={newRecipients} onChange={(e) => setNewRecipients(e.target.value)} aria-label="Recipients" />
          <div className="flex gap-2">
            <Button size="sm" onClick={addReport}>Create Report</Button>
            <Button size="sm" variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {reports.map((report) => {
          const typeConfig = REPORT_TYPES[report.type];
          const Icon = typeConfig.icon;
          return (
            <Card key={report.id} className="p-4 bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 shrink-0">
                    <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{report.name}</h4>
                      <Badge className={report.enabled ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-slate-100 text-slate-500'}>
                        {report.enabled ? 'Active' : 'Paused'}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{typeConfig.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 dark:text-slate-500">
                      <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {report.recipients}</span>
                      <span>Last sent: {report.lastSent}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon-xs" onClick={() => sendTest(report)} title="Send test" aria-label="Send test email">
                    <FileText className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon-xs" onClick={() => toggleReport(report.id)} title={report.enabled ? 'Pause' : 'Enable'} aria-label={report.enabled ? 'Pause report' : 'Enable report'}>
                    <CheckCircle className={`w-3.5 h-3.5 ${report.enabled ? 'text-green-500' : 'text-slate-400'}`} />
                  </Button>
                  <Button variant="ghost" size="icon-xs" onClick={() => deleteReport(report.id)} title="Delete" aria-label="Delete report" className="text-red-500 hover:text-red-700">
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}

        {reports.length === 0 && (
          <div className="text-center py-12">
            <Mail className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500">No scheduled reports yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
