'use client';

import { Skeleton } from '@/components/ui/skeleton';

interface SectionSkeletonProps {
  title?: string;
  rows?: number;
  cards?: number;
}

export function SectionSkeleton({ title, rows = 3, cards = 4 }: SectionSkeletonProps) {
  return (
    <div className="space-y-6">
      <div>
        {title ? (
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h1>
        ) : (
          <Skeleton className="h-8 w-64" />
        )}
        <Skeleton className="mt-2 h-4 w-72" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: cards }).map((_, index) => (
          <Skeleton key={index} className="h-32 w-full" />
        ))}
      </div>

      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} className="h-16 w-full" />
        ))}
      </div>
    </div>
  );
}
