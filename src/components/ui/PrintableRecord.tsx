'use client';

import type { Patient } from '@/types';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface PrintableRecordProps {
  patient: Patient;
  onClose?: () => void;
}

export function PrintableRecord({ patient, onClose }: PrintableRecordProps) {
  const [showPreview, setShowPreview] = useState(false);

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Patient Record - ${patient.name}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1e293b; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #3b82f6; padding-bottom: 16px; margin-bottom: 24px; }
          .hospital-name { font-size: 20px; font-weight: 700; color: #3b82f6; }
          .subtitle { font-size: 12px; color: #64748b; margin-top: 4px; }
          .patient-name { font-size: 24px; font-weight: 700; }
          .patient-id { font-size: 12px; color: #64748b; }
          .section { margin-bottom: 20px; }
          .section-title { font-size: 14px; font-weight: 600; color: #3b82f6; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; }
          .field { font-size: 13px; }
          .field-label { color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 0.3px; }
          .field-value { font-weight: 500; margin-top: 2px; }
          .list { font-size: 13px; }
          .list ul { list-style: disc; padding-left: 18px; }
          .list li { margin-bottom: 4px; }
          .footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 12px; font-size: 11px; color: #94a3b8; display: flex; justify-content: space-between; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="hospital-name">MedPulse Hospital</div>
            <div class="subtitle">Enterprise Hospital Operations Dashboard</div>
          </div>
          <div style="text-align: right;">
            <div class="patient-name">${patient.name}</div>
            <div class="patient-id">ID: ${patient.id} • Generated: ${new Date().toLocaleDateString()}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Personal Information</div>
          <div class="grid">
            <div class="field">
              <div class="field-label">Date of Birth</div>
              <div class="field-value">${patient.dateOfBirth}</div>
            </div>
            <div class="field">
              <div class="field-label">Gender</div>
              <div class="field-value">${patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)}</div>
            </div>
            <div class="field">
              <div class="field-label">Blood Type</div>
              <div class="field-value">${patient.bloodType}</div>
            </div>
            <div class="field">
              <div class="field-label">Status</div>
              <div class="field-value">${patient.status.charAt(0).toUpperCase() + patient.status.slice(1)}</div>
            </div>
            <div class="field">
              <div class="field-label">Email</div>
              <div class="field-value">${patient.email}</div>
            </div>
            <div class="field">
              <div class="field-label">Phone</div>
              <div class="field-value">${patient.phone}</div>
            </div>
          </div>
          <div class="field" style="margin-top: 8px;">
            <div class="field-label">Address</div>
            <div class="field-value">${patient.address}</div>
          </div>
          <div class="field" style="margin-top: 8px;">
            <div class="field-label">Emergency Contact</div>
            <div class="field-value">${patient.emergencyContact}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Medical Information</div>
          <div class="list">
            <div class="field-label">Medical History</div>
            <ul>${patient.medicalHistory.map((h) => `<li>${h}</li>`).join('') || '<li>None</li>'}</ul>
          </div>
          <div class="list" style="margin-top: 8px;">
            <div class="field-label">Allergies</div>
            <ul>${patient.allergies.map((a) => `<li>${a}</li>`).join('') || '<li>None</li>'}</ul>
          </div>
          <div class="list" style="margin-top: 8px;">
            <div class="field-label">Current Medications</div>
            <ul>${patient.currentMedications.map((m) => `<li>${m}</li>`).join('') || '<li>None</li>'}</ul>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Insurance</div>
          <div class="grid">
            <div class="field">
              <div class="field-label">Provider</div>
              <div class="field-value">${patient.insuranceProvider}</div>
            </div>
            <div class="field">
              <div class="field-label">Policy Number</div>
              <div class="field-value">${patient.insurancePolicyNumber}</div>
            </div>
          </div>
        </div>

        <div class="footer">
          <span>MedPulse Hospital — Confidential Medical Record</span>
          <span>Last Visit: ${patient.lastVisit}</span>
        </div>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5">
        <Printer className="w-3.5 h-3.5" />
        Print
      </Button>
    </>
  );
}
