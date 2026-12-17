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
        className={`fixed z-[100] inset-x-3 mx-auto max-w-[390px] bottom-[calc(1rem+env(safe-area-inset-bottom))] md:inset-x-0 md:mx-0 md:w-full md:max-w-full md:bottom-0 transition-all duration-300 ease-in-out ${
          isVisible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-[calc(100%+4rem)] opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex md:hidden items-center gap-1.5 rounded-full bg-background/95 backdrop-blur-md border border-border/80 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.22)]">
          <button
            type="button"
            onClick={() => setIsCallbackOpen(true)}
            className="flex-1 min-w-0 h-11 rounded-full px-3 flex items-center justify-center gap-2 bg-muted/60 hover:bg-muted active:scale-[0.98] transition-all cursor-pointer"
          >
            <span className="bg-primary rounded-full w-6 h-6 flex items-center justify-center shadow-sm shrink-0">
              <Phone
                className="text-primary-foreground w-3.5 h-3.5"
                fill="currentColor"
              />
            </span>
            <span className="text-foreground font-bold text-[12.5px] min-[375px]:text-[13px] whitespace-nowrap">
              Talk to Advisor
            </span>
          </button>

          <button
            type="button"
            onClick={handleLiveChat}
            className="shrink-0 h-11 rounded-full px-4 min-[375px]:px-5 bg-btn-gradient text-primary-foreground flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span className="bg-background rounded-full w-6 h-6 flex items-center justify-center shrink-0">
              <MessageCircle
                className="text-primary w-3.5 h-3.5"
                fill="currentColor"
              />
            </span>
            <span className="font-bold text-[12.5px] min-[375px]:text-[13px] whitespace-nowrap">
              Live Chat
            </span>
          </button>
        </div>

        <div className="hidden md:flex w-full bg-background border-t border-border border-b-4 border-b-muted-foreground/30 h-14 justify-center shadow-lg">
          <div className="w-full max-w-[1440px] h-full flex justify-between items-center overflow-hidden">
            <div className="flex-1 min-w-0 flex items-center justify-start h-full gap-8 px-6 lg:px-12 xl:px-16">
              <button
                type="button"
                onClick={() => setIsCallbackOpen(true)}
                className="min-w-0 flex items-center gap-2 hover:opacity-80 transition-opacity group cursor-pointer"
              >
                <div className="bg-primary rounded-full w-8 h-8 flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform">
                  <Phone
                    className="text-primary-foreground w-4 h-4"
                    fill="currentColor"
                  />
                </div>

                <span className="text-foreground font-semibold text-sm whitespace-nowrap">
                  Request a Callback
                </span>
              </button>

              <div className="w-px h-6 bg-border shrink-0"></div>

              <a
                href="tel:+918929199704"
                rel="noopener noreferrer"
                className="min-w-0 flex items-center gap-2 hover:opacity-80 transition-opacity group"
              >
                <div className="bg-primary rounded-full w-8 h-8 flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform">
                  <PhoneCall
                    className="text-primary-foreground w-4 h-4"
                    fill="currentColor"
                  />
                </div>

                <span className="text-foreground font-semibold text-sm whitespace-nowrap">
                  Call Us +918929199704
                </span>
              </a>
            </div>

            <button
              type="button"
              onClick={handleLiveChat}
              className="bg-btn-gradient text-primary-foreground h-full flex items-center justify-center gap-2 px-10 hover:opacity-90 transition-opacity shrink-0 shadow-sm cursor-pointer"
            >
              <div className="bg-background rounded-full w-6 h-6 flex items-center justify-center shrink-0">
                <MessageCircle
                  className="text-primary w-3.5 h-3.5"
                  fill="currentColor"
                />
              </div>

              <span className="font-bold text-sm whitespace-nowrap">
                Live Chat
              </span>
            </button>
          </div>
        </div>
      </div>

      {isCallbackOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsCallbackOpen(false);
            }
          }}
          className="fixed inset-0 z-[300] flex items-start justify-center pt-14 sm:items-center sm:pt-4 bg-black/45 backdrop-blur-[2px] p-4"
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