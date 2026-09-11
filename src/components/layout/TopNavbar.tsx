'use client';

import { useState } from 'react';
import { Search, User, ChevronDown, Settings, Menu, Sun, Moon, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/appStore';
import { useAuth } from '@/providers/AuthProvider';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getInitials } from '@/lib/utils';
import { NotificationDropdown } from '@/components/cards/NotificationDropdown';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { useToastStore } from '@/components/ui/toast';
import { audit } from '@/lib/audit-log';
import { useI18n } from '@/lib/i18n';

export function TopNavbar() {
  const {
    searchQuery, setSearchQuery, unreadNotifications, setUserRole, userRole, isDarkMode, toggleDarkMode, toggleSidebar,
  } = useAppStore();
  const { user: authUser, signOut } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const addToast = useToastStore((s) => s.addToast);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const userNames: Record<string, string> = {
    admin: authUser?.fullName || 'Dr. Sheikh Sahel',
    doctor: authUser?.fullName || 'Dr. Sheikh Sahel',
    patient: authUser?.fullName || 'John Smith',
  };

  const handleRoleChange = (newRole: 'admin' | 'doctor' | 'patient') => {
    setUserRole(newRole);
    router.push(`/${newRole}`);
  };

  return (
    <>
    <header className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 z-30">
      <div className="px-4 md:px-8 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
          <CommandPalette />
        </div>

        <div className="flex items-center gap-4">
          <NotificationDropdown />

          <button
            onClick={toggleDarkMode}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Toggle theme"
          >
            {isDarkMode ? (
              <Moon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            ) : (
              <Sun className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            )}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-2 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                aria-label="Open user menu"
              >
                <div className="medpulse-avatar-sm">
                  {getInitials(userNames[userRole])}
                </div>
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {userNames[userRole]}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                    {userRole}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48">
              <div className="px-4 py-2 border-b">
                <p className="text-sm font-semibold">{userNames[userRole]}</p>
                <p className="text-xs text-slate-500 capitalize">{userRole} {t.roleAccount}</p>
              </div>

              <DropdownMenuItem className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>{t.profile}</span>
              </DropdownMenuItem>

              <DropdownMenuItem className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                <span>{t.settings}</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <div className="px-2 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t.switchRole}
              </div>

              {(['admin', 'doctor', 'patient'] as const).map((role) => (
                <DropdownMenuItem
                  key={role}
                  onClick={() => handleRoleChange(role)}
                  className={userRole === role ? 'bg-blue-50 dark:bg-blue-900/30' : ''}
                >
                  <span className="capitalize">{role} {t.roleDashboard}</span>
                  {userRole === role && <span className="ml-auto text-blue-600">✓</span>}
                </DropdownMenuItem>
              ))}

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="text-red-600 dark:text-red-400"
                onClick={() => setLogoutOpen(true)}
              >
                <LogOut className="w-4 h-4" />
                <span>{t.logout}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>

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
    </>
  );
}
