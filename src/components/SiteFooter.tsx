import React from 'react';
import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <strong className="font-serif-display" style={{ fontSize: '1.1rem', color: 'var(--tinta)' }}>
            Rimba Enggang · Jejak Sanggau
          </strong>
          <p style={{ marginTop: 4 }}>
            Cerita rakyat dan lokasi pada versi ini merupakan konten ilustrasi awal sebelum validasi data daerah.
          </p>
        </div>
        <div className="footer-links">
          <Link href="/">Beranda</Link>
          <Link href="/peta">Peta</Link>
          <Link href="/cerita">Cerita</Link>
          <Link href="/kuis">Kuis</Link>
          <Link href="/ekspedisi">Ekspedisi</Link>
        </div>
      </div>
    </footer>
  );
}
