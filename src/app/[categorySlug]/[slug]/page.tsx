import { permanentRedirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CategoryCoursePage({
  params,
}: {
  params: Promise<{ categorySlug: string; slug: string }>;
}) {
  const { slug } = await params;
  permanentRedirect(`/courses/${slug}`);
}