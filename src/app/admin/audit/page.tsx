'use client';

import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AuditLogViewer } from '@/components/sections/AuditLogViewer';

export default function AuditLogPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <AuditLogViewer />
      </DashboardLayout>
    </ProtectedRoute>
  );
}
