'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const Snowfall = dynamic(() => import('react-snowfall'), { ssr: false });

export default function SnowEffect() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let started = false;
    const startSnow = () => {
      if (started) return;
      started = true;
      setCount(window.innerWidth < 768 ? 20 : 55);
    };

    const timer = window.setTimeout(startSnow, 4500);
    window.addEventListener('scroll', startSnow, { once: true, passive: true });
    window.addEventListener('pointerdown', startSnow, { once: true, passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', startSnow);
      window.removeEventListener('pointerdown', startSnow);
    };
  }, []);

  if (count === 0) return null;

  return (
    <div aria-hidden="true" className="fixed inset-0 w-full h-full pointer-events-none z-[100]">
      <Snowfall
        color="#ffffff"
        snowflakeCount={count}
        style={{
          position: 'fixed',
          width: '100vw',
          height: '100vh',
        }}
      />
    </div>
  );
}