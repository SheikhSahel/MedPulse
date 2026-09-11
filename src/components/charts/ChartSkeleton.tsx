'use client';

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface ChartSkeletonProps {
  title: string;
}

export function ChartSkeleton({ title }: ChartSkeletonProps) {
  return (
    <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 shadow-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </h3>
        <Skeleton className="h-6 w-24" />
      </div>
      <Skeleton className="mt-6 h-64 w-full" />
    </Card>
  );
}
