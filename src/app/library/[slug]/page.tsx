import { notFound } from 'next/navigation';
import { CHAPTERS, getChapter } from '@/lib/content/chapters';
import { ChapterReader } from '@/components/chapter-reader';

export function generateStaticParams() { return CHAPTERS.map((chapter) => ({ slug: chapter.slug })); }

export default async function ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chapter = getChapter(slug);
  if (!chapter) notFound();
  return <ChapterReader chapter={chapter} />;
}
