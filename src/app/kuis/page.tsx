'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Quote,
  RotateCcw,
  Star,
  Trophy,
  User,
} from 'lucide-react';
import { LEADERBOARD_SAMPLE, QUIZ_QUESTIONS } from '@/data/folklore';
import { useExplorerState } from '@/hooks/useExplorerState';
import SiteFooter from '@/components/SiteFooter';

const QUIZ_CATEGORIES = [
  'Semua',
  'Isi Cerita',
  'Tokoh',
  'Latar',
  'Nilai Moral',
  'Kearifan',
  'Mitos',
  'Fabel',
] as const;

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export default function KuisPage() {
  const { state, recordQuizScore } = useExplorerState();
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(600);

  const questions = useMemo(() => {
    if (selectedCategory === 'Semua') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.category === selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished]);

  const currentQuestion = questions[Math.min(index, Math.max(0, questions.length - 1))];
  const chosenOption = currentQuestion ? answers[currentQuestion.id] : undefined;

  const correctCount = useMemo(
    () => questions.filter((q) => answers[q.id] === q.correctIndex).length,
    [questions, answers]
  );

  const scoreValue = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const resetQuiz = (nextCategory = selectedCategory) => {
    setSelectedCategory(nextCategory);
    setIndex(0);
    setAnswers({});
    setFinished(false);
    setSecondsLeft(600);
  };

  const handleFinish = () => {
    setFinished(true);
    recordQuizScore(scoreValue);
  };

  const progressPct =
    questions.length > 0 ? Math.round(((index + 1) / questions.length) * 100) : 0;

  return (
    <>
      <main className="subpage-shell">
        <div className="subpage-header">
          <span className="eyebrow-label">
            <span className="eyebrow-line" />
            Uji Pemahaman
          </span>
          <h1>Kuis Cerita Rakyat Sanggau</h1>
          <p>
            Jawab pertanyaan seputar tokoh, latar, nilai moral, dan kearifan hutan Kalimantan. Skor terbaik dan XP penjelajah tersimpan otomatis di peramban Anda.
          </p>
        </div>

        <div className="quiz-grid">
          {/* LEFT SIDEBAR: Categories */}
          <aside className="quiz-panel" aria-label="Kategori kuis">
            <div className="filter-group-title">Kategori Soal</div>
            <div className="filter-chip-list">
              {QUIZ_CATEGORIES.map((cat) => {
                const count =
                  cat === 'Semua'
                    ? QUIZ_QUESTIONS.length
                    : QUIZ_QUESTIONS.filter((q) => q.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-radio-btn ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => resetQuiz(cat)}
                  >
                    <span>{cat}</span>
                    <span style={{ fontSize: '0.78rem', opacity: 0.72 }}>{count}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* CENTER: Active Question Card */}
          <section className="quiz-panel" aria-live="polite">
            {finished ? (
              <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                <Trophy size={48} color="#f2a20c" style={{ margin: '0 auto 14px' }} />
                <h2 style={{ fontSize: '2rem', marginBottom: 8 }}>Kuis Selesai!</h2>
                <p style={{ color: 'var(--muted-ink)', marginBottom: 20 }}>
                  Anda menjawab benar <strong>{correctCount}</strong> dari{' '}
                  <strong>{questions.length}</strong> pertanyaan.
                </p>
                <div
                  style={{
                    fontFamily: 'var(--font-young-serif), Georgia, serif',
                    fontSize: '3.6rem',
                    color: 'var(--paruh)',
                    lineHeight: 1,
                    marginBottom: 24,
                  }}
                >
                  {scoreValue} / 100
                </div>
                <button type="button" className="btn-gold" onClick={() => resetQuiz()}>
                  <RotateCcw size={16} /> Ulangi Kuis
                </button>
              </div>
            ) : currentQuestion ? (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 12,
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    color: 'var(--muted-ink)',
                  }}
                >
                  <span>
                    Soal {index + 1} / {questions.length} ·{' '}
                    <span style={{ color: 'var(--gold)' }}>{currentQuestion.category}</span>
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      color: secondsLeft < 60 ? '#f87171' : 'var(--tinta)',
                    }}
                  >
                    <Clock size={14} /> {formatTimer(secondsLeft)}
                  </span>
                </div>

                <div className="progress-track" style={{ marginBottom: 24 }}>
                  <div className="progress-fill" style={{ width: `${progressPct}%` }} />
                </div>

                <h2 style={{ fontSize: 'clamp(1.3rem, 2.3vw, 1.7rem)', marginBottom: 22 }}>
                  {currentQuestion.prompt}
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {currentQuestion.options.map((opt, optIdx) => {
                    const isPicked = chosenOption === optIdx;
                    const isCorrect = optIdx === currentQuestion.correctIndex;
                    let cls = 'quiz-option';
                    if (chosenOption !== undefined) {
                      if (isCorrect) cls += ' correct';
                      else if (isPicked) cls += ' wrong';
                    } else if (isPicked) {
                      cls += ' selected';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={cls}
                        onClick={() => {
                          if (chosenOption !== undefined) return;
                          setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }));
                        }}
                      >
                        <span className="quiz-option-letter">{LETTERS[optIdx]}</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {chosenOption !== undefined && (
                  <div
                    style={{
                      marginTop: 20,
                      padding: 16,
                      borderRadius: 14,
                      background: 'var(--accent-bg)',
                      border: '1px solid var(--border-theme)',
                      display: 'flex',
                      gap: 10,
                      alignItems: 'flex-start',
                    }}
                  >
                    <CheckCircle2
                      size={18}
                      color={chosenOption === currentQuestion.correctIndex ? '#4ade80' : '#f2a20c'}
                      style={{ flexShrink: 0, marginTop: 3 }}
                    />
                    <div style={{ fontSize: '0.9rem' }}>
                      <strong>
                        {chosenOption === currentQuestion.correctIndex
                          ? 'Tepat sekali!'
                          : 'Belum tepat — simak penjelasannya:'}
                      </strong>
                      <p style={{ color: 'var(--muted-ink)', marginTop: 4 }}>
                        {currentQuestion.explanation}
                      </p>
                    </div>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginTop: 26,
                    paddingTop: 18,
                    borderTop: '1px solid var(--border-theme)',
                  }}
                >
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={index === 0}
                    onClick={() => setIndex((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft size={16} /> Sebelumnya
                  </button>

                  {index < questions.length - 1 ? (
                    <button
                      type="button"
                      className="btn-gold"
                      onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                    >
                      Lanjut <ArrowRight size={16} />
                    </button>
                  ) : (
                    <button type="button" className="btn-gold" onClick={handleFinish}>
                      Selesai & Lihat Skor <Award size={16} />
                    </button>
                  )}
                </div>
              </>
            ) : null}
          </section>

          {/* RIGHT SIDEBAR: Profile, Score, Leaderboard & Quote */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="quiz-panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'rgba(242, 162, 12, 0.18)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--paruh)',
                  }}
                >
                  <User size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>Penjelajah Rimba</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--muted-ink)' }}>
                    {state.xp} XP terkumpul
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.84rem',
                  marginBottom: 6,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Star size={14} color="#f2a20c" /> Skor Sementara
                </span>
                <strong>{scoreValue} / 100</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${scoreValue}%` }} />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted-ink)', marginTop: 10 }}>
                Skor terbaik: {state.bestQuizScore} / 100
              </div>
            </div>

            <div className="quiz-panel">
              <div className="filter-group-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Trophy size={14} /> Peringkat Contoh
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {LEADERBOARD_SAMPLE.map((entry, idx) => (
                  <div
                    key={entry.name}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.86rem',
                    }}
                  >
                    <span>
                      <strong>{idx + 1}.</strong> {entry.name}
                    </span>
                    <span style={{ color: 'var(--gold)', fontWeight: 600 }}>{entry.xp} XP</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="quiz-panel">
              <Quote size={18} color="#c99746" style={{ marginBottom: 8 }} />
              <p style={{ fontSize: '0.88rem', fontStyle: 'italic', color: 'var(--muted-ink)' }}>
                &ldquo;Merawat kisah daerah berarti menjaga jejak kearifan leluhur untuk generasi berikutnya.&rdquo;
              </p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
