'use client';

import React, { useState, useEffect, useRef, useCallback, useId } from 'react';
import { captureClientAttribution } from '@/lib/leadTracking';

export function useLeadSecurity() {
  const [honeypot, setHoneypot] = useState('');
  const formLoadedAtRef = useRef<number>(Date.now());
  const honeypotId = useId();

  useEffect(() => {
    formLoadedAtRef.current = Date.now();
    captureClientAttribution();
  }, []);

  const executeSecurity = useCallback(async () => {
    const attribution = captureClientAttribution();

    return {
      website: honeypot,
      formLoadedAt: formLoadedAtRef.current,
      landingUrl: attribution.landingUrl,
      pageUrl: attribution.pageUrl,
      referrer: attribution.referrer,
    };
  }, [honeypot]);

  const resetSecurity = useCallback(() => {
    setHoneypot('');
    formLoadedAtRef.current = Date.now();
  }, []);

  const SecurityElements = (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: '-9999px',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
        opacity: 0,
        pointerEvents: 'none',
      }}
    >
      <label htmlFor={honeypotId}>Website</label>
      <input
        id={honeypotId}
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
      />
    </div>
  );

  return {
    executeSecurity,
    resetSecurity,
    SecurityElements,
  };
}