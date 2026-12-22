'use client';

import { useCallback, useEffect, useState } from 'react';

export interface ExplorerState {
  bookmarks: string[];
  readStories: string[];
  bestQuizScore: number;
  completedStops: string[];
  xp: number;
}

const DEFAULT_STATE: ExplorerState = {
  bookmarks: [],
  readStories: [],
  bestQuizScore: 0,
  completedStops: [],
  xp: 0,
};

const STORAGE_KEY = 'rimba_enggang_explorer_v1';

export function useExplorerState() {
  const [state, setState] = useState<ExplorerState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ExplorerState>;
        setState({
          bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
          readStories: Array.isArray(parsed.readStories) ? parsed.readStories : [],
          bestQuizScore: typeof parsed.bestQuizScore === 'number' ? parsed.bestQuizScore : 0,
          completedStops: Array.isArray(parsed.completedStops) ? parsed.completedStops : [],
          xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
        });
      }
    } catch {
      // Ignore storage errors gracefully
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = useCallback((updater: (prev: ExplorerState) => ExplorerState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const toggleBookmark = useCallback(
    (slug: string) => {
      persist((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.includes(slug)
          ? prev.bookmarks.filter((s) => s !== slug)
          : [...prev.bookmarks, slug],
      }));
    },
    [persist]
  );

  const markRead = useCallback(
    (slug: string) => {
      persist((prev) => {
        if (prev.readStories.includes(slug)) return prev;
        return {
          ...prev,
          readStories: [...prev.readStories, slug],
          xp: prev.xp + 50,
        };
      });
    },
    [persist]
  );

  const recordQuizScore = useCallback(
    (score: number) => {
      persist((prev) => ({
        ...prev,
        bestQuizScore: Math.max(prev.bestQuizScore, score),
        xp: prev.xp + score,
      }));
    },
    [persist]
  );

  const completeExpeditionStop = useCallback(
    (stopId: string, xpReward: number) => {
      persist((prev) => {
        if (prev.completedStops.includes(stopId)) return prev;
        return {
          ...prev,
          completedStops: [...prev.completedStops, stopId],
          xp: prev.xp + xpReward,
        };
      });
    },
    [persist]
  );

  return {
    state,
    hydrated,
    toggleBookmark,
    markRead,
    recordQuizScore,
    completeExpeditionStop,
  };
}
