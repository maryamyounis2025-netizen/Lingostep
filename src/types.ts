export type AppView = 'path' | 'grammar' | 'games' | 'dictionary' | 'achievements';

export type MiniGameType = 'blitz' | 'memory' | 'scramble';

export type LevelId = 'beginner' | 'intermediate' | 'advanced' | 'pro';

export interface LevelInfo {
  id: LevelId;
  order: number;
  titleAr: string;
  code: string;
  descriptionAr: string;
  unitIds: string[];
  xpBonusHint: string;
}

export interface VocabItem {
  id: string;
  en: string;
  ar: string;
  pronunciationAr: string;
  exampleEn: string;
  exampleAr: string;
  unitId: string;
  stageId: string;
  levelId: LevelId;
  partOfSpeech: string;
}

export interface MeaningQuestion {
  id: string;
  type: 'meaning';
  vocabId: string;
  promptEn: string;
  pronunciationAr: string;
  hintAr?: string;
  options: string[];
  correctAnswer: string;
  explanationAr: string;
  audioText: string;
}

export interface ListenQuestion {
  id: string;
  type: 'listen';
  vocabId: string;
  audioText: string;
  instructionAr: string;
  options: { label: string; subLabel?: string; value: string }[];
  correctAnswer: string;
  explanationAr: string;
}

export interface SentenceQuestion {
  id: string;
  type: 'sentence';
  vocabId: string;
  promptAr: string;
  tokens: string[];
  correctTokens: string[];
  audioText: string;
  explanationAr: string;
}

export interface MatchPair {
  id: string;
  en: string;
  ar: string;
  audioText: string;
}

export interface MatchQuestion {
  id: string;
  type: 'match';
  instructionAr: string;
  pairs: MatchPair[];
}

export type LessonQuestion =
  | MeaningQuestion
  | ListenQuestion
  | SentenceQuestion
  | MatchQuestion;

export interface Stage {
  id: string;
  unitId: string;
  levelId: LevelId;
  order: number;
  titleAr: string;
  subtitleAr: string;
  isBoss?: boolean;
  xpReward: number;
  questions: LessonQuestion[];
}

export interface Unit {
  id: string;
  levelId: LevelId;
  order: number;
  titleAr: string;
  descriptionAr: string;
  stageIds: string[];
}

export interface StageProgress {
  completed: boolean;
  stars: number; // 0..3
  bestAccuracy: number; // 0..100
  attempts: number;
}

export interface UserProgress {
  xp: number;
  hearts: number;
  maxHearts: number;
  streak: number;
  lastActiveDate: string | null;
  selectedLevel: LevelId;
  stageProgress: Record<string, StageProgress>;
  masteredVocabIds: string[];
  soundEnabled: boolean;
  bestBlitzScore: number;
  bestMemoryMoves: number | null;
  scrambleSolved: number;
  perfectLessons: number;
}

export interface RankInfo {
  level: number;
  titleAr: string;
  minXp: number;
  nextXp: number;
  progressPercent: number;
}
