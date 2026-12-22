'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { STORIES } from '@/data/folklore';
import StoryCard from '@/components/StoryCard';
import { useExplorerState } from '@/hooks/useExplorerState';

export default function HomeStorySection() {
  const { state, toggleBookmark } = useExplorerState();

  return (
    <section className="page-section" id="cerita-pilihan">
      <div className="section-header-row">
        <div>
          <span className="eyebrow-label">
            <span className="eyebrow-line" />
            Cerita Rakyat Pilihan
          </span>
          <h2>Kisah yang tumbuh di tepian rimba</h2>
          <p>
            Jelajahi legenda, dongeng, mitos, dan fabel dari penjuru Kabupaten Sanggau dengan ilustrasi buku cerita dan mode narasi audio.
          </p>
        </div>
        <Link href="/cerita" className="btn-secondary">
          Lihat semua cerita <ArrowRight size={16} />
        </Link>
      </div>

      <div className="story-grid">
        {STORIES.slice(0, 3).map((story) => (
          <StoryCard
            key={story.slug}
            story={story}
            bookmarked={state.bookmarks.includes(story.slug)}
            isRead={state.readStories.includes(story.slug)}
            onToggleBookmark={toggleBookmark}
          />
        ))}
      </div>
    </section>
  );
}
