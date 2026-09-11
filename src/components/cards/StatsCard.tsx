'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Sparkline } from '@/components/ui/Sparkline';

interface StatsCardProps {
  label: string;
  value: string | number;
  change: number;
  icon: ReactNode;
  trend: 'up' | 'down' | 'neutral';
  delay?: number;
  onClick?: () => void;
  sparklineData?: number[];
}

export function StatsCard({
  label,
  value,
  change,
  icon,
  trend,
  delay = 0,
  onClick,
  sparklineData,
}: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
    >
      <Card
        className={`p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg hover:shadow-xl transition-all ${
          onClick ? 'cursor-pointer' : ''
        }`}
        onClick={onClick}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {label}
            </p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mt-2">
              {value}
            </h3>
            <div className="flex items-center gap-1 mt-2">
              {trend === 'up' && (
                <>
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                    +{change}% from last week
                  </span>
                </>
              )}
              {trend === 'down' && (
                <>
                  <TrendingDown className="w-4 h-4 text-red-500" />
                  <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                    {change}% from last week
                  </span>
                </>
              )}
              {trend === 'neutral' && (
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  No change
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="p-3 bg-linear-to-br from-blue-100 to-blue-50 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg">
              <div className="text-blue-600 dark:text-blue-400">{icon}</div>
            </div>
            {sparklineData && sparklineData.length > 1 && (
              <Sparkline
                data={sparklineData}
                color={trend === 'up' ? '#10b981' : trend === 'down' ? '#ef4444' : '#3b82f6'}
                height={28}
              />
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
