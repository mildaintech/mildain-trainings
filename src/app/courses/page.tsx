import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getDynamicSeoMetadata, getPageSchemaData } from '@/lib/seo';
import CoursesHeader from "@/components/courses/CoursesHeader";
import ExploreProgramsServer from "@/components/courses/ExploreProgramsServer";

const PartnerLogos = dynamic(() => import("@/components/home/PartnerLogos"));
const WhyChooseMildain = dynamic(() => import("@/components/shared/WhyChooseMildain"));
const ExploreSection = dynamic(() => import('@/components/home/ExploreSection'));
const EnterpriseLogos = dynamic(() => import('@/components/shared/EnterpriseLogos'));
const AlumniVideoSection = dynamic(() => import('@/components/home/AlumniVideoSection'));
const CoursesFAQ = dynamic(() => import("@/components/courses/CoursesFAQ"));
const StickyBottomBar = dynamic(() => import('@/components/shared/StickyBottomBar'));
const ScrollButton = dynamic(() =>
  import('@/components/layout/ScrollButton').then((mod) => mod.ScrollButton)
);

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return await getDynamicSeoMetadata('/courses');
}

export default async function CoursesPage() {
  const schemaData = await getPageSchemaData('/courses');

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {schemaData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaData }}
        />
      )}
      <CoursesHeader />
      <ExploreProgramsServer />
      <PartnerLogos />
      <WhyChooseMildain />
      <ExploreSection />
      <EnterpriseLogos />
      <AlumniVideoSection />
      <CoursesFAQ />
      <StickyBottomBar />
      <ScrollButton />
    </div>
  );
}