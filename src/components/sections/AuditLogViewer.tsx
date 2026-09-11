'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/providers/AuthProvider';
import { FIRESTORE_ENABLED, getDb } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import {
  Shield,
  User,
  Calendar,
  Clock,
  FileText,
  Trash2,
  Settings,
  LogIn,
  LogOut,
  Filter,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuditEntry {
  id: string;
  action: string;
  user: string;
  userId: string;
  timestamp: number;
  details: string;
  collection?: string;
  documentId?: string;
}

const ACTION_CONFIG: Record<string, { icon: React.ReactNode; color: string }> = {
  'patient.updated': { icon: <FileText className="w-4 h-4" />, color: 'text-blue-500' },
  'patient.deleted': { icon: <Trash2 className="w-4 h-4" />, color: 'text-red-500' },
  'appointment.created': { icon: <Calendar className="w-4 h-4" />, color: 'text-green-500' },
  'appointment.updated': { icon: <FileText className="w-4 h-4" />, color: 'text-yellow-500' },
  'settings.saved': { icon: <Settings className="w-4 h-4" />, color: 'text-purple-500' },
  'auth.signed_in': { icon: <LogIn className="w-4 h-4" />, color: 'text-emerald-500' },
  'auth.signed_out': { icon: <LogOut className="w-4 h-4" />, color: 'text-slate-500' },
};

function getActionConfig(action: string) {
  return ACTION_CONFIG[action] || { icon: <Shield className="w-4 h-4" />, color: 'text-slate-400' };
}

export function AuditLogViewer() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  useEffect(() => {
    loadAuditLog();
  }, []);

  const loadAuditLog = async () => {
    if (!FIRESTORE_ENABLED) {
      setLoading(false);
      return;
    }

    const db = getDb();
    if (!db) {
      setLoading(false);
      return;
    }

    try {
      const q = query(
        collection(db, 'audit_logs'),
        orderBy('timestamp', 'desc'),
        limit(100)
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as AuditEntry[];
      setEntries(data);
    } catch {
      // Firestore may not be configured
    } finally {
      setLoading(false);
    }
  };

  const filteredEntries = entries.filter((e) => {
    const matchesAction = filterAction === 'all' || e.action.startsWith(filterAction);
    const entryDate = new Date(e.timestamp);
    const matchesFrom = !dateFrom || entryDate >= new Date(dateFrom + 'T00:00:00');
    const matchesTo = !dateTo || entryDate <= new Date(dateTo + 'T23:59:59');
    return matchesAction && matchesFrom && matchesTo;
  });

  const exportAuditLog = () => {
    const csvData = filteredEntries.map((e) => ({
      action: e.action,
      user: e.user,
      details: e.details,
      timestamp: new Date(e.timestamp).toLocaleString(),
    }));
    const headers = ['Action', 'User', 'Details', 'Timestamp'];
    const csv = [
      headers.join(','),
      ...csvData.map((row) =>
        [row.action, row.user, row.details, row.timestamp]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit-log-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const uniqueActions = [...new Set(entries.map((e) => e.action.split('.')[0]))];

  const formatTimestamp = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            {t.auditLog}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track all system actions and user activity
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadAuditLog}>
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-wrap flex-1">
          <Filter className="w-4 h-4 text-slate-400" />
          <button
            onClick={() => setFilterAction('all')}
            className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
              filterAction === 'all'
                ? 'bg-primary text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All
          </button>
          {uniqueActions.map((action) => (
            <button
              key={action}
              onClick={() => setFilterAction(action)}
              className={`text-xs px-3 py-1.5 rounded-full transition-colors capitalize ${
                filterAction === action
                  ? 'bg-primary text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {action}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            aria-label="From date"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            aria-label="To date"
          />
          <Button variant="outline" size="sm" onClick={exportAuditLog}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Log entries */}
      <Card className="divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        {loading && (
          <div className="p-8 text-center text-sm text-slate-500">{t.loading}</div>
        )}

        {!loading && filteredEntries.length === 0 && (
          <div className="p-8 text-center">
            <Shield className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-500">{t.noAuditEntries}</p>
            <p className="text-xs text-slate-400 mt-1">
              Actions will appear here as you use the system.
            </p>
          </div>
        )}

        <AnimatePresence>
          {filteredEntries.map((entry, i) => {
            const config = getActionConfig(entry.action);
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className="flex items-start gap-4 p-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className={`p-2 rounded-lg bg-slate-50 dark:bg-slate-800 shrink-0 ${config.color}`}>
                  {config.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {entry.action}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {entry.user}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                    {entry.details}
                  </p>
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 shrink-0 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatTimestamp(entry.timestamp)}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </Card>
    </div>
  );
}
