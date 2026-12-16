'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { captureClientAttribution } from '@/lib/leadTracking';

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        container: HTMLElement,
        parameters: {
          sitekey: string;
          size?: 'invisible' | 'normal' | 'compact';
          badge?: 'bottomright' | 'bottomleft' | 'inline';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => number;
      execute: (widgetId?: number) => void;
      reset: (widgetId?: number) => void;
    };
  }
}

let recaptchaScriptPromise: Promise<void> | null = null;

function loadRecaptchaScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.grecaptcha && typeof window.grecaptcha.render === 'function') {
    return Promise.resolve();
  }
  if (recaptchaScriptPromise) return recaptchaScriptPromise;

  recaptchaScriptPromise = new Promise<void>((resolve) => {
    const existing = document.querySelector('script[data-recaptcha-v2="true"]') as HTMLScriptElement | null;
    const finish = () => resolve();
    const timer = window.setTimeout(finish, 3000);

    const onDone = () => {
      window.clearTimeout(timer);
      finish();
    };

    if (existing) {
      if (window.grecaptcha && typeof window.grecaptcha.render === 'function') {
        onDone();
        return;
      }
      existing.addEventListener('load', onDone, { once: true });
      existing.addEventListener('error', onDone, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://www.google.com/recaptcha/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-recaptcha-v2', 'true');
    script.onload = onDone;
    script.onerror = () => {
      recaptchaScriptPromise = null;
      onDone();
    };
    document.head.appendChild(script);
  });

  return recaptchaScriptPromise;
}

export function useLeadSecurity() {
  const [honeypot, setHoneypot] = useState('');
  const formLoadedAtRef = useRef<number>(Date.now());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);
  const pendingResolveRef = useRef<((token: string) => void) | null>(null);

  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '';

  useEffect(() => {
    formLoadedAtRef.current = Date.now();
    captureClientAttribution();
    if (!siteKey) return;

    let cancelled = false;

    loadRecaptchaScript()
      .then(() => {
        if (cancelled || !window.grecaptcha || typeof window.grecaptcha.ready !== 'function') return;
        window.grecaptcha.ready(() => {
          if (cancelled || !containerRef.current || widgetIdRef.current !== null || !window.grecaptcha) {
            return;
          }
          try {
            widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
              sitekey: siteKey,
              size: 'invisible',
              callback: (token: string) => {
                if (pendingResolveRef.current) {
                  pendingResolveRef.current(token);
                  pendingResolveRef.current = null;
                }
              },
              'expired-callback': () => {
                if (pendingResolveRef.current) {
                  pendingResolveRef.current('');
                  pendingResolveRef.current = null;
                }
              },
              'error-callback': () => {
                if (pendingResolveRef.current) {
                  pendingResolveRef.current('');
                  pendingResolveRef.current = null;
                }
              },
            });
          } catch {}
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [siteKey]);

  const executeSecurity = useCallback(async () => {
    let recaptchaToken = '';

    if (siteKey) {
      try {
        await loadRecaptchaScript();
        if (window.grecaptcha && widgetIdRef.current !== null) {
          recaptchaToken = await new Promise<string>((resolve) => {
            const timeout = window.setTimeout(() => {
              pendingResolveRef.current = null;
              resolve('');
            }, 3000);

            pendingResolveRef.current = (token: string) => {
              window.clearTimeout(timeout);
              resolve(token || '');
            };

            try {
              window.grecaptcha?.reset(widgetIdRef.current as number);
              window.grecaptcha?.execute(widgetIdRef.current as number);
            } catch {
              window.clearTimeout(timeout);
              pendingResolveRef.current = null;
              resolve('');
            }
          });
        }
      } catch {
        recaptchaToken = '';
      }
    }

    const attribution = captureClientAttribution();

    return {
      website: honeypot,
      formLoadedAt: formLoadedAtRef.current,
      recaptchaToken,
      landingUrl: attribution.landingUrl,
      pageUrl: attribution.pageUrl,
      referrer: attribution.referrer,
    };
  }, [honeypot, siteKey]);

  const resetSecurity = useCallback(() => {
    setHoneypot('');
    formLoadedAtRef.current = Date.now();
    if (window.grecaptcha && widgetIdRef.current !== null) {
      try {
        window.grecaptcha.reset(widgetIdRef.current);
      } catch {}
    }
  }, []);

  const SecurityElements = (
    <>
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
        <label htmlFor="website-field">Website</label>
        <input
          id="website-field"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      <div ref={containerRef} />
    </>
  );

  return {
    executeSecurity,
    resetSecurity,
    SecurityElements,
  };
}