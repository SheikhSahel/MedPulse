'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Calendar,
  Users,
  BarChart3,
  Settings,
  LogOut,
  PanelLeftClose,
  Shield,
  Globe,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { useAuth } from '@/providers/AuthProvider';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToastStore } from '@/components/ui/toast';
import { audit } from '@/lib/audit-log';
import { useI18n, type Locale } from '@/lib/i18n';

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, userRole } = useAppStore();
  const pathname = usePathname();
  const router = useRouter();
  const { signOut, user: authUser } = useAuth();
  const { locale, setLocale, t } = useI18n();
  const addToast = useToastStore((s) => s.addToast);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const shouldAutoClose = () =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

  const navigationItems = [
    { label: t.dashboard, href: `/${userRole}`, icon: LayoutDashboard },
    { label: t.appointments, href: `/${userRole}/appointments`, icon: Calendar },
    ...(userRole !== 'patient'
      ? [{ label: t.patients, href: `/${userRole}/patients`, icon: Users }]
      : []),
    ...(userRole === 'admin'
      ? [
          { label: t.analytics, href: `/${userRole}/analytics`, icon: BarChart3 },
          { label: t.auditLog, href: `/${userRole}/audit`, icon: Shield },
        ]
      : []),
    { label: t.settings, href: `/${userRole}/settings`, icon: Settings },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <>
      <motion.aside
        animate={{ x: sidebarOpen ? 0 : -280, opacity: sidebarOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className={cn(
          'fixed left-0 top-0 h-screen w-64 bg-linear-to-b from-slate-900 via-slate-800 to-slate-900 text-white shadow-xl z-40',
          'flex flex-col'
        )}
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-sm font-bold">MP</span>
            </div>
            MedPulse
          </h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="hidden md:flex h-8 w-8 items-center justify-center rounded-md bg-white/10 hover:bg-white/20 transition"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>
        <p className="px-6 text-xs text-slate-400 mt-1">{t.hospitalOperations}</p>

        <div className="px-6 py-3 border-b border-white/10">
          <p className="text-xs text-slate-400 uppercase tracking-wider">{t.role}</p>
          <p className="text-sm font-semibold capitalize mt-1">{userRole} {t.roleDashboard}</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto" aria-label="Primary">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => { if (shouldAutoClose()) setSidebarOpen(false); }}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm">{t.language}</span>
              <span className="ml-auto text-xs text-slate-500 uppercase">{locale}</span>
            </button>
            {showLangMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowLangMenu(false)} />
                <div className="absolute bottom-full left-0 mb-1 w-full bg-slate-800 border border-white/10 rounded-lg shadow-xl z-50 overflow-hidden">
                  {(['en', 'es', 'fr'] as Locale[]).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => { setLocale(lang); setShowLangMenu(false); }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        locale === lang
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {lang === 'en' ? '🇺🇸 English' : lang === 'es' ? '🇪🇸 Español' : '🇫🇷 Français'}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            onClick={() => setLogoutOpen(true)}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">{t.logout}</span>
          </button>
        </div>
      </motion.aside>

      <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t.logoutConfirm}</DialogTitle>
            <DialogDescription>{t.logoutDesc}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLogoutOpen(false)}>
              {t.cancel}
            </Button>
            <Button
              variant="destructive"
              disabled={loggingOut}
              onClick={async () => {
                setLoggingOut(true);
                try {
                  if (authUser) audit.signOut(authUser.uid, authUser.fullName, authUser.role);
                  await signOut();
                  addToast({ type: 'success', title: t.loggedOut, message: t.loggedOutMsg });
                  router.replace('/login');
                } catch {
                  addToast({ type: 'error', title: t.logoutFailed, message: t.logoutFailedMsg });
                } finally {
                  setLoggingOut(false);
                  setLogoutOpen(false);
                }
              }}
            >
              {loggingOut ? t.signingOut : t.confirmLogout}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 md:hidden z-30" onClick={() => setSidebarOpen(false)} />
      )}
    </>
  );
}
