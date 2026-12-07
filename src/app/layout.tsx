import type { Metadata } from 'next';
import Script from 'next/script';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { unstable_cache } from 'next/cache';
import '@/app/globals.css';
import { Toaster } from '@/components/ui/toaster';
import { generateOrganizationSchema } from '@/lib/schema';
import { connectToDatabase } from '@/lib/db';
import Seo from '@/models/Seo';
import Coupon from '@/models/Coupon';
import { SiteLayout } from '@/components/layout/SiteLayout';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  title: 'Mildain Trainings - Learn Smarter, Achieve Knowledge',
  description: 'Expand your knowledge and open doors to exciting careers with our online education platform.',
  verification: {
    google: 'M9hONyKl9mglI4uY_shOPBxnuSVihz6EY5twMjgHpZo',
  },
};

const getGlobalSchema = unstable_cache(
  async () => {
    try {
      await connectToDatabase();
      const globalSeo = (await Seo.findOne({ pageUrl: 'GLOBAL_SCHEMA' }).lean()) as { schemaData?: string } | null;
      return globalSeo?.schemaData || '';
    } catch {
      return '';
    }
  },
  ['global-schema'],
  { revalidate: 60 }
);

const getActiveOffer = unstable_cache(
  async () => {
    try {
      await connectToDatabase();
      const activeCoupon = await Coupon.findOne({ isActive: true }).lean();
      return activeCoupon ? JSON.parse(JSON.stringify(activeCoupon)) : null;
    } catch {
      return null;
    }
  },
  ['active-promo-offer'],
  { revalidate: 60 }
);

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const orgSchema = generateOrganizationSchema();
  const [globalSchemaData, activeOffer] = await Promise.all([
    getGlobalSchema(),
    getActiveOffer(),
  ]);

  return (
    <html lang="en" className={plusJakartaSans.variable} suppressHydrationWarning>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: orgSchema }} />
        {globalSchemaData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: globalSchemaData }} />}
      </head>
      <body className={`${plusJakartaSans.className} antialiased min-h-screen bg-white overflow-x-hidden m-0 p-0`}>
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=G-H75C9XQ2VD"
          strategy="lazyOnload"
        />
        <Script id="gtag-init" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <SiteLayout initialOffer={activeOffer}>{children}</SiteLayout>
        <Toaster />
      </body>
    </html>
  );
}