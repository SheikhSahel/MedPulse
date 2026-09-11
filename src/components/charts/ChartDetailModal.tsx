'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ChartDetailModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  data: Record<string, any>[];
  columns: { key: string; label: string; format?: 'currency' | 'number' | 'percent' }[];
}

export function ChartDetailModal({ open, onClose, title, data, columns }: ChartDetailModalProps) {
  const formatValue = (value: any, format?: string) => {
    if (format === 'currency') return `$${Number(value).toLocaleString()}`;
    if (format === 'percent') return `${value}%`;
    if (format === 'number') return Number(value).toLocaleString();
    return value;
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
            <Button variant="ghost" size="icon-sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="mt-4">
          {data.length === 0 ? (
            <p className="text-center py-8 text-slate-500 dark:text-slate-400">
              No data available for this selection.
            </p>
          ) : (
            <div className="space-y-3">
              {data.map((item, index) => (
                <Card
                  key={index}
                  className="p-4 bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.name || item.date || `Item ${index + 1}`}
                        </h4>
                        {item.status && (
                          <Badge className={
                            item.status === 'active' || item.status === 'available'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                              : item.status === 'busy'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                              : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                          }>
                            {item.status}
                          </Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {columns.map((col) => (
                          <div key={col.key}>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{col.label}</p>
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {formatValue(item[col.key], col.format)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
