import { useCallback, useEffect, useState } from 'react';
import AchievementsView from './components/AchievementsView';
import DictionaryView from './components/DictionaryView';
import GrammarView from './components/GrammarView';
import LearningPathView from './components/LearningPathView';
import LessonPlayer from './components/LessonPlayer';
import MiniGamesView from './components/MiniGamesView';
import OnboardingFlow, { UserAccount } from './components/OnboardingFlow';
import TopBar from './components/TopBar';
import WelcomeSplash from './components/WelcomeSplash';
import { getVocabIdsForStage, STAGE_MAP } from './data/curriculum';
import { AppView, LevelId, UserProgress } from './types';
import {
  DEFAULT_PROGRESS,
  getNextRecommendedStageId,
  loadProgress,
  saveProgress,
  updateStreakOnActivity,
} from './utils/storage';

const ACCOUNT_STORAGE_KEY = 'lingostep_account_v1';

function loadAccount(): UserAccount | null {
  try {
    const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserAccount>;
    if (parsed && typeof parsed.name === 'string' && typeof parsed.email === 'string') {
      return {
        name: parsed.name,
        email: parsed.email,
        source: typeof parsed.source === 'string' ? parsed.source : '',
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
        avatar: typeof parsed.avatar === 'string' ? parsed.avatar : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [account, setAccount] = useState<UserAccount | null>(() => loadAccount());
  const [showWelcomeSplash, setShowWelcomeSplash] = useState(true);
  const [showNewAccountFlow, setShowNewAccountFlow] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeView, setActiveView] = useState<AppView>('path');
  const [activeStageId, setActiveStageId] = useState<string | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleLoseHeart = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1),
    }));
  }, []);

  const handleRefillHearts = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      hearts: prev.maxHearts,
    }));
  }, []);

  const handleAddXp = useCallback((amount: number) => {
    setProgress((prev) => {
      const updated = updateStreakOnActivity(prev);
      return {
        ...updated,
        xp: updated.xp + amount,
      };
    });
  }, []);

  const handleCompleteStage = useCallback(
    (result: {
      stageId: string;
      accuracy: number;
      stars: number;
      xpEarned: number;
      isPerfect: boolean;
    }) => {
      setProgress((prev) => {
        const updated = updateStreakOnActivity(prev);
        const existing = updated.stageProgress[result.stageId];
        const stageVocabIds = getVocabIdsForStage(result.stageId);
        const nextMastered = Array.from(
          new Set([...updated.masteredVocabIds, ...stageVocabIds])
        );

        return {
          ...updated,
          xp: updated.xp + result.xpEarned,
          perfectLessons: updated.perfectLessons + (result.isPerfect ? 1 : 0),
          masteredVocabIds: nextMastered,
          stageProgress: {
            ...updated.stageProgress,
            [result.stageId]: {
              completed: true,
              stars: Math.max(existing?.stars || 0, result.stars),
              bestAccuracy: Math.max(
                existing?.bestAccuracy || 0,
                result.accuracy
              ),
              attempts: (existing?.attempts || 0) + 1,
            },
          },
        };
      });
    },
    []
  );

  const handleUpdateBlitzBest = useCallback((score: number) => {
    setProgress((prev) => ({
      ...prev,
      bestBlitzScore: Math.max(prev.bestBlitzScore, score),
    }));
  }, []);

  const handleUpdateMemoryBest = useCallback((moves: number) => {
    setProgress((prev) => ({
      ...prev,
      bestMemoryMoves:
        prev.bestMemoryMoves === null
          ? moves
          : Math.min(prev.bestMemoryMoves, moves),
    }));
  }, []);

  const handleIncrementScrambleSolved = useCallback(() => {
    setProgress((prev) => {
      const updated = updateStreakOnActivity(prev);
      return {
        ...updated,
        scrambleSolved: updated.scrambleSolved + 1,
      };
    });
  }, []);

  const handleResetProgress = useCallback(() => {
    try {
      localStorage.removeItem(ACCOUNT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setAccount(null);
    setShowWelcomeSplash(true);
    setProgress(DEFAULT_PROGRESS);
    setActiveStageId(null);
    setActiveView('path');
  }, []);

  const handleCompleteOnboarding = useCallback(
    (nextAccount: UserAccount, startFirstLesson: boolean) => {
      try {
        localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(nextAccount));
      } catch {
        // ignore storage errors
      }
      const creatingNew = showNewAccountFlow;
      setAccount(nextAccount);
      setShowNewAccountFlow(false);
      setProgress((prev) =>
        creatingNew
          ? { ...DEFAULT_PROGRESS, soundEnabled: prev.soundEnabled }
          : { ...prev, selectedLevel: 'beginner' }
      );
      if (startFirstLesson) {
        setActiveStageId('s1');
      } else {
        setActiveStageId(null);
        setActiveView('path');
      }
    },
    [showNewAccountFlow]
  );

  const handleUpdateAvatar = useCallback((avatar: string) => {
    setAccount((prev) => {
      if (!prev) return prev;
      const updated: UserAccount = { ...prev, avatar };
      try {
        localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, []);

  const handleSelectLevel = useCallback((levelId: LevelId) => {
    setProgress((prev) => ({
      ...prev,
      selectedLevel: levelId,
    }));
  }, []);

  const handleStartNextLesson = useCallback(() => {
    const nextId = getNextRecommendedStageId(progress, progress.selectedLevel);
    if (progress.hearts <= 0) {
      handleRefillHearts();
    }
    setActiveStageId(nextId);
  }, [handleRefillHearts, progress]);

  const activeStage = activeStageId ? STAGE_MAP[activeStageId] : null;
  const hasStartedAnyLesson = Object.keys(progress.stageProgress).length > 0;
  const nextStageId = getNextRecommendedStageId(progress, progress.selectedLevel);
  const nextStageTitle = STAGE_MAP[nextStageId]?.titleAr || 'التحيات والمحادثة الأساسية';

  // Royal-blue welcome splash shown on every app open (with personalized greeting & next lesson)
  if (showWelcomeSplash) {
    return (
      <WelcomeSplash
        soundEnabled={progress.soundEnabled}
        userName={account?.name}
        nextLessonTitle={account ? nextStageTitle : undefined}
        onStartLesson={
          account
            ? () => {
                setShowWelcomeSplash(false);
                if (progress.hearts <= 0) {
                  handleRefillHearts();
                }
                setActiveStageId(nextStageId);
              }
            : undefined
        }
        onContinue={() => setShowWelcomeSplash(false)}
      />
    );
  }

  // Show account setup + discovery flow for new users (or when creating a new account)
  if (!account || showNewAccountFlow) {
    return (
      <OnboardingFlow
        soundEnabled={progress.soundEnabled}
        initialStep={1}
        isCreatingNew={showNewAccountFlow}
        onCancel={
          showNewAccountFlow ? () => setShowNewAccountFlow(false) : undefined
        }
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  // Focused distraction-free game screen during an active lesson
  if (activeStage) {
    return (
      <LessonPlayer
        stage={activeStage}
        progress={progress}
        onExit={() => setActiveStageId(null)}
        onToggleSound={handleToggleSound}
        onLoseHeart={handleLoseHeart}
        onRefillHearts={handleRefillHearts}
        onCompleteStage={handleCompleteStage}
      />
    );
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F8FC] pb-[64px] md:pb-0">
      <TopBar
        activeView={activeView}
        account={account}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onStartNextLesson={handleStartNextLesson}
        onCreateNewAccount={() => setShowNewAccountFlow(true)}
        onUpdateAvatar={handleUpdateAvatar}
        hasStartedAnyLesson={hasStartedAnyLesson}
      />

      <main className="flex-1">
        {activeView === 'path' && (
          <LearningPathView
            progress={progress}
            userName={account.name}
            onStartStage={(stageId) => {
              if (progress.hearts <= 0) {
                handleRefillHearts();
              }
              setActiveStageId(stageId);
            }}
            onSelectLevel={handleSelectLevel}
            onToggleSound={handleToggleSound}
            onRefillHearts={handleRefillHearts}
            onOpenGrammar={() => {
              setActiveView('grammar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'grammar' && (
          <GrammarView progress={progress} onAddXp={handleAddXp} />
        )}

        {activeView === 'games' && (
          <MiniGamesView
            progress={progress}
            onAddXp={handleAddXp}
            onUpdateBlitzBest={handleUpdateBlitzBest}
            onUpdateMemoryBest={handleUpdateMemoryBest}
            onIncrementScrambleSolved={handleIncrementScrambleSolved}
          />
        )}

        {activeView === 'dictionary' && <DictionaryView progress={progress} />}

        {activeView === 'achievements' && (
          <AchievementsView
            progress={progress}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <footer className="border-t border-[#E0E7F1] bg-white mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-semibold text-[#4E5B73]">
          <span>
            <span className="font-en font-extrabold text-[#1D4ED8]">LingoStep</span> — تعلّم الإنجليزية بسهولة ومتعة
          </span>
          <span>التقدم محفوظ تلقائياً على جهازك</span>
        </div>
      </footer>
    </div>
  );
}
