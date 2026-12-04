import { connectToDatabase } from '@/lib/db';
import Course from '@/models/Course';
import Category from '@/models/Category';
import ExplorePrograms from './ExplorePrograms';
import type { ProgramCourse, ProgramCategory } from '@/lib/usePrograms';

const COURSE_SELECT =
  '_id title slug category provider duration cohortStarts badge image bannerImage logoImage isMostPopular popularOrder displayOrder';

const CATEGORY_SELECT = '_id name displayOrder';

export default async function ExploreProgramsServer() {
  try {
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

    const courses = JSON.parse(JSON.stringify(coursesRaw)) as ProgramCourse[];
    const categories = JSON.parse(JSON.stringify(categoriesRaw)) as ProgramCategory[];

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