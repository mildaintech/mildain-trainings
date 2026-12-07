'use client';

import React, { useEffect, useState } from 'react';
import Snowfall from 'react-snowfall';

export default function SnowEffect() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCount(window.innerWidth < 768 ? 35 : 70);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, []);

  if (count === 0) return null;

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-[100]">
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