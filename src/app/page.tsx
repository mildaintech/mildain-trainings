import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getDynamicSeoMetadata, getPageSchemaData } from '@/lib/seo';
import HeroSection from '@/components/home/HeroSection';
import PartnerLogos from '@/components/home/PartnerLogos';
import ExploreProgramsServer from '@/components/courses/ExploreProgramsServer';

import CareerBuildBanner from "@/components/home/CareerBuildBanner";
const TrustSection = dynamic(() => import('@/components/shared/TrustSection'));
const CommitmentSection = dynamic(() => import('@/components/home/CommitmentSection'));
const ProgramsStandOut = dynamic(() => import('@/components/home/ProgramsStandOut'));
const ExploreSection = dynamic(() => import('@/components/home/ExploreSection'));
const SkillupSection = dynamic(() => import('@/components/home/SkillupSection'));
const EnterpriseLogos = dynamic(() => import('@/components/shared/EnterpriseLogos'));
const AlumniVideoSection = dynamic(() => import('@/components/home/AlumniVideoSection'));
const InsightsCarousel = dynamic(() => import('@/components/home/InsightsCarousel'));
const StickyBottomBar = dynamic(() => import('@/components/shared/StickyBottomBar'));
const ScrollButton = dynamic(() =>
  import('@/components/layout/ScrollButton').then((mod) => mod.ScrollButton)
);

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return await getDynamicSeoMetadata('/', {
    title: 'Mildain Trainings: Career-Focused AI & IT Courses',
    description: 'Upgrade your skills with career-focused AI, IT and corporate courses. Access expert trainers, hands-on projects and flexible training programs.',
  });
}

export default async function Home() {
  const schemaData = await getPageSchemaData('/');

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {schemaData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaData }}
        />
      )}
      <HeroSection />
      <PartnerLogos />
      <ExploreProgramsServer />
      <TrustSection />
      <CommitmentSection />
      <ProgramsStandOut />
      <ExploreSection />
      <SkillupSection />
      <EnterpriseLogos />
      <AlumniVideoSection />
      <InsightsCarousel />
      <StickyBottomBar />
      <ScrollButton />
          <CareerBuildBanner />
</div>
  );
}