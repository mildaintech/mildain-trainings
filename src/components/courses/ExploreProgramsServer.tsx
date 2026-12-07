import { unstable_cache } from 'next/cache';
import { connectToDatabase } from '@/lib/db';
import Course from '@/models/Course';
import Category from '@/models/Category';
import ExplorePrograms from './ExplorePrograms';
import type { ProgramCourse, ProgramCategory } from '@/lib/usePrograms';

const COURSE_SELECT =
  '_id title slug category provider duration cohortStarts badge image bannerImage logoImage isMostPopular popularOrder displayOrder';

const CATEGORY_SELECT = '_id name displayOrder';

const getCachedProgramsData = unstable_cache(
  async () => {
    await connectToDatabase();

    const [coursesRaw, categoriesRaw] = await Promise.all([
      Course.find({ isActive: { $ne: false }, isLocationPage: { $ne: true } })
        .select(COURSE_SELECT)
        .sort({ displayOrder: 1, createdAt: -1 })
        .lean(),
      Category.find({ isActive: { $ne: false } })
        .select(CATEGORY_SELECT)
        .sort({ displayOrder: 1, name: 1 })
        .lean(),
    ]);

    return {
      courses: JSON.parse(JSON.stringify(coursesRaw)) as ProgramCourse[],
      categories: JSON.parse(JSON.stringify(categoriesRaw)) as ProgramCategory[],
    };
  },
  ['explore-programs-server'],
  { revalidate: 60 }
);

export default async function ExploreProgramsServer() {
  try {
    const { courses, categories } = await getCachedProgramsData();

    if (courses.length === 0) {
      return <ExplorePrograms />;
    }

    return (
      <ExplorePrograms
        initialData={{
          courses,
          categories,
        }}
      />
    );
  } catch {
    return <ExplorePrograms />;
  }
}