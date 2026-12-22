'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface WeatherInfo {
  malam: boolean;
  hujan: boolean;
  thunderstorm: boolean;
  cloudCover: number; // 0..1
  weatherCode: number | null;
  weatherLabel: string;
  temperature: number | null;
  locationName: string;
  locationSource: 'geolocation' | 'ip' | 'default' | 'clock';
  sunrise: string | null;
  sunset: string | null;
  lastUpdated: string | null;
}

interface MoodContextValue {
  malam: boolean;
  hujan: boolean;
  thunderstorm: boolean;
  cloudCover: number;
  isLiveMode: boolean;
  isLoading: boolean;
  localTimeText: string;
  weather: WeatherInfo;
  toggleMalam: () => void;
  toggleHujan: () => void;
  syncLiveWeather: () => Promise<void>;
}

const TEMA: Record<string, { awan: string; tinta: string; halo: string; surface: string; surfaceSoft: string; border: string; muted: string; accentBg: string }> = {
  '00': {
    awan: '#eef2ea',
    tinta: '#0f2a24',
    halo: '#f4ddb0aa',
    surface: '#f8f5ec',
    surfaceSoft: '#e4ebe0',
    border: 'rgba(15, 42, 36, 0.14)',
    muted: '#3f5a51',
    accentBg: 'rgba(15, 42, 36, 0.06)',
  },
  '01': {
    awan: '#c3cfcb',
    tinta: '#0f2a24',
    halo: '#dfe8e4aa',
    surface: '#d8e2df',
    surfaceSoft: '#b4c3be',
    border: 'rgba(15, 42, 36, 0.18)',
    muted: '#314942',
    accentBg: 'rgba(15, 42, 36, 0.08)',
  },
  '10': {
    awan: '#14263f',
    tinta: '#e8eef6',
    halo: '#0a1428cc',
    surface: '#1b3150',
    surfaceSoft: '#0f1e33',
    border: 'rgba(232, 238, 246, 0.14)',
    muted: '#a9bdd6',
    accentBg: 'rgba(232, 238, 246, 0.07)',
  },
  '11': {
    awan: '#111d2e',
    tinta: '#e3ebf2',
    halo: '#060d18cc',
    surface: '#17273d',
    surfaceSoft: '#0c1522',
    border: 'rgba(227, 235, 242, 0.13)',
    muted: '#9cb0c5',
    accentBg: 'rgba(227, 235, 242, 0.07)',
  },
};

function interpretWmoCode(code: number): { label: string; isRain: boolean; isThunder: boolean } {
  if (code === 0) return { label: 'Cerah', isRain: false, isThunder: false };
  if (code === 1) return { label: 'Cerah berawan', isRain: false, isThunder: false };
  if (code === 2) return { label: 'Berawan sebagian', isRain: false, isThunder: false };
  if (code === 3) return { label: 'Mendung', isRain: false, isThunder: false };
  if (code === 45 || code === 48) return { label: 'Berkabut', isRain: false, isThunder: false };
  if (code >= 51 && code <= 57) return { label: 'Gerimis', isRain: true, isThunder: false };
  if (code >= 61 && code <= 65) return { label: 'Hujan', isRain: true, isThunder: false };
  if (code === 66 || code === 67) return { label: 'Hujan dingin', isRain: true, isThunder: false };
  if (code >= 71 && code <= 77) return { label: 'Salju', isRain: true, isThunder: false };
  if (code >= 80 && code <= 82) return { label: 'Hujan lebat', isRain: true, isThunder: false };
  if (code === 85 || code === 86) return { label: 'Badai salju', isRain: true, isThunder: false };
  if (code === 95) return { label: 'Badai petir', isRain: true, isThunder: true };
  if (code === 96 || code === 99) return { label: 'Petir & hujan es', isRain: true, isThunder: true };
  return { label: 'Berawan', isRain: false, isThunder: false };
}

