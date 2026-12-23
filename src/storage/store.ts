export type ScreenId =
  | 'home'
  | 'alchemy'
  | 'focus'
  | 'theater'
  | 'base'
  | 'parent-gate'
  | 'parent'
  | 'bedtime';

export interface DayStats {
  words: number;
  focusMin: number;
  theater: number;
  will: number;
}

export interface MappingRecord {
  id: string;
  badWord: string;
  scene: string;
  coolWord: string;
  creatureId: string;
  creatureName: string;
  creatureIco: string;
  voice?: string;
  grade?: string;
  timestamp: number;
}

export interface AppStats {
  days: Record<string, DayStats>;
  mappings: MappingRecord[];
  focusOres: number;
  focusMinutesTotal: number;
  theaterCleared: string[];
  hearts: number;
  willLitTotal: number;
  willStreak: number;
  willLastDate: string | null;
  rocketLevel: number;
  towerLevel: number;
  customWill: string[];
  bedtimeMinutes: 15 | 20 | 30;
  bedtimeEnabled: boolean;
}

const STATS_KEY = 'kuci_v1_stats';
const MAPPINGS_KEY = 'kuci_3d_v2_mappings';

function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function emptyDay(): DayStats {
  return { words: 0, focusMin: 0, theater: 0, will: 0 };
}

function defaultStats(): AppStats {
  return {
    days: {},
    mappings: [],
    focusOres: 0,
    focusMinutesTotal: 0,
    theaterCleared: [],
    hearts: 0,
    willLitTotal: 0,
    willStreak: 0,
    willLastDate: null,
    rocketLevel: 0,
    towerLevel: 0,
    customWill: [],
    bedtimeMinutes: 15,
    bedtimeEnabled: false
  };
}

export function loadStats(): AppStats {
  try {
    const raw = JSON.parse(localStorage.getItem(STATS_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return { ...defaultStats(), ...raw, days: raw.days || {} };
    }
  } catch {
    /* ignore */
  }
  const stats = defaultStats();
  try {
    const maps = JSON.parse(localStorage.getItem(MAPPINGS_KEY) || '[]');
    if (Array.isArray(maps)) stats.mappings = maps;
  } catch {
    /* ignore */
  }
  return stats;
}

export function saveStats(stats: AppStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    /* ignore */
  }
}

function bumpDay(stats: AppStats, patch: Partial<DayStats>): void {
  const key = todayKey();
  const day = { ...emptyDay(), ...(stats.days[key] || {}) };
  day.words += patch.words || 0;
  day.focusMin += patch.focusMin || 0;
  day.theater += patch.theater || 0;
  day.will += patch.will || 0;
  stats.days[key] = day;
}

export function recordMapping(rec: MappingRecord): AppStats {
  const stats = loadStats();
  stats.mappings = [rec, ...stats.mappings.filter((m) => !(m.badWord === rec.badWord && m.creatureId === rec.creatureId))];
  bumpDay(stats, { words: 1 });
  saveStats(stats);
  return stats;
}

export function recordFocus(minutes: number): AppStats {
  const stats = loadStats();
  stats.focusOres += 1;
  stats.focusMinutesTotal += minutes;
  stats.rocketLevel = Math.min(12, stats.rocketLevel + 1);
  bumpDay(stats, { focusMin: minutes });
  saveStats(stats);
  return stats;
}

export function recordOreDrop(): AppStats {
  const stats = loadStats();
  stats.focusOres += 1;
  stats.rocketLevel = Math.min(12, stats.rocketLevel + 1);
  saveStats(stats);
  return stats;
}

export function recordFocusMinutes(minutes: number): AppStats {
  const stats = loadStats();
  stats.focusMinutesTotal += minutes;
  bumpDay(stats, { focusMin: minutes });
  saveStats(stats);
  return stats;
}

export function energyStars(stats = loadStats()): number {
  return stats.mappings.length * 20 + stats.focusOres * 10 + stats.hearts * 15 + stats.willLitTotal * 5;
}

export function recordTheater(id: string): AppStats {
  const stats = loadStats();
  if (!stats.theaterCleared.includes(id)) {
    stats.theaterCleared.push(id);
    stats.hearts += 1;
    bumpDay(stats, { theater: 1 });
  }
  saveStats(stats);
  return stats;
}

export function recordWill(challengeId: string): AppStats {
  const stats = loadStats();
  const today = todayKey();
  const litKey = `kuci_v1_will_${today}`;
  let lit: string[] = [];
  try {
    lit = JSON.parse(localStorage.getItem(litKey) || '[]');
  } catch {
    lit = [];
  }
  if (!lit.includes(challengeId)) {
    lit.push(challengeId);
    localStorage.setItem(litKey, JSON.stringify(lit));
    stats.willLitTotal += 1;
    stats.towerLevel = Math.min(16, stats.towerLevel + 1);
    bumpDay(stats, { will: 1 });
    if (stats.willLastDate !== today) {
      stats.willStreak += 1;
      stats.willLastDate = today;
    }
  }
  saveStats(stats);
  return stats;
}

export function todayWillLit(): string[] {
  try {
    return JSON.parse(localStorage.getItem(`kuci_v1_will_${todayKey()}`) || '[]');
  } catch {
    return [];
  }
}

export function last7Days(): { key: string; label: string; stats: DayStats }[] {
  const stats = loadStats();
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = todayKey(d);
    out.push({
      key,
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      stats: { ...emptyDay(), ...(stats.days[key] || {}) }
    });
  }
  return out;
}

export function weekTotals() {
  const days = last7Days();
  return days.reduce(
    (acc, d) => {
      acc.words += d.stats.words;
      acc.focusMin += d.stats.focusMin;
      acc.theater += d.stats.theater;
      acc.will += d.stats.will;
      return acc;
    },
    { words: 0, focusMin: 0, theater: 0, will: 0 }
  );
}

export function updateParentSettings(patch: Partial<Pick<AppStats, 'bedtimeMinutes' | 'bedtimeEnabled' | 'customWill'>>): AppStats {
  const stats = loadStats();
  Object.assign(stats, patch);
  saveStats(stats);
  return stats;
}

export { todayKey };
