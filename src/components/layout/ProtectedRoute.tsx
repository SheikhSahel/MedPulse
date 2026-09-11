'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  // Role-based access control
  useEffect(() => {
    if (!loading && user && pathname) {
      const segments = pathname.split('/').filter(Boolean);
      const routeRole = segments[0]; // 'admin', 'doctor', 'patient'

      // If the route role doesn't match the user's role, redirect to their dashboard
      if (routeRole && ['admin', 'doctor', 'patient'].includes(routeRole) && routeRole !== user.role) {
        router.replace(`/${user.role}`);
      }
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 medpulse-bg gap-4">
        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
          <span className="text-lg font-bold text-white">MP</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading MedPulse...
        </div>
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}