function formatClock(date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function getLocalClockIsNight(): boolean {
  const hour = new Date().getHours();
  return hour < 6 || hour >= 18;
}

const DEFAULT_COORDS = {
  lat: 0.1235,
  lon: 110.588,
  name: 'Sanggau',
};

const defaultWeather: WeatherInfo = {
  malam: true,
  hujan: false,
  thunderstorm: false,
  cloudCover: 0.35,
  weatherCode: null,
  weatherLabel: 'Memuat cuaca...',
  temperature: null,
  locationName: 'Mendeteksi lokasi',
  locationSource: 'clock',
  sunrise: null,
  sunset: null,
  lastUpdated: null,
};

const MoodContext = createContext<MoodContextValue | null>(null);

export function MoodProvider({ children }: { children: React.ReactNode }) {
  const [malam, setMalam] = useState<boolean>(true);
  const [hujan, setHujan] = useState<boolean>(false);
  const [thunderstorm, setThunderstorm] = useState<boolean>(false);
  const [cloudCover, setCloudCover] = useState<number>(0.35);
  const [isLiveMode, setIsLiveMode] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [localTimeText, setLocalTimeText] = useState<string>('--:--');
  const [weather, setWeather] = useState<WeatherInfo>(defaultWeather);

  // Sync CSS custom properties on <html> whenever mood changes
  useEffect(() => {
    const key = `${malam ? 1 : 0}${hujan ? 1 : 0}`;
    const palette = TEMA[key] || TEMA['11'];
    const root = document.documentElement;
    root.style.setProperty('--awan', palette.awan);
    root.style.setProperty('--tinta', palette.tinta);
    root.style.setProperty('--halo', palette.halo);
    root.style.setProperty('--surface', palette.surface);
    root.style.setProperty('--surface-soft', palette.surfaceSoft);
    root.style.setProperty('--border-theme', palette.border);
    root.style.setProperty('--muted-ink', palette.muted);
    root.style.setProperty('--accent-bg', palette.accentBg);
    root.dataset.mood = key;
    root.dataset.theme = malam ? 'night' : 'day';
  }, [malam, hujan]);

  // Keep user's local clock updated
  useEffect(() => {
    const updateClock = () => setLocalTimeText(formatClock(new Date()));
    updateClock();
    const timer = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const syncLiveWeather = useCallback(async () => {
    setIsLoading(true);
    setIsLiveMode(true);

    // Immediately align with user's local clock while location/weather resolves
    const clockIsNight = getLocalClockIsNight();
    setMalam(clockIsNight);
    setLocalTimeText(formatClock(new Date()));

    let lat = DEFAULT_COORDS.lat;
    let lon = DEFAULT_COORDS.lon;
    let locationName = DEFAULT_COORDS.name;
    let locationSource: WeatherInfo['locationSource'] = 'default';

    // 1. Try Browser Geolocation first (most accurate real user location)
    const geoResult = await new Promise<{ lat: number; lon: number } | null>((resolve) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        resolve(null);
        return;
      }
      const timeoutId = window.setTimeout(() => resolve(null), 5500);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          window.clearTimeout(timeoutId);
          resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        },
        () => {
          window.clearTimeout(timeoutId);
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 5000, maximumAge: 300_000 }
      );
    });

    if (geoResult) {
      lat = geoResult.lat;
      lon = geoResult.lon;
      locationSource = 'geolocation';
      locationName = `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;

      // Reverse geocode for readable city name
      try {
        const revRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=id`,
          { signal: AbortSignal.timeout(4500) }
        );
        if (revRes.ok) {
          const rev = await revRes.json();
          const detected = rev.city || rev.locality || rev.principalSubdivision;
          if (detected) locationName = detected;
        }
      } catch {
        // Keep coordinate fallback label silently
      }
    } else {
      // 2. Fallback to IP-based location when browser geolocation is blocked/unavailable
      try {
        const ipRes = await fetch('https://get.geojs.io/v1/ip/geo.json', {
          signal: AbortSignal.timeout(4500),
        });
        if (ipRes.ok) {
          const ip = await ipRes.json();
          const parsedLat = Number(ip.latitude);
          const parsedLon = Number(ip.longitude);
          if (Number.isFinite(parsedLat) && Number.isFinite(parsedLon)) {
            lat = parsedLat;
            lon = parsedLon;
            locationName = ip.city || ip.region || ip.country || DEFAULT_COORDS.name;
            locationSource = 'ip';
          }
        }
      } catch {
        // Fall back to default Sanggau coordinates
      }
    }

    // 3. Fetch real-time weather & daylight status from Open-Meteo
    try {
      const meteoUrl =
        `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}` +
        `&current=temperature_2m,is_day,precipitation,rain,showers,weather_code,cloud_cover` +
        `&daily=sunrise,sunset&timezone=auto&forecast_days=1`;

      const res = await fetch(meteoUrl, { signal: AbortSignal.timeout(6500) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const current = data.current;

      const code = Number(current?.weather_code ?? 0);
      const interpreted = interpretWmoCode(code);
      const precipitation = Number(current?.precipitation ?? 0);
      const rainVal = Number(current?.rain ?? 0) + Number(current?.showers ?? 0);
      const isNight = current?.is_day === undefined ? clockIsNight : current.is_day === 0;
      const isRaining = interpreted.isRain || precipitation > 0.1 || rainVal > 0.1;
      const cover = Math.min(1, Math.max(0, Number(current?.cloud_cover ?? 0) / 100));
      const temp = Number.isFinite(Number(current?.temperature_2m))
        ? Math.round(Number(current.temperature_2m))
        : null;

      const sunriseRaw: string | undefined = data.daily?.sunrise?.[0];
      const sunsetRaw: string | undefined = data.daily?.sunset?.[0];
      const sunrise = sunriseRaw ? sunriseRaw.split('T')[1]?.slice(0, 5) ?? null : null;
      const sunset = sunsetRaw ? sunsetRaw.split('T')[1]?.slice(0, 5) ?? null : null;

      setMalam(isNight);
      setHujan(isRaining);
      setThunderstorm(interpreted.isThunder);
      setCloudCover(cover);
      setWeather({
        malam: isNight,
        hujan: isRaining,
        thunderstorm: interpreted.isThunder,
        cloudCover: cover,
        weatherCode: code,
        weatherLabel: interpreted.label,
        temperature: temp,
        locationName,
        locationSource,
        sunrise,
        sunset,
        lastUpdated: formatClock(new Date()),
      });
    } catch {
      // Offline / network fallback: still accurately follow user's local daytime clock!
      setMalam(clockIsNight);
      setHujan(false);
      setThunderstorm(false);
      setCloudCover(0.3);
      setWeather({
        malam: clockIsNight,
        hujan: false,
        thunderstorm: false,
        cloudCover: 0.3,
        weatherCode: null,
        weatherLabel: clockIsNight ? 'Waktu malam' : 'Waktu siang',
        temperature: null,
        locationName: locationSource === 'default' ? 'Waktu lokal' : locationName,
        locationSource: 'clock',
        sunrise: null,
        sunset: null,
        lastUpdated: formatClock(new Date()),
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Automatically detect user time & location weather on initial load
  useEffect(() => {
    void syncLiveWeather();
  }, [syncLiveWeather]);

  // Periodically refresh live weather every 15 minutes if still in live mode
  useEffect(() => {
    if (!isLiveMode) return;
    const interval = window.setInterval(() => {
      void syncLiveWeather();
    }, 15 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [isLiveMode, syncLiveWeather]);

  const toggleMalam = useCallback(() => {
    setIsLiveMode(false);
    setMalam((prev) => !prev);
  }, []);

  const toggleHujan = useCallback(() => {
    setIsLiveMode(false);
    setHujan((prev) => {
      const next = !prev;
      if (!next) setThunderstorm(false);
      return next;
    });
  }, []);

  return (
    <MoodContext.Provider
      value={{
        malam,
        hujan,
        thunderstorm,
        cloudCover,
        isLiveMode,
        isLoading,
        localTimeText,
        weather,
        toggleMalam,
        toggleHujan,
        syncLiveWeather,
      }}
    >
      {children}
    </MoodContext.Provider>
  );
}

export function useMood(): MoodContextValue {
  const ctx = useContext(MoodContext);
  if (!ctx) {
    throw new Error('useMood must be used inside MoodProvider');
  }
  return ctx;
}
