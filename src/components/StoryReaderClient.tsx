'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Heart,
  Image as ImageIcon,
  Lightbulb,
  MapPin,
  Square,
  Volume2,
} from 'lucide-react';
import type { FolkloreStory } from '@/data/folklore';
import { useExplorerState } from '@/hooks/useExplorerState';

type ReadMode = 'baca' | 'bergambar' | 'audio';

export default function StoryReaderClient({ story }: { story: FolkloreStory }) {
  const { state, toggleBookmark, markRead } = useExplorerState();
  const [mode, setMode] = useState<ReadMode>('baca');
  const [pageIndex, setPageIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const bookmarked = state.bookmarks.includes(story.slug);
  const isRead = state.readStories.includes(story.slug);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const toggleNarration = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    const fullText = [
      story.title,
      ...story.pages.map((p) => `${p.chapter}. ${p.text}`),
      `Pesan moral: ${story.moral}`,
    ].join('. ');
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = 'id-ID';
    utterance.rate = 0.94;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const currentPage = story.pages[pageIndex];

  return (
    <div className="reader-shell">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 20,
        }}
      >
        <Link href="/cerita" className="btn-secondary">
          <ArrowLeft size={16} /> Kembali ke Daftar Cerita
        </Link>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => toggleBookmark(story.slug)}
          >
            <Heart size={16} fill={bookmarked ? 'currentColor' : 'none'} />
            {bookmarked ? 'Tersimpan' : 'Simpan'}
          </button>
          <button
            type="button"
            className={isRead ? 'btn-secondary' : 'btn-primary'}
            onClick={() => markRead(story.slug)}
          >
            <CheckCircle2 size={16} />
            {isRead ? 'Sudah Dibaca' : 'Tandai Selesai (+50 XP)'}
          </button>
        </div>
      </div>

      <article className="parchment-panel reader-paper">
        <div className="reader-cover">
          <img src={story.cover} alt={story.title} />
        </div>

        <div style={{ textAlign: 'center' }}>
          <div className="ornament-divider">◆</div>
          <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.9rem)', marginBottom: 12 }}>
            {story.title}
          </h1>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              justifyContent: 'center',
              color: '#6b4f34',
              fontSize: '0.92rem',
              fontWeight: 600,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={14} /> {story.village}, {story.district}
            </span>
            <span>•</span>
            <span>{story.category}</span>
            <span>•</span>
            <span>{story.readMinutes} Menit</span>
          </div>

          <div className="mode-tabs" role="tablist" aria-label="Mode membaca cerita">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'baca'}
              className={`mode-tab ${mode === 'baca' ? 'active' : ''}`}
              onClick={() => {
                stopSpeech();
                setMode('baca');
              }}
            >
              <BookOpen size={15} /> Baca
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'bergambar'}
              className={`mode-tab ${mode === 'bergambar' ? 'active' : ''}`}
              onClick={() => {
                stopSpeech();
                setMode('bergambar');
              }}
            >
              <ImageIcon size={15} /> Bergambar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'audio'}
              className={`mode-tab ${mode === 'audio' ? 'active' : ''}`}
              onClick={() => setMode('audio')}
            >
              <Headphones size={15} /> Narasi Audio
            </button>
          </div>
        </div>

        {mode === 'baca' && (
          <div className="reader-prose">
            {story.pages.map((p) => (
              <section key={p.chapter} style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: '1.35rem', marginBottom: 10, color: '#172e20' }}>
                  {p.chapter}
                </h2>
                <p>{p.text}</p>
              </section>
            ))}
          </div>
        )}

        {mode === 'bergambar' && (
          <div className="flipbook-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
                fontSize: '0.84rem',
                fontWeight: 700,
                color: '#795739',
              }}
            >
              <span>
                Halaman {pageIndex + 1} dari {story.pages.length}
              </span>
              <span>{currentPage.chapter}</span>
            </div>

            <div className="reader-cover" style={{ marginBottom: 16 }}>
              <img src={story.cover} alt={currentPage.caption} />
            </div>

            <p style={{ fontSize: '0.88rem', fontStyle: 'italic', color: '#795739', marginBottom: 14 }}>
              {currentPage.caption}
            </p>
            <p style={{ fontSize: '1.1rem', lineHeight: 1.85, color: '#352c21' }}>
              {currentPage.text}
            </p>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 24,
                paddingTop: 16,
                borderTop: '1px solid rgba(121, 87, 57, 0.25)',
              }}
            >
              <button
                type="button"
                className="btn-secondary"
                style={{ color: '#172e20', borderColor: 'rgba(121,87,57,0.4)' }}
                disabled={pageIndex === 0}
                onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft size={16} /> Sebelumnya
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={pageIndex === story.pages.length - 1}
                onClick={() => setPageIndex((i) => Math.min(story.pages.length - 1, i + 1))}
              >
                Berikutnya <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {mode === 'audio' && (
          <div className="flipbook-card" style={{ textAlign: 'center' }}>
            <Volume2 size={38} color="#354d28" style={{ margin: '0 auto 12px' }} />
            <h2 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Narasi Suara Cerita</h2>
            <p style={{ color: '#5c4b37', maxWidth: 460, margin: '0 auto 20px' }}>
              Dengarkan kisah ini dibacakan dengan suara bahasa Indonesia langsung dari peramban Anda.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={toggleNarration}
            >
              {isSpeaking ? <Square size={16} /> : <Headphones size={16} />}
              {isSpeaking ? 'Hentikan Narasi' : 'Putar Narasi Cerita'}
            </button>
          </div>
        )}

        <div className="moral-box">
          <Lightbulb size={22} color="#c99746" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <h3 style={{ fontSize: '1.15rem', marginBottom: 4 }}>Pesan Moral</h3>
            <p style={{ color: '#4d3e2d', fontSize: '0.98rem' }}>{story.moral}</p>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link href="/kuis" className="btn-primary">
            Uji Pemahaman di Kuis <ArrowRight size={16} />
          </Link>
        </div>
      </article>
    </div>
  );
}
