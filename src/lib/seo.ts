import { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import { connectToDatabase } from "@/lib/db";
import Seo from "@/models/Seo";

function normalizePath(currentPath: string): string {
  let formattedPath = currentPath.startsWith('/') ? currentPath : `/${currentPath}`;
  if (formattedPath.endsWith('/') && formattedPath.length > 1) {
    formattedPath = formattedPath.slice(0, -1);
  }
  return formattedPath;
}

const getCachedSeoRecord = unstable_cache(
  async (formattedPath: string) => {
    try {
      await connectToDatabase();
      const escaped = formattedPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const seoData = (await Seo.findOne({
        $or: [
          { pageUrl: { $regex: new RegExp(`^${escaped}$`, 'i') } },
          { pageUrl: { $regex: new RegExp(`^${escaped}/$`, 'i') } },
        ],
      })
        .select('metaTitle metaDescription ogImage focusKeyword schemaData')
        .lean()) as any;

      return seoData ? JSON.parse(JSON.stringify(seoData)) : null;
    } catch {
      return null;
    }
  },
  ['dynamic-seo-record'],
  { revalidate: 60 }
);

export async function getDynamicSeoMetadata(currentPath: string, defaultMetadata?: Metadata): Promise<Metadata> {
  if (currentPath.startsWith("/category/")) {
    return defaultMetadata || { alternates: { canonical: currentPath } };
  }
  const formattedPath = normalizePath(currentPath);
  const seoData = await getCachedSeoRecord(formattedPath);

  if (seoData) {
    const isBase64Og = seoData.ogImage && seoData.ogImage.startsWith('data:image');

    return {
      title: seoData.metaTitle,
      description: seoData.metaDescription,
      openGraph: {
        images: (!isBase64Og && seoData.ogImage) ? [seoData.ogImage] : (defaultMetadata?.openGraph?.images || []),
      },
      alternates: {
        canonical: formattedPath,
      },
      keywords: seoData.focusKeyword ? [seoData.focusKeyword] : (defaultMetadata?.keywords || []),
    };
  }

  return defaultMetadata || {
    title: 'Mildain Trainings',
    description: 'Advance your career with Mildain Trainings',
    alternates: { canonical: formattedPath },
  };
}

export async function getPageSchemaData(currentPath: string) {
  const formattedPath = normalizePath(currentPath);
  const seoData = await getCachedSeoRecord(formattedPath);
  return seoData?.schemaData || null;
}