import { notFound } from 'next/navigation';
import { CHAPTERS, getChapter } from '@/lib/content/chapters';
import { ChapterReader } from '@/components/chapter-reader';

export function generateStaticParams() {
  return CHAPTERS.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return params.then(({ slug }) => {
    const chapter = getChapter(slug);
    if (!chapter) return { title: 'Chapter not found' };
    return { title: `${chapter.number}. ${chapter.title.en} — SONORA`, description: chapter.subtitle.en };
  });
}

export default async function ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chapter = getChapter(slug);
  if (!chapter) {
    notFound();
  }
  return <ChapterReader key={chapter.slug} chapter={chapter} />;
}
