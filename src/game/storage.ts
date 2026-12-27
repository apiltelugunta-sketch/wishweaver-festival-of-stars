export interface LevelProgress {
  best: number;
  stars: number;
}

export interface SaveData {
  unlockedLevel: number;
  levels: Record<number, LevelProgress>;
  soundOn: boolean;
  musicOn: boolean;
  tutorialSeen: boolean;
  totalWishes: number;
}

const KEY = 'wishweaver.save.v1';

const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 1,
  levels: {},
  soundOn: true,
  musicOn: true,
  tutorialSeen: false,
  totalWishes: 0,
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SAVE, levels: {} };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      levels: parsed.levels ?? {},
    };
  } catch {
    return { ...DEFAULT_SAVE, levels: {} };
  }
}

export function persistSave(data: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // storage unavailable (private mode) - progress is session-only
  }
}

export function resetSave(): SaveData {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_SAVE, levels: {} };
}

export function computeStars(
  score: number,
  wishesCollected: number,
  wishesTotal: number,
  par: number,
): number {
  let s = 1;
  if (score >= par * 0.6 && wishesCollected >= Math.ceil(wishesTotal * 0.6)) s = 2;
  if (
    score >= par &&
    wishesCollected === wishesTotal
  )
    s = 3;
  return s;
}

export function computeScore(
  secondsLeft: number,
  wishesCollected: number,
  mistakes: number,
): number {
  return Math.max(
    0,
    Math.round(secondsLeft * 25 + wishesCollected * 150 - mistakes * 40),
  );
}
