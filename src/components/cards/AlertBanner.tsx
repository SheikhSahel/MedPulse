'use client';

import { useState, memo } from 'react';
import { AlertTriangle, Info, CheckCircle2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertBannerProps {
  title: string;
  message: string;
  variant?: 'info' | 'warning' | 'success';
  dismissible?: boolean;
}

const variants = {
  info: {
    icon: Info,
    className:
      'border-outline/60 bg-info/10 text-info dark:border-outline/40 dark:bg-info/20 dark:text-info',
  },
  warning: {
    icon: AlertTriangle,
    className:
      'border-outline/60 bg-warning/10 text-warning dark:border-outline/40 dark:bg-warning/20 dark:text-warning',
  },
  success: {
    icon: CheckCircle2,
    className:
      'border-outline/60 bg-success/10 text-success dark:border-outline/40 dark:bg-success/20 dark:text-success',
  },
};

export const AlertBanner = memo(function AlertBanner({
  title,
  message,
  variant = 'info',
  dismissible = true,
}: AlertBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const Icon = variants[variant].icon;

  if (dismissed) return null;

  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-sm transition-all',
        variants[variant].className
      )}
      role="status"
      aria-live="polite"
    >
      <div className="mt-0.5">
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-sm opacity-80">{message}</p>
      </div>
      {dismissible && (
        <button
          onClick={() => setDismissed(true)}
          className="shrink-0 mt-0.5 p-0.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
})
