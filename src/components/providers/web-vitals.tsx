'use client';

import { useReportWebVitals } from 'next/web-vitals';

const VITALS_ENDPOINT = '/api/v1/vitals';

export function WebVitals() {
  useReportWebVitals((metric) => {
    navigator.sendBeacon(
      VITALS_ENDPOINT,
      JSON.stringify({
        name: metric.name,
        value: metric.value,
        rating: metric.rating,
        id: metric.id,
      }),
    );
  });
  return null;
}
