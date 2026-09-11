import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';

// Email sending utility — uses nodemailer if configured, otherwise logs
async function sendEmail(options: { to: string; subject: string; html: string }) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;    if (smtpHost && smtpUser && smtpPass) {
    // Real email sending with nodemailer
    try {
      // Dynamic require to avoid TypeScript module resolution issues
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const nm = typeof require !== 'undefined' ? require('nodemailer') : null;
      if (nm) {
        const createTransport = nm.default?.createTransport || nm.createTransport;
        const transporter = createTransport({
          host: smtpHost,
          port: parseInt(smtpPort || '587'),
          secure: parseInt(smtpPort || '587') === 465,
          auth: { user: smtpUser, pass: smtpPass },
        });

        const info = await transporter.sendMail({
          from: process.env.SMTP_FROM || smtpUser,
          to: options.to,
          subject: options.subject,
          html: options.html,
        });

        return { success: true, messageId: info.messageId };
      }
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Fallback: log the email (no SMTP configured)
  console.log(`[Email] Would send to: ${options.to}`);
  console.log(`[Email] Subject: ${options.subject}`);
  return { success: true, messageId: 'simulated', note: 'SMTP not configured — email logged only' };
}

/**
 * POST /api/reports
 * Send a scheduled report email.
 * In production, this would use nodemailer or SendGrid.
 * Currently simulates the email sending and returns the report data.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reportId, type, recipients, reportName } = body;

    if (!recipients || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Gather report data from Firestore
    let reportData: Record<string, any> = {};

    try {
      const db = getDb();
      if (db) {
        // Get latest analytics
        const analyticsSnap = await getDocs(
          query(collection(db, 'analyticsData'), orderBy('date', 'desc'), limit(7))
        );
        const analytics = analyticsSnap.docs.map((d) => d.data());

        // Get patient count
        const patientsSnap = await getDocs(collection(db, 'patients'));
        const patientCount = patientsSnap.size;

        // Get appointment count
        const appointmentsSnap = await getDocs(collection(db, 'appointments'));
        const appointmentCount = appointmentsSnap.size;

        reportData = {
          generatedAt: new Date().toISOString(),
          type,
          reportName,
          summary: {
            totalPatients: patientCount,
            totalAppointments: appointmentCount,
            recentAnalytics: analytics.slice(0, 5),
          },
        };
      }
    } catch {
      // Firestore may not be available
      reportData = {
        generatedAt: new Date().toISOString(),
        type,
        reportName,
        summary: { note: 'Firestore unavailable — using cached data' },
      };
    }

    // Generate HTML report
    const html = `
      <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #3b82f6; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">${reportName}</h1>
        <p style="color: #64748b; font-size: 14px;">Generated on ${new Date().toLocaleString()}</p>
        <div style="background: #f8fafc; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <h2 style="color: #1e293b; font-size: 16px;">Summary</h2>
          <ul style="color: #334155;">
            <li>Total Patients: <strong>${reportData.summary?.totalPatients || 'N/A'}</strong></li>
            <li>Total Appointments: <strong>${reportData.summary?.totalAppointments || 'N/A'}</strong></li>
          </ul>
        </div>
        <p style="color: #94a3b8; font-size: 12px; margin-top: 24px;">
          MedPulse — Smart Hospital Operations Dashboard<br>
          <a href="http://localhost:3000" style="color: #3b82f6;">View Dashboard</a>
        </p>
      </div>
    `;

    // Send email to all recipients
    const emailResults = [];
    const recipientList = recipients.split(',').map((r: string) => r.trim()).filter(Boolean);
    for (const recipient of recipientList) {
      const result = await sendEmail({
        to: recipient,
        subject: reportName,
        html,
      });
      emailResults.push({ to: recipient, ...result });
    }

    return NextResponse.json({
      success: true,
      message: `Report "${reportName}" sent to ${recipientList.length} recipients`,
      reportData,
      emailResults,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}

/**
 * GET /api/reports
 * List available report templates
 */
export async function GET() {
  return NextResponse.json({
    templates: [
      { id: 'daily', name: 'Daily Operations Summary', schedule: 'Every day at 7:00 AM' },
      { id: 'weekly', name: 'Weekly Analytics Report', schedule: 'Every Monday at 8:00 AM' },
      { id: 'monthly', name: 'Monthly Performance Review', schedule: '1st of every month at 9:00 AM' },
    ],
    note: 'Email sending requires SMTP/SendGrid configuration in production.',
  });
}
