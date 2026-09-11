'use client';

export default function AnalyticsError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
        <span className="text-2xl">⚠️</span>
      </div>
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Analytics Error</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 text-center max-w-md">
        {error.message || 'Something went wrong loading the analytics page.'}
      </p>
      <button
        onClick={reset}
        className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}
