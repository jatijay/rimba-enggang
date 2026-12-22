'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Compass, Home, Map, Sparkles, Trophy, CloudSun, CloudMoon, CloudRain } from 'lucide-react';
import { useMood } from '@/context/MoodContext';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda', icon: Home },
  { href: '/peta', label: 'Peta', icon: Map },
  { href: '/cerita', label: 'Cerita', icon: BookOpen },
  { href: '/kuis', label: 'Kuis', icon: Trophy },
  { href: '/ekspedisi', label: 'Ekspedisi', icon: Compass },
];

export default function SiteNav() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { malam, hujan, localTimeText, weather, toggleMalam } = useMood();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      <header className={`site-header ${isHome ? '' : 'site-header--bar'}`}>
        <Link href="/" className="brand-pill" aria-label="Rimba Enggang — Jejak Sanggau">
          <svg
            width="22"
            height="22"
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M20 3L36 20L20 37L4 20Z" />
            <path d="M20 9V31M11 18L20 26L29 18M14 13L20 19L26 13" />
          </svg>
          <span>Jejak Sanggau</span>
        </Link>

        <nav className="nav-pills" aria-label="Navigasi utama">
          {NAV_ITEMS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`nav-pill-link ${isActive(href) ? 'active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {!isHome && (
          <button
            type="button"
            className="nav-weather-mini"
            onClick={toggleMalam}
            title="Klik untuk mengganti suasana pagi / malam"
          >
            {hujan ? (
              <CloudRain size={15} />
            ) : malam ? (
              <CloudMoon size={15} />
            ) : (
              <CloudSun size={15} />
            )}
            <span>
              {weather.locationName} · {localTimeText}
              {weather.temperature !== null ? ` · ${weather.temperature}°C` : ''}
            </span>
            <Sparkles size={12} />
          </button>
        )}
      </header>

      <nav className="mobile-bottom-nav" aria-label="Navigasi seluler">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`mobile-nav-item ${isActive(href) ? 'active' : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
