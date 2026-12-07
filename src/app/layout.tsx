import type { Metadata } from 'next';
import Script from 'next/script';
import { unstable_cache } from 'next/cache';
// @ts-ignore
import '@/app/globals.css';
import { Toaster } from '@/components/ui/toaster';
import { generateOrganizationSchema } from '@/lib/schema';
import { connectToDatabase } from '@/lib/db';
import Seo from '@/models/Seo';
import { SiteLayout } from '@/components/layout/SiteLayout';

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

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const orgSchema = generateOrganizationSchema();
  const globalSchemaData = await getGlobalSchema();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: orgSchema }} />
        {globalSchemaData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: globalSchemaData }} />}
      </head>
      <body className="antialiased min-h-screen bg-white overflow-x-hidden m-0 p-0">
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=G-H75C9XQ2VD"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <SiteLayout>{children}</SiteLayout>
        <Toaster />
      </body>
    </html>
  );
}