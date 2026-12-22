'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, Headphones, Heart, Image as ImageIcon, MapPin } from 'lucide-react';
import type { FolkloreStory } from '@/data/folklore';

interface StoryCardProps {
  story: FolkloreStory;
  bookmarked?: boolean;
  isRead?: boolean;
  onToggleBookmark?: (slug: string) => void;
}

export default function StoryCard({
  story,
  bookmarked = false,
  isRead = false,
  onToggleBookmark,
}: StoryCardProps) {
  const badgeClass = story.category.toLowerCase();

  return (
    <article className="story-card">
      <div className="story-card-media">
        <Link href={`/cerita/${story.slug}`} aria-label={`Baca ${story.title}`}>
          <img src={story.cover} alt={story.title} loading="lazy" />
        </Link>
        <span className={`story-card-badge ${badgeClass}`}>{story.category}</span>
        {onToggleBookmark && (
          <button
            type="button"
            className={`story-card-bookmark ${bookmarked ? 'saved' : ''}`}
            onClick={() => onToggleBookmark(story.slug)}
            aria-label={bookmarked ? 'Hapus dari simpanan' : 'Simpan cerita'}
            aria-pressed={bookmarked}
          >
            <Heart size={16} fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="story-card-body">
        <div className="story-card-meta">
          <MapPin size={13} />
          <span>
            {story.village}, {story.district}
          </span>
          {isRead && (
            <span
              style={{
                marginLeft: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                color: '#5ec985',
              }}
            >
              <CheckCircle2 size={13} />
              Dibaca
            </span>
          )}
        </div>

        <h3>
          <Link href={`/cerita/${story.slug}`}>{story.title}</Link>
        </h3>

        <p className="story-card-excerpt">{story.excerpt}</p>

        <div className="story-card-footer">
          <div className="story-media-icons" title="Format tersedia">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <BookOpen size={14} /> {story.readMinutes} mnt
            </span>
            {story.hasAudio && <Headphones size={14} aria-label="Narasi audio" />}
            {story.hasIllustrated && <ImageIcon size={14} aria-label="Mode bergambar" />}
          </div>
          <Link href={`/cerita/${story.slug}`} className="story-detail-link">
            Baca kisah <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
