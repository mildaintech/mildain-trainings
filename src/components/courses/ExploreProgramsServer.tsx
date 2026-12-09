import { unstable_cache } from 'next/cache';
import { connectToDatabase } from '@/lib/db';
import Course from '@/models/Course';
import Category from '@/models/Category';
import ExplorePrograms from './ExplorePrograms';
import type { ProgramCourse, ProgramCategory } from '@/lib/usePrograms';

const COURSE_SELECT =
  '_id title slug category provider duration cohortStarts badge image bannerImage logoImage isMostPopular popularOrder displayOrder';

const CATEGORY_SELECT = '_id name displayOrder';

const toLightweightImageUrl = (id: string, field: string, value?: string) => {
  if (!value || typeof value !== 'string') return value;
  if (value.startsWith('data:image/')) {
    return `/api/course-image/${id}/${field}?v=${value.length}`;
  }
  return value;
};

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

    const courses: ProgramCourse[] = (coursesRaw as any[]).map((c) => {
      const id = String(c._id);
      return {
        ...c,
        _id: id,
        image: toLightweightImageUrl(id, 'image', c.image),
        bannerImage: toLightweightImageUrl(id, 'bannerImage', c.bannerImage),
        logoImage: toLightweightImageUrl(id, 'logoImage', c.logoImage),
      };
    });

    return {
      courses,
      categories: JSON.parse(JSON.stringify(categoriesRaw)) as ProgramCategory[],
    };
  },
  ['explore-programs-server-v2'],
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