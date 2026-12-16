'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import GoogleOneTap from '@/components/shared/GoogleOneTap';
import PromoBanner from '@/components/layout/PromoBanner';
import Navbar from '@/components/layout/Navbar';
import { captureClientAttribution } from '@/lib/leadTracking';

const SnowEffect = dynamic(() => import('@/components/SnowEffect'), { ssr: false });
const WhatsAppWidget = dynamic(() => import('../shared/WhatsAppWidget'), { ssr: false });
const Footer = dynamic(() => import('@/components/layout/Footer'));

export function SiteLayout({
  children,
  initialOffer = null,
}: {
  children: React.ReactNode;
  initialOffer?: any;
}) {
  const pathname = usePathname();
  const excludedRoutes = ['/admin', '/student', '/login', '/register', '/checkout'];
  const isExcluded = excludedRoutes.some(route => pathname === route || pathname.startsWith(`${route}/`));

  useEffect(() => {
    if (!isExcluded) {
      captureClientAttribution();
    }
  }, [pathname, isExcluded]);

  if (isExcluded) return <>{children}</>;

  return (
    <>
      <SnowEffect />
      <div data-promo-banner className="sticky top-0 z-[200] w-full">
        <GoogleOneTap />
      <PromoBanner initialOffer={initialOffer} />
      </div>
      <Navbar />
      <main className="relative z-10 w-full bg-white m-0 p-0">{children}</main>
      <WhatsAppWidget />
      <Footer />
    </>
  );
}