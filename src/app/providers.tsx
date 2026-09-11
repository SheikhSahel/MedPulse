'use client';

import type { ReactNode } from 'react';
import { AuthProvider } from '@/providers/AuthProvider';
import { AppDataProvider } from '@/providers/AppDataProvider';
import { I18nProvider } from '@/lib/i18n';
import { TenantProvider } from '@/providers/TenantProvider';
import { ToastContainer } from '@/components/ui/toast';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { OfflineIndicator } from '@/components/ui/OfflineIndicator';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <TenantProvider>
        <AuthProvider>
          <AppDataProvider>
            {children}
            <ToastContainer />
            <ScrollToTop />
            <OfflineIndicator />
          </AppDataProvider>
        </AuthProvider>
      </TenantProvider>
    </I18nProvider>
  );
}
