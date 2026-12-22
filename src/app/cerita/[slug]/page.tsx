import React from 'react';
import { notFound } from 'next/navigation';
import { STORIES } from '@/data/folklore';
import StoryReaderClient from '@/components/StoryReaderClient';
import SiteFooter from '@/components/SiteFooter';

export function generateStaticParams() {
  return STORIES.map((story) => ({ slug: story.slug }));
}

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = STORIES.find((s) => s.slug === slug);

  if (!story) {
    notFound();
  }

  return (
    <>
      <main className="subpage-shell">
        <StoryReaderClient story={story} />
      </main>
      <SiteFooter />
    </>
  );
}
