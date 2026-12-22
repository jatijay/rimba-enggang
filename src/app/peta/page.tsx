'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, MapPin, Minus, Plus, RotateCcw, Search } from 'lucide-react';
import { CATEGORIES, DISTRICTS, STORIES, type FolkloreStory, type StoryCategory } from '@/data/folklore';
import SiteFooter from '@/components/SiteFooter';

const CATEGORY_COLORS: Record<StoryCategory, string> = {
  Legenda: '#c87537',
  Dongeng: '#2c6f91',
  Mitos: '#694e91',
  Fabel: '#356b44',
};

export default function PetaPage() {
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Semua');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [query, setQuery] = useState('');
  const [zoom, setZoom] = useState(1);
  const [activeStory, setActiveStory] = useState<FolkloreStory>(STORIES[0]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STORIES.filter((story) => {
      if (selectedDistrict !== 'Semua' && story.district !== selectedDistrict) return false;
      if (selectedCategory !== 'Semua' && story.category !== selectedCategory) return false;
      if (
        q &&
        !story.title.toLowerCase().includes(q) &&
        !story.village.toLowerCase().includes(q) &&
        !story.district.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedDistrict, selectedCategory, query]);

  return (
    <>
      <main className="subpage-shell">
        <div className="subpage-header">
          <span className="eyebrow-label">
            <span className="eyebrow-line" />
            Peta Interaktif
          </span>
          <h1>Peta Cerita Rakyat Sanggau</h1>
          <p>
            Jelajahi sebaran legenda, dongeng, mitos, dan fabel di sepanjang aliran Sungai Kapuas. Pilih penanda pada peta perkamen untuk membuka pratinjau cerita.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 20,
            alignItems: 'center',
          }}
        >
          <div className="search-input-wrap" style={{ minWidth: 230, flex: '1 1 240px', maxWidth: 340 }}>
            <Search size={16} />
            <input
              type="text"
              className="theme-input"
              placeholder="Cari desa, kecamatan, atau judul..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="theme-select"
            style={{ width: 'auto', minWidth: 160 }}
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            aria-label="Filter kecamatan"
          >
            <option value="Semua">Semua Kecamatan</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            className="theme-select"
            style={{ width: 'auto', minWidth: 155 }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter jenis cerita"
          >
            <option value="Semua">Semua Jenis</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="map-frame-grid">
          <div className="map-canvas-box">
            {/* Compass rose */}
            <svg className="map-compass" viewBox="0 0 80 80" fill="none" aria-hidden="true">
              <circle cx="40" cy="40" r="34" stroke="#795739" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="40" cy="40" r="26" stroke="#795739" strokeWidth="1" />
              <path d="M40 8L46 34L72 40L46 46L40 72L34 46L8 40L34 34Z" fill="#c99746" fillOpacity="0.4" stroke="#795739" strokeWidth="1.2" />
              <path d="M40 10L44 36L40 40L36 36Z" fill="#172e20" />
              <text x="40" y="7" textAnchor="middle" fontSize="9" fill="#172e20" fontWeight="700">U</text>
            </svg>

            <svg
              viewBox="0 0 760 440"
              style={{
                width: '100%',
                height: '100%',
                minHeight: 460,
                display: 'block',
                transform: `scale(${zoom})`,
                transformOrigin: 'center center',
                transition: 'transform 0.35s ease',
              }}
              role="img"
              aria-label="Peta perkamen ilustratif Kabupaten Sanggau"
            >
              <defs>
                <radialGradient id="parchShade" cx="50%" cy="50%" r="70%">
                  <stop offset="0%" stopColor="#f8eed7" />
                  <stop offset="100%" stopColor="#dfcb9f" />
                </radialGradient>
              </defs>

              <rect width="760" height="440" fill="url(#parchShade)" />

              {/* Decorative topographic contour curves */}
              <g stroke="#b89d72" strokeOpacity="0.32" fill="none" strokeWidth="1.2">
                <path d="M40 110 C180 60, 290 140, 440 95 C560 60, 650 110, 730 85" />
                <path d="M20 200 C150 160, 290 250, 450 200 C590 160, 670 220, 745 190" />
                <path d="M35 345 C190 300, 320 390, 490 350 C610 320, 690 370, 740 340" />
              </g>

              {/* Stylized district silhouette */}
              <path
                d="M150 135 L235 55 L385 68 L470 105 L560 155 L645 215 L635 310 L510 385 L370 375 L230 335 L130 255 Z"
                fill="#e2d2ad"
                stroke="#795739"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />

              {/* Kapuas river */}
              <path
                d="M685 280 C625 250, 560 275, 495 305 C430 335, 360 295, 290 285 C225 275, 165 305, 85 335"
                fill="none"
                stroke="#4d858c"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M685 280 C625 250, 560 275, 495 305 C430 335, 360 295, 290 285 C225 275, 165 305, 85 335"
                fill="none"
                stroke="#b7e0e2"
                strokeWidth="2.2"
                strokeDasharray="10 8"
                strokeLinecap="round"
                opacity="0.85"
              />
              <text x="530" y="330" fontSize="13" fill="#2d5f66" fontStyle="italic" fontWeight="600">
                Sungai Kapuas
              </text>

              {/* Subtle illustrated mountain ridges */}
              <g stroke="#795739" strokeWidth="1.5" fill="#cbb994" opacity="0.65">
                <path d="M210 108 L230 78 L250 108" />
                <path d="M240 112 L258 88 L276 112" />
                <path d="M405 135 L425 108 L445 135" />
                <path d="M465 175 L482 152 L499 175" />
              </g>

              {/* Subtle tree clusters */}
              <g fill="#536b39" opacity="0.5">
                <circle cx="200" cy="215" r="7" />
                <circle cx="212" cy="220" r="6" />
                <circle cx="355" cy="235" r="8" />
                <circle cx="368" cy="242" r="6" />
                <circle cx="520" cy="210" r="7" />
                <circle cx="534" cy="216" r="5" />
                <circle cx="320" cy="340" r="7" />
                <circle cx="485" cy="355" r="6" />
              </g>

              {/* Story pins */}
              {filtered.map((story) => {
                const isSelected = activeStory.slug === story.slug;
                const color = CATEGORY_COLORS[story.category];
                return (
                  <g
                    key={story.slug}
                    transform={`translate(${story.mapPos.x}, ${story.mapPos.y})`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setActiveStory(story)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Pilih ${story.title} di ${story.district}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setActiveStory(story);
                    }}
                  >
                    {isSelected && (
                      <circle r="22" fill={color} opacity="0.25" />
                    )}
                    <circle
                      r={isSelected ? 13 : 10}
                      fill={color}
                      stroke="#fcf6e9"
                      strokeWidth="3"
                    />
                    <circle r="3.5" fill="#fcf6e9" />
                    <rect
                      x="-58"
                      y="17"
                      width="116"
                      height="21"
                      rx="10"
                      fill="#fcf6e9"
                      stroke="rgba(121,87,57,0.45)"
                      strokeWidth="1"
                    />
                    <text
                      y="31"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#172e20"
                    >
                      {story.district}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="map-controls" aria-label="Kontrol perbesaran peta">
              <button
                type="button"
                className="map-ctrl-btn"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                aria-label="Perbesar peta"
              >
                <Plus size={16} />
              </button>
              <button
                type="button"
                className="map-ctrl-btn"
                onClick={() => setZoom((z) => Math.max(0.9, Number((z - 0.15).toFixed(2))))}
                aria-label="Perkecil peta"
              >
                <Minus size={16} />
              </button>
              <button
                type="button"
                className="map-ctrl-btn"
                onClick={() => setZoom(1)}
                aria-label="Atur ulang tampilan peta"
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>

          <aside className="map-side-card" aria-live="polite">
            <div style={{ borderRadius: 14, overflow: 'hidden', aspectRatio: '16 / 10', marginBottom: 16 }}>
              <img
                src={activeStory.cover}
                alt={activeStory.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            <span
              className={`story-card-badge ${activeStory.category.toLowerCase()}`}
              style={{ position: 'static', display: 'inline-block', marginBottom: 10 }}
            >
              {activeStory.category}
            </span>

            <h2 style={{ fontSize: '1.55rem', marginBottom: 8 }}>{activeStory.title}</h2>

            <div className="story-card-meta" style={{ marginBottom: 12 }}>
              <MapPin size={14} />
              <span>
                {activeStory.village}, Kec. {activeStory.district}
              </span>
            </div>

            <p style={{ color: 'var(--muted-ink)', fontSize: '0.94rem', marginBottom: 18 }}>
              {activeStory.excerpt}
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Link href={`/cerita/${activeStory.slug}`} className="btn-gold">
                <BookOpen size={16} />
                Buka Buku Cerita
              </Link>
              <Link href="/kuis" className="btn-secondary">
                Kuis <ArrowRight size={15} />
              </Link>
            </div>

            <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-theme)' }}>
              <div className="filter-group-title">Legenda Penanda</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.84rem' }}>
                {CATEGORIES.map((cat) => (
                  <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: '50%',
                        background: CATEGORY_COLORS[cat],
                        display: 'inline-block',
                      }}
                    />
                    <span>{cat}</span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '0.76rem', color: 'var(--muted-ink)', marginTop: 12 }}>
                Menampilkan {filtered.length} dari {STORIES.length} lokasi ilustrasi.
              </p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
