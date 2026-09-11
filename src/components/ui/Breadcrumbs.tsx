'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

const pathNames: Record<string, string> = {
  admin: 'Admin Dashboard',
  doctor: 'Doctor Dashboard',
  patient: 'Patient Dashboard',
  appointments: 'Appointments',
  patients: 'Patients',
  analytics: 'Analytics',
  settings: 'Settings',
  login: 'Sign In',
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length <= 1 && segments[0] !== 'login') return null;

  return (
    <nav className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 mb-4" aria-label="Breadcrumb">
      <Link
        href={`/${segments[0]}`}
        className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
      >
        <Home className="w-3.5 h-3.5" />
        <span>{pathNames[segments[0]] || segments[0]}</span>
      </Link>
      {segments.slice(1).map((segment) => (
        <span key={segment} className="flex items-center gap-1">
          <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />
          <span className="text-slate-700 dark:text-slate-200 font-medium">
            {pathNames[segment] || segment.charAt(0).toUpperCase() + segment.slice(1)}
          </span>
        </span>
      ))}
    </nav>
  );
}
