"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Confetti from "react-confetti";

type ConfettiContextValue = {
  triggerConfetti: (options?: { pieces?: number; durationMs?: number }) => void;
};

const ConfettiContext = createContext<ConfettiContextValue>({
  triggerConfetti: () => {},
});

export function useConfetti() {
  return useContext(ConfettiContext);
}

export function ConfettiBurstProvider({
  children,
  globalButtons = true,
}: {
  children: React.ReactNode;
  globalButtons?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [recycle, setRecycle] = useState(false);
  const [pieces, setPieces] = useState(140);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastBurstRef = useRef(0);

  useEffect(() => {
    setMounted(true);
    const updateSize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => {
      window.removeEventListener("resize", updateSize);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerConfetti = useCallback((options?: { pieces?: number; durationMs?: number }) => {
    const now = Date.now();
    if (now - lastBurstRef.current < 350) return;
    lastBurstRef.current = now;

    setPieces(options?.pieces ?? 140);
    setActive(true);
    setRecycle(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setRecycle(false);
      timerRef.current = setTimeout(() => setActive(false), 900);
    }, options?.durationMs ?? 900);
  }, []);

  useEffect(() => {
    if (!globalButtons) return;

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const btn = target.closest("button, [role='button'], a[data-confetti='true']") as HTMLElement | null;
      if (!btn) return;
      if (btn.hasAttribute("disabled") || btn.getAttribute("aria-disabled") === "true") return;
      if (btn.closest("[data-no-confetti='true']") || btn.dataset.noConfetti === "true") return;

      triggerConfetti({ pieces: 120, durationMs: 750 });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [globalButtons, triggerConfetti]);

  return (
    <ConfettiContext.Provider value={{ triggerConfetti }}>
      {children}
      {mounted && active && viewport.width > 0 && viewport.height > 0 &&
        createPortal(
          <div className="pointer-events-none fixed inset-0 z-[99999] overflow-hidden">
            <Confetti
              width={viewport.width}
              height={viewport.height}
              numberOfPieces={pieces}
              recycle={recycle}
              gravity={0.32}
            />
          </div>,
          document.body
        )}
    </ConfettiContext.Provider>
  );
}
