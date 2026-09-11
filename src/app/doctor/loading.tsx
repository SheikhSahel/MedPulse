export default function AdminLoading() {
  return (
    <div className="space-y-8 p-4 md:p-8 lg:p-10">
      {/* Stats skeleton */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50 animate-pulse" />
        ))}
      </div>
      {/* Chart skeletons */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="h-80 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50 animate-pulse" />
          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-72 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50 animate-pulse" />
            <div className="h-72 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50 animate-pulse" />
          </div>
        </div>
        <div className="lg:col-span-4 space-y-6">
          <div className="h-48 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50 animate-pulse" />
          <div className="h-64 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
