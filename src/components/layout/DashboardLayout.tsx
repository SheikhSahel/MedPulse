'use client';

import type { ReactNode } from 'react';
import { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import { BottomNav } from './BottomNav';
import { useAppStore } from '@/store/appStore';
import { cn } from '@/lib/utils';
import { AppDataProvider } from '@/providers/AppDataProvider';
import { ProtectedRoute } from './ProtectedRoute';
import { useAuth } from '@/providers/AuthProvider';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { isDarkMode, sidebarOpen, setSidebarOpen, setUserRole } = useAppStore();
  const { user, signOut } = useAuth();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setSidebarOpen(true);
    }
  }, [setSidebarOpen]);

  // Sync auth user role to app store
  useEffect(() => {
    if (user?.role) {
      setUserRole(user.role);
    }
  }, [user, setUserRole]);

  // Apply dark class to <html> for CSS variables and global styles
  useEffect(() => {
    const html = document.documentElement;
    if (isDarkMode) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Session timeout — auto-logout after 30 minutes of inactivity
  const resetTimer = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(async () => {
      try {
        await signOut();
        window.location.href = '/login';
      } catch {
        // ignore
      }
    }, 30 * 60 * 1000); // 30 minutes
  }, [signOut]);

  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, resetTimer));
    resetTimer();
    return () => {
      events.forEach((e) => window.removeEventListener(e, resetTimer));
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [resetTimer]);

  return (
    <ProtectedRoute>
      <div
        className={cn(
          'min-h-screen w-full transition-colors duration-200 medpulse-bg',
          isDarkMode ? 'bg-slate-950' : 'bg-slate-50'
        )}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-white dark:focus:bg-slate-800 focus:px-3 focus:py-2 focus:text-sm focus:text-slate-900 dark:focus:text-slate-100 focus:shadow-lg"
        >
          Skip to content
        </a>
        <Sidebar />
        <div
          className={cn(
            'flex min-h-screen flex-col transition-all duration-300',
            sidebarOpen ? 'md:pl-64' : 'md:pl-0',
            'pb-16 md:pb-0' // bottom padding for mobile bottom nav
          )}
        >
          <TopNavbar />
          <AppDataProvider>
            <main id="main-content" className="flex-1" role="main">
              <div className="p-4 md:p-8 lg:p-10">
                <Breadcrumbs />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={pathname}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                  >
                    {children}
                  </motion.div>
                </AnimatePresence>
              </div>
            </main>
          </AppDataProvider>
        </div>
        <BottomNav />
      </div>
    </ProtectedRoute>
  );
}
