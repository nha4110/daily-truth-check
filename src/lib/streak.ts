const KEY = "mil-quest-progress-v1";

export type Progress = {
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  completedDates: string[];
};

const empty: Progress = {
  currentStreak: 0,
  bestStreak: 0,
  lastCompletedDate: null,
  completedDates: [],
};

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function todayKey() {
  return dayKey(new Date());
}

function yesterdayKey() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return dayKey(d);
}

export function loadProgress(): Progress {
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...(JSON.parse(raw) as Partial<Progress>) };
  } catch {
    return empty;
  }
}

export function saveProgress(p: Progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}

/** Marks today's quest complete and rolls the streak forward or resets it. */
export function completeToday(prev: Progress): Progress {
  const today = todayKey();
  if (prev.lastCompletedDate === today) return prev;

  const currentStreak = prev.lastCompletedDate === yesterdayKey() ? prev.currentStreak + 1 : 1;
  const next: Progress = {
    currentStreak,
    bestStreak: Math.max(currentStreak, prev.bestStreak),
    lastCompletedDate: today,
    completedDates: [...new Set([...prev.completedDates, today])],
  };
  saveProgress(next);
  return next;
}

/** A streak older than yesterday is stale and displays as 0. */
export function displayStreak(p: Progress) {
  if (!p.lastCompletedDate) return 0;
  if (p.lastCompletedDate === todayKey() || p.lastCompletedDate === yesterdayKey()) {
    return p.currentStreak;
  }
  return 0;
}