'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Info, CheckCircle, AlertTriangle, CheckCheck, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { NotificationAlert } from '@/types';
import { useToastStore } from '@/components/ui/toast';
import { useI18n } from '@/lib/i18n';

interface NotificationPanelProps {
  notifications: NotificationAlert[];
}

export function NotificationPanel({ notifications: initialNotifications }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const addToast = useToastStore((s) => s.addToast);
  const { t } = useI18n();

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'info':
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast({
      type: 'success',
      title: t.allCaughtUp || 'All caught up!',
      message: t.allNotificationsRead || 'All notifications marked as read.',
    });
  };

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    addToast({
      type: 'info',
      title: t.notificationDismissed || 'Notification dismissed',
    });
  };

  return (
    <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t.notificationsTitle}
          </h3>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <span className="px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-semibold rounded-full">
                {unreadCount} unread
              </span>
            )}
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllRead}
                className="text-xs gap-1"
                aria-label="Mark all notifications as read"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                {t.markAllRead || 'Mark all read'}
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto" role="list" aria-live="polite">
          {notifications.slice(0, 8).map((notification, index) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              exit={{ opacity: 0, x: 20 }}
              role="listitem"
              className={`p-3 rounded-lg border group ${
                notification.read
                  ? 'bg-slate-50 dark:bg-slate-700/30 border-slate-200 dark:border-slate-600'
                  : 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-700/30'
              }`}
            >
              <div className="flex gap-3">
                <div className="shrink-0 mt-0.5">{getIcon(notification.type)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {notification.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {notification.message}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                    {new Date(notification.timestamp).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <div className="flex flex-col items-center gap-1 shrink-0">
                  {!notification.read && (
                    <button
                      onClick={() => markRead(notification.id)}
                      className="p-1 rounded hover:bg-blue-100 dark:hover:bg-blue-800/40 transition-colors"
                      aria-label={`Mark ${notification.title} as read`}
                    >
                      <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                    </button>
                  )}
                  <button
                    onClick={() => dismissNotification(notification.id)}
                    className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-800/40 transition-colors opacity-0 group-hover:opacity-100"
                    aria-label={`Dismiss ${notification.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {notifications.length === 0 && (
          <div className="text-center py-8">
            <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-2" />
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.allCaughtUp || 'All caught up!'}</p>
            <p className="text-xs text-slate-400">{t.noNewNotifications || 'No new notifications'}</p>
          </div>
        )}

        <Button variant="outline" className="w-full mt-4" aria-label="View all notifications">
          {t.viewAllNotifications || 'View All Notifications'}
        </Button>
      </div>
    </Card>
  );
}
