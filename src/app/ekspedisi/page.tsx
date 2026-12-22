'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Compass, Heart, Lock, Sparkles, Star, X } from 'lucide-react';
import { EXPEDITION_STOPS, QUIZ_QUESTIONS, type ExpeditionStop } from '@/data/folklore';
import { useExplorerState } from '@/hooks/useExplorerState';
import SiteFooter from '@/components/SiteFooter';

export default function EkspedisiPage() {
  const { state, completeExpeditionStop } = useExplorerState();
  const [hearts, setHearts] = useState(3);
  const [activeStop, setActiveStop] = useState<ExpeditionStop | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const unlockedCount = Math.min(EXPEDITION_STOPS.length, state.completedStops.length + 1);

  const activeQuestion = useMemo(() => {
    if (!activeStop) return null;
    return QUIZ_QUESTIONS.find((q) => q.id === activeStop.questionId) ?? null;
  }, [activeStop]);

  const currentBirdStop =
    EXPEDITION_STOPS[Math.min(state.completedStops.length, EXPEDITION_STOPS.length - 1)];

  const handleAnswer = (optionIdx: number) => {
    if (!activeStop || !activeQuestion) return;
    if (optionIdx === activeQuestion.correctIndex) {
      completeExpeditionStop(activeStop.id, activeStop.xpReward);
      setFeedback({
        ok: true,
        text: `Berhasil! Artefak "${activeStop.artifact}" diraih (+${activeStop.xpReward} XP).`,
      });
    } else {
      setHearts((h) => Math.max(0, h - 1));
      setFeedback({
        ok: false,
        text: 'Jawaban belum tepat. Coba lagi atau baca ceritanya terlebih dahulu!',
      });
    }
  };

  return (
    <>
      <main className="subpage-shell">
        <div className="subpage-header">
          <span className="eyebrow-label">
            <span className="eyebrow-line" />
            Permainan Petualangan
          </span>
          <h1>Ekspedisi Sang Enggang</h1>
          <p>
            Terbang melintasi jalur legenda Kabupaten Sanggau. Selesaikan tantangan di setiap pos untuk membuka lokasi berikutnya dan mengumpulkan seluruh artefak rimba.
          </p>
        </div>

        <div className="hud-bar">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div className="hud-pill" aria-label={`Nyawa tersisa ${hearts}`}>
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  size={17}
                  color={i < hearts ? '#e05a47' : '#8a8f98'}
                  fill={i < hearts ? '#e05a47' : 'none'}
                />
              ))}
            </div>
            <div className="hud-pill">
              <Star size={16} color="#f2a20c" />
              <span>{state.xp} XP</span>
            </div>
            <div className="hud-pill">
              <Award size={16} color="#6ee7a0" />
              <span>
                {state.completedStops.length} / {EXPEDITION_STOPS.length} Pos Selesai
              </span>
            </div>
          </div>

          {hearts === 0 && (
            <button type="button" className="btn-gold" onClick={() => setHearts(3)}>
              Pulihkan Energi
            </button>
          )}
        </div>

        <div className="expedition-map">
          <svg
            viewBox="0 0 100 62"
            style={{ width: '100%', height: 'auto', minHeight: 340, display: 'block' }}
            role="img"
            aria-label="Peta perjalanan Ekspedisi Sang Enggang"
          >
            {/* Dashed trail path connecting stops */}
            <polyline
              fill="none"
              stroke="#795739"
              strokeWidth="0.65"
              strokeDasharray="1.8 1.4"
              points={EXPEDITION_STOPS.map((s) => `${s.pos.x},${s.pos.y * 0.62}`).join(' ')}
            />

            {/* Decorative hills & trees */}
            <g fill="#536b39" opacity="0.28">
              <circle cx="24" cy="18" r="3" />
              <circle cx="27" cy="20" r="2.2" />
              <circle cx="72" cy="36" r="3.4" />
              <circle cx="76" cy="38" r="2.5" />
              <circle cx="14" cy="14" r="2.6" />
              <circle cx="58" cy="12" r="2.8" />
            </g>

            {/* Stops */}
            {EXPEDITION_STOPS.map((stop, idx) => {
              const completed = state.completedStops.includes(stop.id);
              const unlocked = idx < unlockedCount;
              const cy = stop.pos.y * 0.62;
              return (
                <g
                  key={stop.id}
                  transform={`translate(${stop.pos.x}, ${cy})`}
                  style={{ cursor: unlocked ? 'pointer' : 'not-allowed' }}
                  onClick={() => {
                    if (!unlocked) return;
                    setActiveStop(stop);
                    setFeedback(null);
                  }}
                >
                  <circle
                    r="3.8"
                    fill={completed ? '#356b44' : unlocked ? '#f2a20c' : '#a89f8d'}
                    stroke="#fcf6e9"
                    strokeWidth="0.7"
                  />
                  {unlocked && !completed && (
                    <circle
                      r="5.2"
                      fill="none"
                      stroke="#f2a20c"
                      strokeWidth="0.4"
                      strokeDasharray="1 0.8"
                    />
                  )}
                  <text
                    y="0.95"
                    textAnchor="middle"
                    fontSize="2.7"
                    fontWeight="700"
                    fill="#fcf6e9"
                  >
                    {completed ? '✓' : stop.order}
                  </text>
                  <rect
                    x="-11"
                    y="5"
                    width="22"
                    height="4.4"
                    rx="1.6"
                    fill="#fcf6e9"
                    stroke="rgba(121,87,57,0.4)"
                    strokeWidth="0.25"
                  />
                  <text
                    y="8"
                    textAnchor="middle"
                    fontSize="2.05"
                    fontWeight="700"
                    fill="#172e20"
                  >
                    {stop.district}
                  </text>
                </g>
              );
            })}

            {/* Current Hornbill marker */}
            <g
              transform={`translate(${currentBirdStop.pos.x}, ${currentBirdStop.pos.y * 0.62 - 6.8})`}
              style={{ transition: 'transform 0.6s ease', pointerEvents: 'none' }}
            >
              <circle r="3.4" fill="#172e20" stroke="#f2a20c" strokeWidth="0.5" />
              <text y="1.1" textAnchor="middle" fontSize="3">
                ✦
              </text>
            </g>
          </svg>
        </div>

        {/* Active challenge modal/panel */}
        {activeStop && activeQuestion && (
          <div className="parchment-panel" style={{ marginTop: 24, padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#795739', letterSpacing: '0.1em' }}>
                  POS {activeStop.order} · {activeStop.district.toUpperCase()}
                </div>
                <h2 style={{ fontSize: '1.6rem' }}>{activeStop.title}</h2>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ color: '#172e20', borderColor: 'rgba(121,87,57,0.35)' }}
                onClick={() => setActiveStop(null)}
                aria-label="Tutup tantangan"
              >
                <X size={16} /> Tutup
              </button>
            </div>

            <p style={{ margin: '16px 0', fontSize: '1.08rem', color: '#352c21', fontWeight: 600 }}>
              {activeQuestion.prompt}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              {activeQuestion.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  className="btn-secondary"
                  style={{
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    color: '#172e20',
                    background: '#fcf6e9',
                    borderColor: 'rgba(121,87,57,0.35)',
                    padding: '12px 16px',
                  }}
                  onClick={() => handleAnswer(idx)}
                >
                  {opt}
                </button>
              ))}
            </div>

            {feedback && (
              <div
                style={{
                  marginTop: 16,
                  padding: 14,
                  borderRadius: 12,
                  background: feedback.ok ? 'rgba(53, 107, 68, 0.14)' : 'rgba(200, 54, 29, 0.12)',
                  color: feedback.ok ? '#173e24' : '#7a2315',
                  fontWeight: 600,
                }}
              >
                {feedback.text}
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <Link
                href={`/cerita/${activeStop.storySlug}`}
                style={{ fontSize: '0.88rem', fontWeight: 700, color: '#354d28', textDecoration: 'underline' }}
              >
                Butuh petunjuk? Baca kisahnya terlebih dahulu →
              </Link>
            </div>
          </div>
        )}

        {/* Artifact / Badge Shelf */}
        <section style={{ marginTop: 36 }}>
          <h2 style={{ fontSize: '1.65rem', marginBottom: 6 }}>
            <Sparkles size={20} color="#f2a20c" style={{ verticalAlign: 'middle', marginRight: 8 }} />
            Koleksi Artefak Rimba
          </h2>
          <p style={{ color: 'var(--muted-ink)', fontSize: '0.94rem' }}>
            Buka setiap artefak dengan menyelesaikan tantangan di pos terkait.
          </p>

          <div className="badge-shelf">
            {EXPEDITION_STOPS.map((stop) => {
              const earned = state.completedStops.includes(stop.id);
              return (
                <div key={stop.id} className={`artifact-card ${earned ? '' : 'locked'}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {earned ? (
                      <CheckCircle2 size={20} color="#5ec985" />
                    ) : (
                      <Lock size={18} color="#9cb0c5" />
                    )}
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--gold)' }}>
                      +{stop.xpReward} XP
                    </span>
                  </div>
                  <strong style={{ fontSize: '0.98rem' }}>{stop.artifact}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted-ink)' }}>
                    {stop.district} · Pos {stop.order}
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 28 }}>
            <button
              type="button"
              className="btn-gold"
              onClick={() => {
                setActiveStop(currentBirdStop);
                setFeedback(null);
              }}
            >
              <Compass size={17} />
              Lanjutkan Petualangan
            </button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
