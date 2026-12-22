import type { Metadata } from 'next';
import { Figtree, Young_Serif } from 'next/font/google';
import './globals.css';
import { MoodProvider } from '@/context/MoodContext';
import SiteNav from '@/components/SiteNav';

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-figtree',
  display: 'swap',
});

const youngSerif = Young_Serif({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-young-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Rimba Enggang — Jejak Sanggau',
  description:
    'Pengalaman interaktif hutan Kalimantan dengan parallax Three.js, burung enggang yang mengepakkan sayap, cuaca & waktu lokal real-time, serta jelajah cerita rakyat Kabupaten Sanggau.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${figtree.variable} ${youngSerif.variable}`} suppressHydrationWarning>
      <body>
        <MoodProvider>
          <SiteNav />
          {children}
        </MoodProvider>
      </body>
    </html>
  );
}
