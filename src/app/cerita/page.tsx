'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { CATEGORIES, DISTRICTS, STORIES } from '@/data/folklore';
import StoryCard from '@/components/StoryCard';
import { useExplorerState } from '@/hooks/useExplorerState';
import SiteFooter from '@/components/SiteFooter';

export default function CeritaCatalogPage() {
  const { state, toggleBookmark } = useExplorerState();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('Semua');
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'title' | 'shortest' | 'saved'>('title');

  const toggleDistrict = (d: string) => {
    setSelectedDistricts((prev) =>
      prev.includes(d) ? prev.filter((item) => item !== d) : [...prev, d]
    );
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = STORIES.filter((story) => {
      if (category !== 'Semua' && story.category !== category) return false;
      if (selectedDistricts.length > 0 && !selectedDistricts.includes(story.district)) return false;
      if (
        q &&
        !story.title.toLowerCase().includes(q) &&
        !story.excerpt.toLowerCase().includes(q) &&
        !story.village.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (sortBy === 'saved' && !state.bookmarks.includes(story.slug)) return false;
      return true;
    });

    if (sortBy === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'shortest') {
      return [...list].sort((a, b) => a.readMinutes - b.readMinutes);
    }
    return list;
  }, [query, category, selectedDistricts, sortBy, state.bookmarks]);

  return (
    <>
      <main className="subpage-shell">
        <div className="subpage-header">
          <span className="eyebrow-label">
            <span className="eyebrow-line" />
            Pustaka Cerita Rakyat
          </span>
          <h1>Daftar Cerita Rakyat</h1>
          <p>
            Temukan legenda, dongeng, mitos, dan fabel dari desa-desa di Kabupaten Sanggau. Simpan cerita favorit dan lacak kisah yang telah selesai dibaca.
          </p>
        </div>

        <div className="catalog-layout">
          <aside className="catalog-sidebar" aria-label="Filter cerita rakyat">
            <div className="filter-group">
              <div className="filter-group-title">Cari Cerita</div>
              <div className="search-input-wrap">
                <Search size={16} />
                <input
                  type="text"
                  className="theme-input"
                  placeholder="Judul atau desa..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-group-title">Jenis Cerita</div>
              <div className="filter-chip-list">
                {['Semua', ...CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-radio-btn ${category === cat ? 'active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    <span>{cat}</span>
                    <span style={{ fontSize: '0.78rem', opacity: 0.75 }}>
                      {cat === 'Semua'
                        ? STORIES.length
                        : STORIES.filter((s) => s.category === cat).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-group-title">Daerah / Kecamatan</div>
              {DISTRICTS.map((district) => (
                <label key={district} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={selectedDistricts.includes(district)}
                    onChange={() => toggleDistrict(district)}
                  />
                  <span>{district}</span>
                </label>
              ))}
              {selectedDistricts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedDistricts([])}
                  style={{
                    marginTop: 8,
                    background: 'none',
                    border: 'none',
                    color: 'var(--paruh)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Hapus filter daerah
                </button>
              )}
            </div>
          </aside>

          <div>
            <div className="catalog-toolbar">
              <p style={{ color: 'var(--muted-ink)', fontSize: '0.92rem' }}>
                Menampilkan <strong style={{ color: 'var(--tinta)' }}>{results.length}</strong> dari{' '}
                {STORIES.length} cerita
                {state.readStories.length > 0 ? ` · ${state.readStories.length} dibaca` : ''}
              </p>

              <select
                className="theme-select"
                style={{ width: 'auto', minWidth: 185 }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'title' | 'shortest' | 'saved')}
                aria-label="Urutkan cerita"
              >
                <option value="title">Urutkan: Judul (A–Z)</option>
                <option value="shortest">Urutkan: Durasi Singkat</option>
                <option value="saved">Hanya Tersimpan ({state.bookmarks.length})</option>
              </select>
            </div>

            {results.length === 0 ? (
              <div className="quiz-panel" style={{ textAlign: 'center', padding: 48 }}>
                <h3 style={{ fontSize: '1.4rem', marginBottom: 8 }}>Cerita belum ditemukan</h3>
                <p style={{ color: 'var(--muted-ink)' }}>
                  Coba ubah kata kunci pencarian atau longgarkan filter daerah dan kategori.
                </p>
              </div>
            ) : (
              <div className="story-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))' }}>
                {results.map((story) => (
                  <StoryCard
                    key={story.slug}
                    story={story}
                    bookmarked={state.bookmarks.includes(story.slug)}
                    isRead={state.readStories.includes(story.slug)}
                    onToggleBookmark={toggleBookmark}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
