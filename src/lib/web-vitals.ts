'use client';

import { onCLS, onINP, onLCP, onFCP, onTTFB, type Metric } from 'web-vitals';

type VitalMetric = {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
};

const vitalsBuffer: VitalMetric[] = [];

function sendToAnalytics(metric: Metric) {
  const vital: VitalMetric = {
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    delta: metric.delta,
    id: metric.id,
  };

  vitalsBuffer.push(vital);

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    const color = metric.rating === 'good' ? '#10b981' : metric.rating === 'needs-improvement' ? '#f59e0b' : '#ef4444';
    console.log(
      `%c${metric.name}: ${metric.value.toFixed(2)} (${metric.rating})`,
      `color: ${color}; font-weight: bold;`
    );
  }

  // In production, send to analytics service (Google Analytics, Sentry, etc.)
  // Example: fetch('/api/vitals', { method: 'POST', body: JSON.stringify(vital) });
}

export function reportWebVitals() {
  try {
    onCLS(sendToAnalytics);
    onINP(sendToAnalytics);
    onLCP(sendToAnalytics);
    onFCP(sendToAnalytics);
    onTTFB(sendToAnalytics);
  } catch {
    // web-vitals not available
  }
}

export function getVitalsBuffer() {
  return [...vitalsBuffer];
}

// Auto-report on import (client-side only)
if (typeof window !== 'undefined') {
  // Delay slightly to avoid impacting initial load
  setTimeout(() => reportWebVitals(), 1000);
}
