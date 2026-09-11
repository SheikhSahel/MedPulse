/**
 * PDF Export utility — generates a printable HTML page and triggers the browser's print dialog.
 * Users can then "Save as PDF" from their browser's print dialog.
 */

export interface PDFColumn {
  key: string;
  label: string;
  format?: 'currency' | 'number' | 'percent' | 'date';
}

export interface PDFOptions {
  title: string;
  subtitle?: string;
  columns: PDFColumn[];
  data: Record<string, any>[];
  footer?: string;
}

function formatValue(value: any, format?: string): string {
  if (value === null || value === undefined) return '—';
  if (format === 'currency') return `$${Number(value).toLocaleString()}`;
  if (format === 'percent') return `${value}%`;
  if (format === 'number') return Number(value).toLocaleString();
  if (format === 'date') {
    try {
      return new Date(value).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return String(value);
    }
  }
  return String(value);
}

export function generatePDF(options: PDFOptions) {
  const { title, subtitle, columns, data, footer } = options;
  const now = new Date().toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #1e293b;
      padding: 40px;
      line-height: 1.5;
    }
    .header {
      margin-bottom: 30px;
      border-bottom: 2px solid #3b82f6;
      padding-bottom: 20px;
    }
    .header h1 {
      font-size: 24px;
      font-weight: 700;
      color: #0f172a;
    }
    .header .subtitle {
      font-size: 14px;
      color: #64748b;
      margin-top: 4px;
    }
    .header .meta {
      font-size: 12px;
      color: #94a3b8;
      margin-top: 8px;
    }
    .badge {
      display: inline-block;
      background: #3b82f6;
      color: white;
      font-size: 10px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    thead th {
      background: #f8fafc;
      padding: 10px 12px;
      text-align: left;
      font-size: 12px;
      font-weight: 600;
      color: #475569;
      border-bottom: 2px solid #e2e8f0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    tbody td {
      padding: 10px 12px;
      font-size: 13px;
      color: #334155;
      border-bottom: 1px solid #f1f5f9;
    }
    tbody tr:nth-child(even) {
      background: #f8fafc;
    }
    tbody tr:hover {
      background: #eff6ff;
    }
    .footer {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 1px solid #e2e8f0;
      font-size: 11px;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 20px; }
      thead th { background: #f1f5f9 !important; -webkit-print-color-adjust: exact; }
      tbody tr:nth-child(even) { background: #f8fafc !important; -webkit-print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="flex" style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
      <h1>${title}</h1>
      <span class="badge">MedPulse</span>
    </div>
    ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ''}
    <p class="meta">Generated on ${now}</p>
  </div>

  <table>
    <thead>
      <tr>
        ${columns.map((col) => `<th>${col.label}</th>`).join('')}
      </tr>
    </thead>
    <tbody>
      ${data.map((row) => `
        <tr>
          ${columns.map((col) => `<td>${formatValue(row[col.key], col.format)}</td>`).join('')}
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="footer">
    <span>${footer || 'MedPulse — Smart Hospital Operations Dashboard'}</span>
    <span>Page 1 of 1</span>
  </div>
</body>
</html>`;

  // Open in a new window and trigger print
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    // Small delay to ensure content is loaded before print
    setTimeout(() => {
      printWindow.print();
    }, 500);
  }
}

/**
 * Generate a simple CSV and trigger download.
 */
export function exportToCSV(data: Record<string, any>[], filename: string) {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? '');
          return val.includes(',') || val.includes('"')
            ? `"${val.replace(/"/g, '""')}"`
            : val;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}
