'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  Calendar,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ArrowRight,
  X,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { useAuth } from '@/providers/AuthProvider';
import { cn } from '@/lib/utils';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: typeof LayoutDashboard;
  action: () => void;
  category: string;
}

export function CommandPalette() {
  const router = useRouter();
  const { userRole } = useAppStore();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const items: CommandItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      description: 'Go to dashboard overview',
      icon: LayoutDashboard,
      action: () => router.push(`/${userRole}`),
      category: 'Navigation',
    },
    {
      id: 'appointments',
      label: 'Appointments',
      description: 'Manage appointments',
      icon: Calendar,
      action: () => router.push(`/${userRole}/appointments`),
      category: 'Navigation',
    },
    {
      id: 'patients',
      label: 'Patients',
      description: 'View patient records',
      icon: Users,
      action: () => router.push(`/${userRole}/patients`),
      category: 'Navigation',
    },
    {
      id: 'analytics',
      label: 'Analytics',
      description: 'View charts and reports',
      icon: BarChart3,
      action: () => router.push(`/${userRole}/analytics`),
      category: 'Navigation',
    },
    {
      id: 'settings',
      label: 'Settings',
      description: 'Manage your preferences',
      icon: Settings,
      action: () => router.push(`/${userRole}/settings`),
      category: 'Navigation',
    },
    ...(['admin', 'doctor', 'patient'] as const)
      .filter((r) => r !== userRole)
      .map((role) => ({
        id: `switch-${role}`,
        label: `Switch to ${role.charAt(0).toUpperCase() + role.slice(1)} Dashboard`,
        description: `View the ${role} role dashboard`,
        icon: ArrowRight,
        action: () => {
          router.push(`/${role}`);
        },
        category: 'Switch Role',
      })),
    {
      id: 'logout',
      label: 'Sign Out',
      description: 'Log out of MedPulse',
      icon: LogOut,
      action: async () => {
        await signOut();
        router.replace('/login');
      },
      category: 'Account',
    },
  ];

  const filtered = query
    ? items.filter(
        (item) =>
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          item.description?.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase())
      )
    : items;

  // Group by category
  const grouped = filtered.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<string, CommandItem[]>
  );

  const flatList = Object.values(grouped).flat();

  // Keyboard shortcut to open
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Focus input when open
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, flatList.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && flatList[selectedIndex]) {
        flatList[selectedIndex].action();
        setOpen(false);
      }
    },
    [flatList, selectedIndex]
  );

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.children[selectedIndex] as HTMLElement;
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  return (
    <>
      {/* Trigger button in navbar */}
      <button
        onClick={() => setOpen(true)}
        className="hidden sm:flex items-center gap-2 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        aria-label="Open command palette"
      >
        <Search className="w-4 h-4" />
        <span className="hidden lg:inline">Search...</span>
        <kbd className="hidden lg:inline text-[10px] font-mono bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">
          ⌘K
        </kbd>
      </button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.15 }}
              className="fixed top-[15%] left-1/2 -translate-x-1/2 w-full max-w-lg z-50"
            >
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                {/* Search Input */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                  <Search className="w-5 h-5 text-slate-400" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a command or search..."
                    className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    onClick={() => setOpen(false)}
                    className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    aria-label="Close command palette"
                  >
                    <X className="w-4 h-4 text-slate-400" />
                  </button>
                </div>

                {/* Results */}
                <div ref={listRef} className="max-h-[320px] overflow-y-auto py-2">
                  {Object.entries(grouped).map(([category, catItems]) => (
                    <div key={category}>
                      <p className="px-4 py-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        {category}
                      </p>
                      {catItems.map((item) => {
                        const globalIndex = flatList.indexOf(item);
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            onClick={() => { item.action(); setOpen(false); }}
                            onMouseEnter={() => setSelectedIndex(globalIndex)}
                            className={cn(
                              'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                              globalIndex === selectedIndex
                                ? 'bg-blue-50 dark:bg-blue-900/30'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                            )}
                          >
                            <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {item.label}
                              </p>
                              {item.description && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                  {flatList.length === 0 && (
                    <p className="text-center py-8 text-sm text-slate-400 dark:text-slate-500">
                      No results for &quot;{query}&quot;
                    </p>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-4 py-2 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <kbd className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono">↑↓</kbd>
                      Navigate
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono">↵</kbd>
                      Select
                    </span>
                  </div>
                  <span className="flex items-center gap-1">
                    <kbd className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono">Esc</kbd>
                    Close
                  </span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
