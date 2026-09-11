'use client';

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { setTenantId } from '@/lib/firestore-hooks';

interface TenantConfig {
  id: string;
  name: string;
  tagline: string;
  primaryColor: string;
  logoUrl: string | null;
  locale: string;
  timezone: string;
}

const DEFAULT_TENANT: TenantConfig = {
  id: 'medpulse-default',
  name: 'MedPulse Hospital',
  tagline: 'Smart Hospital Operations Dashboard',
  primaryColor: '#3b82f6',
  logoUrl: null,
  locale: 'en',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
};

interface TenantContextValue {
  tenant: TenantConfig;
  updateTenant: (updates: Partial<TenantConfig>) => void;
  resetTenant: () => void;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const [tenant, setTenant] = useState<TenantConfig>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('medpulse-tenant');
      if (saved) {
        try {
          return { ...DEFAULT_TENANT, ...JSON.parse(saved) };
        } catch {
          return DEFAULT_TENANT;
        }
      }
    }
    return DEFAULT_TENANT;
  });

  const updateTenant = useCallback((updates: Partial<TenantConfig>) => {
    setTenant((prev) => {
      const next = { ...prev, ...updates };
      if (typeof window !== 'undefined') {
        localStorage.setItem('medpulse-tenant', JSON.stringify(next));
        // Apply primary color as CSS custom property
        document.documentElement.style.setProperty('--tenant-primary', next.primaryColor);
      }
      return next;
    });
  }, []);

  const resetTenant = useCallback(() => {
    setTenant(DEFAULT_TENANT);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('medpulse-tenant');
      document.documentElement.style.removeProperty('--tenant-primary');
    }
  }, []);

  // Apply primary color and tenant ID on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (tenant.primaryColor) {
        document.documentElement.style.setProperty('--tenant-primary', tenant.primaryColor);
      }
      // Set tenant ID for Firestore scoping
      setTenantId(tenant.id);
    }
  }, [tenant.primaryColor, tenant.id]);

  return (
    <TenantContext.Provider value={{ tenant, updateTenant, resetTenant }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within TenantProvider');
  }
  return context;
}
