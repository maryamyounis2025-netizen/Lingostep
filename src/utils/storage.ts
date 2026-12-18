import { LevelId, RankInfo, UserProgress } from '../types';
import { STAGES } from '../data/curriculum';

const STORAGE_KEY = 'yalla_english_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  hearts: 5,
  maxHearts: 5,
  streak: 1,
  lastActiveDate: null,
  selectedLevel: 'beginner',
  stageProgress: {},
  masteredVocabIds: ['v_hello', 'v_thank_you', 'v_red', 'v_white'],
  soundEnabled: true,
  bestBlitzScore: 0,
  bestMemoryMoves: null,
  scrambleSolved: 0,
  perfectLessons: 0,
};

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const validLevels: LevelId[] = ['beginner', 'intermediate', 'advanced', 'pro'];
    const selectedLevel: LevelId =
      parsed.selectedLevel && validLevels.includes(parsed.selectedLevel)
        ? parsed.selectedLevel
        : 'beginner';
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      selectedLevel,
      stageProgress: parsed.stageProgress || {},
      masteredVocabIds: Array.isArray(parsed.masteredVocabIds)
        ? parsed.masteredVocabIds
        : DEFAULT_PROGRESS.masteredVocabIds,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateStreakOnActivity(progress: UserProgress): UserProgress {
  const today = getTodayKey();
  if (progress.lastActiveDate === today) {
    return progress;
  }
  const yesterday = getYesterdayKey();
  const nextStreak =
    progress.lastActiveDate === yesterday ? progress.streak + 1 : 1;
  return {
    ...progress,
    streak: nextStreak,
    lastActiveDate: today,
  };
}

export function isStageUnlocked(
  stageId: string,
  progress: UserProgress
): boolean {
  const stage = STAGES.find((s) => s.id === stageId);
  if (!stage) return false;
  const levelStages = STAGES.filter((s) => s.levelId === stage.levelId);
  const idxInLevel = levelStages.findIndex((s) => s.id === stageId);
  // First stage of every proficiency level is unlocked so users can jump to their level!
  if (idxInLevel <= 0) return true;
  const prevStage = levelStages[idxInLevel - 1];
  return Boolean(progress.stageProgress[prevStage.id]?.completed);
}

export function getNextRecommendedStageId(
  progress: UserProgress,
  levelId?: LevelId
): string {
  const targetLevel = levelId || progress.selectedLevel || 'beginner';
  const levelStages = STAGES.filter((s) => s.levelId === targetLevel);
  for (const stage of levelStages) {
    if (!progress.stageProgress[stage.id]?.completed) {
      return stage.id;
    }
  }
  // If current level is finished, recommend first unfinished stage overall
  for (const stage of STAGES) {
    if (!progress.stageProgress[stage.id]?.completed) {
      return stage.id;
    }
  }
  return STAGES[STAGES.length - 1].id;
}

const RANKS = [
  { level: 1, titleAr: 'مبتدئ طموح', minXp: 0, nextXp: 120 },
  { level: 2, titleAr: 'متعلّم نشيط', minXp: 120, nextXp: 300 },
  { level: 3, titleAr: 'متوسط واثق', minXp: 300, nextXp: 550 },
  { level: 4, titleAr: 'متحدث متقدم', minXp: 550, nextXp: 900 },
  { level: 5, titleAr: 'خبير لغة', minXp: 900, nextXp: 1350 },
  { level: 6, titleAr: 'محترف متقن', minXp: 1350, nextXp: 2000 },
];

export function getRankInfo(xp: number): RankInfo {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp) {
      current = r;
    }
  }
  const span = Math.max(1, current.nextXp - current.minXp);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((xp - current.minXp) / span) * 100))
  );
  return {
    ...current,
    progressPercent,
  };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
