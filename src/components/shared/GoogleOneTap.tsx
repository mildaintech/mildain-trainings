'use client';

import React, { useEffect, useRef } from 'react';
import { getStudentAutofill, saveStudentAutofill } from '@/lib/studentAutofill';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    use_fedcm_for_prompt?: boolean;
    itp_support?: boolean;
  }) => void;
  prompt: () => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      width?: number | string;
      logo_alignment?: 'left' | 'center';
    }
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
    __mildainGisInitialized?: boolean;
  }
}

let gisScriptPromise: Promise<void> | null = null;

function decodeGoogleJwt(token: string): { name?: string; email?: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const binary = window.atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const jsonStr = new TextDecoder('utf-8').decode(bytes);
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

function handleGoogleCredential(response: GoogleCredentialResponse) {
  if (!response?.credential) return;
  const payload = decodeGoogleJwt(response.credential);
  if (!payload) return;

  const fullName = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim() : '';

  if (fullName || email) {
    saveStudentAutofill({ fullName, email });
  }
}

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gisScriptPromise) return gisScriptPromise;

  gisScriptPromise = new Promise<void>((resolve) => {
    const existing = document.querySelector('script[data-google-gsi="true"]') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => resolve(), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-google-gsi', 'true');
    script.onload = () => resolve();
    script.onerror = () => {
      gisScriptPromise = null;
      resolve();
    };
    document.head.appendChild(script);
  });

  return gisScriptPromise;
}

function ensureGoogleIdentityInitialized(clientId: string): boolean {
  const googleId = window.google?.accounts?.id;
  if (!googleId) return false;
  if (!window.__mildainGisInitialized) {
    googleId.initialize({
      client_id: clientId,
      callback: handleGoogleCredential,
      auto_select: true,
      cancel_on_tap_outside: false,
      use_fedcm_for_prompt: true,
      itp_support: true,
    });
    window.__mildainGisInitialized = true;
  }
  return true;
}

export default function GoogleOneTap() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  useEffect(() => {
    if (!clientId) return;
    const existing = getStudentAutofill();
    if (existing.email && existing.fullName) return;

    let cancelled = false;
    loadGoogleIdentityScript().then(() => {
      if (cancelled) return;
      if (ensureGoogleIdentityInitialized(clientId)) {
        try {
          window.google?.accounts?.id?.prompt();
        } catch {}
      }
    });

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  return null;
}

export function GoogleAutofillButton({ visible = true }: { visible?: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  useEffect(() => {
    if (!clientId || !visible || !containerRef.current) return;

    let cancelled = false;
    loadGoogleIdentityScript().then(() => {
      if (cancelled || !containerRef.current) return;
      if (ensureGoogleIdentityInitialized(clientId)) {
        containerRef.current.innerHTML = '';
        try {
          window.google?.accounts?.id?.renderButton(containerRef.current, {
            theme: 'outline',
            size: 'medium',
            text: 'continue_with',
            shape: 'pill',
          });
        } catch {}
      }
    });

    return () => {
      cancelled = true;
    };
  }, [clientId, visible]);

  if (!clientId || !visible) return null;

  return (
    <div className="flex flex-col items-center gap-1.5 pb-1">
      <div ref={containerRef} className="min-h-[36px]" />
    </div>
  );
}