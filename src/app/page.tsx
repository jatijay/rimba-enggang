import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Compass, Map, Trophy } from 'lucide-react';
import RimbaEnggangHero from '@/components/RimbaEnggangHero';
import HomeStorySection from '@/components/HomeStorySection';
import SiteFooter from '@/components/SiteFooter';

export default function HomePage() {
  return (
    <main>
      <RimbaEnggangHero />

      <section className="cerita-intro" id="cerita">
        <div className="cerita-intro-grid">
          <div>
            <span className="eyebrow-label">
              <span className="eyebrow-line" />
              Warisan Rimba Kalimantan
            </span>
            <h2>Si petani hutan</h2>
            <p className="intro-lead">
              Enggang memakan buah, terutama ara, lalu menjatuhkan bijinya jauh dari pohon induk. Dari situlah hutan menanam dirinya kembali.
            </p>
            <p>
              Bagi banyak masyarakat Dayak di Kabupaten Sanggau, burung ini lambang keluhuran. Menjaganya berarti menjaga rumahnya sekaligus merawat cerita yang hidup di bawah tajuk hutan.
            </p>

            <div className="intro-stats">
              <div>
                <div className="intro-stat-value">6+</div>
                <div className="intro-stat-label">Kisah ilustrasi pilihan</div>
              </div>
              <div>
                <div className="intro-stat-value">6</div>
                <div className="intro-stat-label">Kecamatan di peta</div>
              </div>
              <div>
                <div className="intro-stat-value">10</div>
                <div className="intro-stat-label">Soal kuis & ekspedisi</div>
              </div>
            </div>
          </div>

          <div className="intro-image-frame">
            <img
              src="/images/story-enggang.jpg"
              alt="Ilustrasi burung enggang terbang di atas kabut hutan Kalimantan"
            />
          </div>
        </div>
      </section>

      <HomeStorySection />

      <section className="page-section" style={{ paddingTop: 12 }}>
        <div className="section-header-row">
          <div>
            <span className="eyebrow-label">
              <span className="eyebrow-line" />
              Petualangan Interaktif
            </span>
            <h2>Ikuti jejak sang enggang</h2>
          </div>
        </div>

        <div className="portal-grid">
          <div className="portal-card">
            <div className="portal-icon">
              <Map size={24} />
            </div>
            <h3>Peta Cerita Rakyat</h3>
            <p>
              Telusuri peta bergaya perkamen Kabupaten Sanggau, perbesar aliran Sungai Kapuas, dan buka kisah dari tiap kecamatan.
            </p>
            <Link href="/peta" className="story-detail-link">
              Buka peta <ArrowRight size={15} />
            </Link>
          </div>

          <div className="portal-card">
            <div className="portal-icon">
              <Trophy size={24} />
            </div>
            <h3>Kuis Cerita Rakyat</h3>
            <p>
              Uji pemahaman mengenai tokoh, latar, nilai moral, dan kearifan lokal lengkap dengan pewaktu, pembahasan, dan skor langsung.
            </p>
            <Link href="/kuis" className="story-detail-link">
              Mulai kuis <ArrowRight size={15} />
            </Link>
          </div>

          <div className="portal-card">
            <div className="portal-icon">
              <Compass size={24} />
            </div>
            <h3>Ekspedisi Sang Enggang</h3>
            <p>
              Terbang dari pos ke pos di jalur legenda, jawab tantangan di tiap titik, dan kumpulkan artefak virtual serta XP penjelajah.
            </p>
            <Link href="/ekspedisi" className="story-detail-link">
              Mulai ekspedisi <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <div style={{ marginTop: 48, textAlign: 'center' }}>
          <Link href="/cerita" className="btn-primary">
            <BookOpen size={17} />
            Jelajahi Buku Cerita Digital
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
