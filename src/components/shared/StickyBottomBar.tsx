'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { MessageCircle, Phone, PhoneCall } from 'lucide-react';

const QuickInquiry = dynamic(() => import('@/components/shared/QuickInquiry'), {
  ssr: false,
});

type TawkAPI = {
  onBeforeLoad?: () => void;
  onLoad?: () => void;
  onChatMinimized?: () => void;
  hideWidget?: () => void;
  showWidget?: () => void;
  maximize?: () => void;
};

type TawkWindow = Window & {
  Tawk_API?: TawkAPI;
  Tawk_LoadStart?: Date;
};

export default function StickyBottomBar() {
  const [isVisible, setIsVisible] = useState(false);
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);
  const pendingChatRef = useRef(false);
  const tawkInitializedRef = useRef(false);

  const loadTawkScript = useCallback(() => {
    if (tawkInitializedRef.current) return;
    tawkInitializedRef.current = true;

    const tawkWindow = window as TawkWindow;

    tawkWindow.Tawk_API = tawkWindow.Tawk_API || {};
    tawkWindow.Tawk_LoadStart = new Date();

    const api = tawkWindow.Tawk_API;

    const previousBeforeLoad = api.onBeforeLoad;
    const previousOnLoad = api.onLoad;
    const previousOnChatMinimized = api.onChatMinimized;

    api.onBeforeLoad = () => {
      previousBeforeLoad?.();
      api.hideWidget?.();
    };

    api.onLoad = () => {
      previousOnLoad?.();
      api.hideWidget?.();

      if (pendingChatRef.current) {
        pendingChatRef.current = false;
        api.showWidget?.();
        api.maximize?.();
      }
    };

    api.onChatMinimized = () => {
      previousOnChatMinimized?.();
      api.hideWidget?.();
    };

    if (typeof api.hideWidget === 'function') {
      api.hideWidget();
    }

    const scriptId = 'tawk-to-live-chat';

    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      const firstScript = document.getElementsByTagName('script')[0];

      script.id = scriptId;
      script.async = true;
      script.src = 'https://embed.tawk.to/670dfaa72480f5b4f58d79b8/1ia79m7ss';
      script.charset = 'UTF-8';
      script.setAttribute('crossorigin', '*');

      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        document.head.appendChild(script);
      }
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 500);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const triggerLoad = () => {
      loadTawkScript();
    };

    const events: Array<keyof WindowEventMap> = ['scroll', 'pointerdown', 'keydown', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, triggerLoad, { once: true, passive: true }));
    const timer = window.setTimeout(triggerLoad, 6000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, triggerLoad));
      window.clearTimeout(timer);
    };
  }, [loadTawkScript]);

  useEffect(() => {
    if (!isCallbackOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCallbackOpen(false);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCallbackOpen]);

  const handleLiveChat = () => {
    loadTawkScript();
    const tawkWindow = window as TawkWindow;
    const api = tawkWindow.Tawk_API;

    if (
      typeof api?.showWidget === 'function' &&
      typeof api?.maximize === 'function'
    ) {
      pendingChatRef.current = false;
      api.showWidget();
      api.maximize();
    } else {
      pendingChatRef.current = true;
    }
  };

  return (
    <>
      <div
        className={`fixed inset-x-0 w-full max-w-full overflow-hidden bg-background border-t border-border border-b-4 border-b-muted-foreground/30 z-[100] h-12 md:h-14 flex justify-center shadow-lg transition-all duration-300 ease-in-out ${
          isVisible
            ? 'bottom-0 translate-y-0 opacity-100'
            : '-bottom-20 translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="w-full max-w-[1440px] h-full flex justify-between items-center overflow-hidden">
          <div className="flex-1 min-w-0 flex items-center justify-evenly sm:justify-start h-full gap-1.5 sm:gap-5 md:gap-8 px-2 sm:px-6 lg:px-12 xl:px-16">
            <button
              type="button"
              onClick={() => setIsCallbackOpen(true)}
              className="min-w-0 flex items-center gap-1.5 sm:gap-2 hover:opacity-80 transition-opacity group cursor-pointer"
            >
              <div className="bg-primary rounded-full w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform">
                <Phone
                  className="text-primary-foreground w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4"
                  fill="currentColor"
                />
              </div>

              <span className="text-foreground font-semibold text-[11px] sm:text-xs md:text-sm whitespace-nowrap">
                Request a Callback
              </span>
            </button>

            <div className="w-px h-5 md:h-6 bg-border shrink-0"></div>

            <a
              href="tel:+918929199704"
              rel="noopener noreferrer"
              className="min-w-0 flex items-center gap-1.5 sm:gap-2 hover:opacity-80 transition-opacity group"
            >
              <div className="bg-primary rounded-full w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform">
                <PhoneCall
                  className="text-primary-foreground w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4"
                  fill="currentColor"
                />
              </div>

              <span className="text-foreground font-semibold text-[11px] sm:text-xs md:text-sm whitespace-nowrap">
                Call Us
                <span className="hidden md:inline">
                  {' '}+918929199704
                </span>
              </span>
            </a>
          </div>

          <button
            type="button"
            onClick={handleLiveChat}
            className="bg-btn-gradient text-primary-foreground h-full flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-6 md:px-10 hover:opacity-90 transition-opacity shrink-0 shadow-sm cursor-pointer"
          >
            <div className="bg-background rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center shrink-0">
              <MessageCircle
                className="text-primary w-3 h-3 md:w-3.5 md:h-3.5"
                fill="currentColor"
              />
            </div>

            <span className="font-bold text-[11px] sm:text-xs md:text-sm whitespace-nowrap">
              Live Chat
            </span>
          </button>
        </div>
      </div>

      {isCallbackOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsCallbackOpen(false);
            }
          }}
 className="fixed inset-0 z-[300] flex items-start justify-center pt-14 sm:items-center sm:pt-4 justify-center bg-white/15 dark:bg-white/15 dark:bg-black/20 backdrop-blur-[3px] p-4"
        >
          <QuickInquiry
            onClose={() => setIsCallbackOpen(false)}
            title="Request a Callback"
            subtitle="Share your details, and our advisor will call you back shortly."
            submitLabel="Request Callback"
            inquiryType="Callback Request"
            source="Sticky Bottom Bar"
          />
        </div>
      )}
    </>
  );
}
