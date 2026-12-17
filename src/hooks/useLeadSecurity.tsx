'use client';

import { useEffect, useCallback } from 'react';
import { captureClientAttribution } from '@/lib/leadTracking';

export function useLeadSecurity() {
  useEffect(() => {
    captureClientAttribution();
  }, []);

  const executeSecurity = useCallback(async () => {
    const attribution = captureClientAttribution();

    return {
      landingUrl: attribution.landingUrl,
      pageUrl: attribution.pageUrl,
      referrer: attribution.referrer,
    };
  }, []);

  const resetSecurity = useCallback(() => {}, []);

  return {
    executeSecurity,
    resetSecurity,
    SecurityElements: null,
  };
}