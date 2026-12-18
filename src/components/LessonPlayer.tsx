import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Lightbulb,
  RotateCcw,
  Star,
  Trash2,
  Turtle,
  Undo2,
  Volume2,
  VolumeX,
  X,
  XCircle,
  Zap,
  ArrowLeft,
} from 'lucide-react';
import {
  LessonQuestion,
  MatchQuestion,
  Stage,
  UserProgress,
} from '../types';
import { playSfx, speakArabic, speakEnglish } from '../utils/audio';
import { shuffleArray } from '../utils/storage';
import CuteWhiteMascot, { MascotMood } from './CuteWhiteMascot';

interface LessonPlayerProps {
  stage: Stage;
  progress: UserProgress;
  onExit: () => void;
  onToggleSound: () => void;
  onLoseHeart: () => void;
  onRefillHearts: () => void;
  onCompleteStage: (result: {
    stageId: string;
    accuracy: number;
    stars: number;
    xpEarned: number;
    isPerfect: boolean;
  }) => void;
}

type FeedbackState =
  | null
  | {
      correct: boolean;
      title: string;
      explanation: string;
      audioText?: string;
      cheerMsg?: string;
    };

const HAPPY_MESSAGES = [
  'أحسنت! ممتاز يا بطل',
  'رائع جداً! استمر هكذا',
  'إجابة متقنة! فخور بك',
  'شاطر! تتقدم بسرعة مذهلة',
  'مذهل! أحببت تركيزك',
];

const RETRY_MESSAGES = [
  'حاول مرة أخرى!',
  'لا تستسلم، أنت قريب جداً!',
  'خطأ بسيط، بالتأكيد ستصيب القادمة!',
  'ركّز قليلاً وجرّب مجدداً!',
  'كل خطأ يعلّمك شيئاً جديداً، واصل!',
];

export default function LessonPlayer({
  stage,
  progress,
  onExit,
  onToggleSound,
  onLoseHeart,
  onRefillHearts,
  onCompleteStage,
}: LessonPlayerProps) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [assembledTokens, setAssembledTokens] = useState<
    { id: number; text: string }[]
  >([]);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [shakeTrigger, setShakeTrigger] = useState(0);

  // Mistake review round ("تصحيح الأخطاء في النهاية")
  const [inReviewMode, setInReviewMode] = useState(false);
  const [showReviewIntro, setShowReviewIntro] = useState(false);
  const [activeQuestions, setActiveQuestions] = useState<LessonQuestion[]>(
    () => stage.questions
  );
  const [missedQueue, setMissedQueue] = useState<LessonQuestion[]>([]);
  const [reviewTotalCount, setReviewTotalCount] = useState(0);
  const [fixedMistakesCount, setFixedMistakesCount] = useState(0);

  // Listen hint reveal state
  const [revealListenText, setRevealListenText] = useState(false);

  // Match question state
  const [matchSelectedEn, setMatchSelectedEn] = useState<string | null>(null);
  const [matchSelectedAr, setMatchSelectedAr] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongMatchPair, setWrongMatchPair] = useState<{
    en: string;
    ar: string;
  } | null>(null);

  const currentQuestion: LessonQuestion | undefined =
    activeQuestions[questionIdx];

  const shuffledSentenceTokens = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'sentence') return [];
    return shuffleArray(
      currentQuestion.tokens.map((text, idx) => ({ id: idx, text }))
    );
  }, [currentQuestion]);

  const shuffledMatchColumns = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'match') {
      return { enList: [], arList: [] };
    }
    return {
      enList: shuffleArray(currentQuestion.pairs),
      arList: shuffleArray(currentQuestion.pairs),
    };
  }, [currentQuestion]);

  const shuffledMeaningOptions = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'meaning') return [];
    return shuffleArray(currentQuestion.options);
  }, [currentQuestion]);

  const shuffledListenOptions = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'listen') return [];
    return shuffleArray(currentQuestion.options);
  }, [currentQuestion]);

  // Auto-play audio on listen and meaning questions when arriving (slower & clearer)
  useEffect(() => {
    if (finished || outOfHearts || !currentQuestion) return;
    if (currentQuestion.type === 'listen') {
      const timer = setTimeout(() => {
        speakEnglish(currentQuestion.audioText, 0.82);
      }, 240);
      return () => clearTimeout(timer);
    }
    if (currentQuestion.type === 'meaning') {
      const timer = setTimeout(() => {
        speakEnglish(currentQuestion.audioText, 0.86);
      }, 260);
      return () => clearTimeout(timer);
    }
  }, [currentQuestion, finished, outOfHearts]);

  const finishLesson = useCallback(
    (finalCorrect: number, finalAttempts: number) => {
      const accuracy = Math.min(
        100,
        Math.round((finalCorrect / Math.max(1, finalAttempts)) * 100)
      );
      const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
      const isPerfect = accuracy === 100;
      const xpEarned = stage.xpReward + (isPerfect ? 15 : accuracy >= 80 ? 5 : 0);
      playSfx('victory', progress.soundEnabled);
      setFinished(true);
      onCompleteStage({
        stageId: stage.id,
        accuracy,
        stars,
        xpEarned,
        isPerfect,
      });
    },
    [onCompleteStage, progress.soundEnabled, stage.id, stage.xpReward]
  );

  const startMistakeReview = useCallback(() => {
    setActiveQuestions([...missedQueue]);
    setReviewTotalCount(missedQueue.length);
    setMissedQueue([]);
    setInReviewMode(true);
    setShowReviewIntro(false);
    setQuestionIdx(0);
    setSelectedOption(null);
    setAssembledTokens([]);
    setFeedback(null);
    setRevealListenText(false);
    setMatchSelectedEn(null);
    setMatchSelectedAr(null);
    setMatchedIds([]);
    setWrongMatchPair(null);
  }, [missedQueue]);

  const handleNextQuestion = useCallback(() => {
    playSfx('tap', progress.soundEnabled);
    setSelectedOption(null);
    setAssembledTokens([]);
    setFeedback(null);
    setRevealListenText(false);
    setMatchSelectedEn(null);
    setMatchSelectedAr(null);
    setMatchedIds([]);
    setWrongMatchPair(null);

    if (questionIdx + 1 >= activeQuestions.length) {
      if (!inReviewMode && missedQueue.length > 0) {
        // Silently transition to mistake correction round (no sound or voice)
        setShowReviewIntro(true);
        return;
      }
      finishLesson(correctCount, attemptsCount);
    } else {
      setQuestionIdx((i) => i + 1);
    }
  }, [
    activeQuestions.length,
    attemptsCount,
    correctCount,
    finishLesson,
    inReviewMode,
    missedQueue.length,
    progress.soundEnabled,
    questionIdx,
  ]);

  const recordAnswerOutcome = useCallback(
    (
      isCorrect: boolean,
      explanation: string,
      audioText?: string,
      correctLabel?: string,
      isSentence = false
    ) => {
      if (!inReviewMode) {
        setAttemptsCount((a) => a + 1);
      }
      if (isCorrect) {
        playSfx('correct', progress.soundEnabled);
        if (inReviewMode) {
          setFixedMistakesCount((f) => f + 1);
        } else {
          setCorrectCount((c) => c + 1);
        }
        setCombo((c) => c + 1);
        const cheerMsg =
          HAPPY_MESSAGES[(correctCount + fixedMistakesCount + combo) % HAPPY_MESSAGES.length];
        setFeedback({
          correct: true,
          title: inReviewMode
            ? 'رائع! صحّحت خطأك بنجاح'
            : combo + 1 >= 3
              ? `ممتاز! سلسلة ${combo + 1} متتالية`
              : cheerMsg,
          explanation,
          audioText,
          cheerMsg,
        });
      } else {
        // Silent feedback on mistake — keep encouraging visual message & mascot reaction only
        setCombo(0);
        setShakeTrigger((t) => t + 1);

        // Save mistake for the end-of-lesson review round!
        if (currentQuestion) {
          if (inReviewMode) {
            // Keep it in the review queue until the learner solves it correctly
            setActiveQuestions((prev) => [...prev, currentQuestion]);
          } else {
            setMissedQueue((prev) =>
              prev.some((q) => q.id === currentQuestion.id)
                ? prev
                : [...prev, currentQuestion]
            );
          }
        }

        const retryMsg =
          RETRY_MESSAGES[(attemptsCount + shakeTrigger) % RETRY_MESSAGES.length];

        const isBeginnerStage = stage.levelId === 'beginner';
        const willLoseLastHeart =
          !inReviewMode && !isBeginnerStage && progress.hearts <= 1;
        if (!inReviewMode && !isBeginnerStage) {
          onLoseHeart();
        }
        setFeedback({
          correct: false,
          title: correctLabel
            ? `${retryMsg} الصحيح: ${correctLabel}`
            : retryMsg,
          explanation: inReviewMode
            ? `سنعيد هذا السؤال لتتقنه تماماً! ${explanation}`
            : `${explanation} (ستصحّحه في نهاية المرحلة)`,
          audioText,
          cheerMsg: retryMsg,
        });
        if (willLoseLastHeart) {
          setTimeout(() => setOutOfHearts(true), 850);
        }
      }
    },
    [
      attemptsCount,
      combo,
      correctCount,
      currentQuestion,
      fixedMistakesCount,
      inReviewMode,
      onLoseHeart,
      progress.hearts,
      progress.soundEnabled,
      shakeTrigger,
      stage.levelId,
    ]
  );

  const handleSentenceHint = useCallback(() => {
    if (!currentQuestion || currentQuestion.type !== 'sentence' || feedback) return;
    // Find first index where assembledTokens diverges from correctTokens
    let nextCorrectIdx = 0;
    while (
      nextCorrectIdx < assembledTokens.length &&
      nextCorrectIdx < currentQuestion.correctTokens.length &&
      assembledTokens[nextCorrectIdx].text ===
        currentQuestion.correctTokens[nextCorrectIdx]
    ) {
      nextCorrectIdx++;
    }
    const baseAssembled = assembledTokens.slice(0, nextCorrectIdx);
    const neededText = currentQuestion.correctTokens[nextCorrectIdx];
    if (!neededText) return;
    const candidate = shuffledSentenceTokens.find(
      (tok) =>
        tok.text === neededText &&
        !baseAssembled.some((item) => item.id === tok.id)
    );
    if (!candidate) return;
    playSfx('hint', progress.soundEnabled);
    speakEnglish(candidate.text.replace(/[,.?]/g, ''), 0.92);
    setAssembledTokens([...baseAssembled, candidate]);
  }, [
    assembledTokens,
    currentQuestion,
    feedback,
    progress.soundEnabled,
    shuffledSentenceTokens,
  ]);

  const handleCheck = useCallback(() => {
    if (!currentQuestion || feedback) return;

    if (currentQuestion.type === 'meaning') {
      if (!selectedOption) return;
      const isCorrect = selectedOption === currentQuestion.correctAnswer;
      recordAnswerOutcome(
        isCorrect,
        currentQuestion.explanationAr,
        currentQuestion.audioText,
        currentQuestion.correctAnswer,
        false
      );
      return;
    }

    if (currentQuestion.type === 'listen') {
      if (!selectedOption) return;
      const isCorrect = selectedOption === currentQuestion.correctAnswer;
      const correctObj = currentQuestion.options.find(
        (o) => o.value === currentQuestion.correctAnswer
      );
      recordAnswerOutcome(
        isCorrect,
        currentQuestion.explanationAr,
        currentQuestion.audioText,
        correctObj ? `${correctObj.label}` : currentQuestion.correctAnswer,
        false
      );
      return;
    }

    if (currentQuestion.type === 'sentence') {
      if (assembledTokens.length === 0) return;
      const userSentence = assembledTokens.map((t) => t.text).join(' ');
      const targetSentence = currentQuestion.correctTokens.join(' ');
      const isCorrect = userSentence === targetSentence;
      recordAnswerOutcome(
        isCorrect,
        currentQuestion.explanationAr,
        currentQuestion.audioText,
        targetSentence,
        true
      );
      if (isCorrect) {
        speakEnglish(currentQuestion.audioText, 0.92);
      }
    }
  }, [
    assembledTokens,
    currentQuestion,
    feedback,
    recordAnswerOutcome,
    selectedOption,
  ]);

  // Match pair resolution
  const checkMatchAttempt = useCallback(
    (
      enId: string,
      arId: string,
      question: MatchQuestion,
      sourceSide: 'en' | 'ar'
    ) => {
      if (enId === arId) {
        playSfx('match', progress.soundEnabled);
        const pair = question.pairs.find((p) => p.id === enId);
        // When matching from the Arabic side, let the Arabic pronunciation finish briefly
        // before reinforcing with the English pronunciation.
        if (pair && sourceSide === 'ar') {
          window.setTimeout(() => {
            speakEnglish(pair.audioText, 0.95);
          }, 700);
        }
        const nextMatched = [...matchedIds, enId];
        setMatchedIds(nextMatched);
        setMatchSelectedEn(null);
        setMatchSelectedAr(null);
        if (nextMatched.length === question.pairs.length) {
          setAttemptsCount((a) => a + 1);
          setCorrectCount((c) => c + 1);
          setCombo((c) => c + 1);
          playSfx('correct', progress.soundEnabled);
          setFeedback({
            correct: true,
            title: 'تطابق كامل! أداء رائع',
            explanation: 'لقد وصلت جميع الأزواج الإنجليزية بمعانيها العربية بنجاح.',
          });
        }
      } else {
        playSfx('wrong', progress.soundEnabled);
        setWrongMatchPair({ en: enId, ar: arId });
        setShakeTrigger((t) => t + 1);
        setTimeout(() => {
          setWrongMatchPair(null);
          setMatchSelectedEn(null);
          setMatchSelectedAr(null);
        }, 480);
      }
    },
    [matchedIds, progress.soundEnabled]
  );

  // Keyboard shortcuts for snappy desktop play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || outOfHearts || !currentQuestion) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (feedback) {
          handleNextQuestion();
        } else {
          handleCheck();
        }
      } else if (e.key.toLowerCase() === 'r') {
        if ('audioText' in currentQuestion) {
          speakEnglish(currentQuestion.audioText, 0.92);
        }
      } else if (['1', '2', '3', '4'].includes(e.key) && !feedback) {
        const idx = Number(e.key) - 1;
        if (currentQuestion.type === 'meaning' && shuffledMeaningOptions[idx]) {
          playSfx('tap', progress.soundEnabled);
          setSelectedOption(shuffledMeaningOptions[idx]);
        } else if (currentQuestion.type === 'listen' && shuffledListenOptions[idx]) {
          playSfx('tap', progress.soundEnabled);
          setSelectedOption(shuffledListenOptions[idx].value);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentQuestion,
    feedback,
    finished,
    handleCheck,
    handleNextQuestion,
    outOfHearts,
    progress.soundEnabled,
    shuffledListenOptions,
    shuffledMeaningOptions,
  ]);

  const restartLesson = () => {
    setQuestionIdx(0);
    setSelectedOption(null);
    setAssembledTokens([]);
    setFeedback(null);
    setCombo(0);
    setCorrectCount(0);
    setAttemptsCount(0);
    setFinished(false);
    setOutOfHearts(false);
    setInReviewMode(false);
    setShowReviewIntro(false);
    setActiveQuestions(stage.questions);
    setMissedQueue([]);
    setReviewTotalCount(0);
    setFixedMistakesCount(0);
    setMatchedIds([]);
    setMatchSelectedEn(null);
    setMatchSelectedAr(null);
    setWrongMatchPair(null);
  };

  const progressPercent = Math.round(
    ((questionIdx + (feedback ? 1 : 0)) / Math.max(1, activeQuestions.length)) * 100
  );

  // End-of-lesson Mistake Correction Intro Screen
  if (showReviewIntro) {
    return (
      <div className="min-h-dvh bg-[#F6F8FC] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#DCE8F8] p-7 sm:p-9 text-center space-y-6 animate-pop-in">
          <div className="flex justify-center">
            <CuteWhiteMascot
              mood="happy"
              size="lg"
              interactive
              message="أحسنت! بقيت خطوة واحدة لتتقن أخطاءك"
            />
          </div>

          <div className="space-y-2">
            <div className="text-sm font-bold text-[#1D4ED8]">
              جولة تصحيح الأخطاء
            </div>
            <h1 className="text-3xl font-extrabold text-[#141B29]">
              لنصحّح {missedQueue.length}{' '}
              {missedQueue.length === 1 ? 'سؤال' : 'أسئلة'} معاً!
            </h1>
            <p className="text-base text-[#4E5B73] leading-relaxed">
              لا تخسر قلوباً في هذه الجولة — أعد حل الأسئلة التي أخطأت فيها لتثبيت المعلومة وإنهاء المرحلة بثقة.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={startMistakeReview}
              className="flex-1 game-btn-primary py-3.5 px-6 rounded-2xl text-base font-extrabold cursor-pointer"
            >
              ابدأ تصحيح الأخطاء
            </button>
            <button
              type="button"
              onClick={() => {
                setShowReviewIntro(false);
                finishLesson(correctCount, attemptsCount);
              }}
              className="game-btn-secondary py-3.5 px-5 rounded-2xl text-sm font-bold cursor-pointer"
            >
              تخطي والإنهاء
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Victory / Summary Screen
  if (finished) {
    const accuracy = Math.min(
      100,
      Math.round((correctCount / Math.max(1, attemptsCount)) * 100)
    );
    const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
    const isPerfect = accuracy === 100;
    const xpEarned = stage.xpReward + (isPerfect ? 15 : accuracy >= 80 ? 5 : 0);

    return (
      <div className="min-h-dvh bg-[#F6F8FC] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#E0E7F1] p-7 sm:p-9 text-center space-y-6 animate-pop-in">
          <div className="flex justify-center">
            <CuteWhiteMascot
              mood="celebrate"
              size="lg"
              interactive
              message={isPerfect ? 'أسطوري! 100% بدون أي خطأ!' : 'أحسنت يا بطل! إلى المرحلة التالية!'}
            />
          </div>

          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-10 h-10 transition-transform ${
                  n <= stars
                    ? 'text-[#B45309] fill-[#F59E0B] scale-110'
                    : 'text-[#D5DEEC]'
                }`}
              />
            ))}
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold text-[#141B29]">
              {isPerfect ? 'إتقان كامل! رائع' : 'أتممت المرحلة بنجاح!'}
            </h1>
            <p className="text-base text-[#4E5B73]">
              {fixedMistakesCount > 0
                ? `رائع! أنهيت «${stage.titleAr}» وصحّحت ${fixedMistakesCount} ${fixedMistakesCount === 1 ? 'خطأ' : 'أخطاء'} بنفسك!`
                : `أنهيت درس «${stage.titleAr}» وتقدمت خطوة جديدة نحو الطلاقة.`}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 bg-[#F6F8FC] rounded-2xl border border-[#E0E7F1] p-4">
            <div>
              <div className="text-2xl font-extrabold text-[#1D4ED8] tabular-nums">
                +{xpEarned}
              </div>
              <div className="text-xs font-semibold text-[#4E5B73] mt-1">
                نقاط خبرة
              </div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-[#15803D] tabular-nums">
                {accuracy}%
              </div>
              <div className="text-xs font-semibold text-[#4E5B73] mt-1">
                الدقة
              </div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-[#B45309] tabular-nums">
                {stars}/3
              </div>
              <div className="text-xs font-semibold text-[#4E5B73] mt-1">
                النجوم
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onExit}
              className="flex-1 game-btn-primary py-3 px-5 rounded-2xl text-base font-extrabold cursor-pointer"
            >
              العودة إلى المسار
            </button>
            <button
              type="button"
              onClick={restartLesson}
              className="game-btn-secondary py-3 px-5 rounded-2xl text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة اللعب</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Out of Hearts friendly recovery modal
  if (outOfHearts) {
    return (
      <div className="min-h-dvh bg-[#F6F8FC] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#E0E7F1] p-8 text-center space-y-5 animate-pop-in">
          <div className="flex justify-center">
            <CuteWhiteMascot
              mood="oops"
              size="md"
              message="لا بأس! جرّب مرة أخرى وستتقنها"
            />
          </div>
          <h1 className="text-2xl font-extrabold text-[#141B29]">
            انتهت القلوب لهذه الجولة
          </h1>
          <p className="text-sm text-[#4E5B73] leading-relaxed">
            لا تقلق! الأخطاء جزء طبيعي من تعلّم لغة جديدة. يمكنك تعبئة القلوب مجاناً وإعادة المحاولة فوراً.
          </p>
          <div className="flex flex-col gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                onRefillHearts();
                restartLesson();
              }}
              className="game-btn-primary py-3 px-5 rounded-2xl text-base font-extrabold cursor-pointer"
            >
              تعبئة القلوب وإعادة الدرس
            </button>
            <button
              type="button"
              onClick={onExit}
              className="game-btn-secondary py-3 px-5 rounded-2xl text-sm font-bold cursor-pointer"
            >
              العودة إلى المسار
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const canCheck =
    (currentQuestion.type === 'meaning' && Boolean(selectedOption)) ||
    (currentQuestion.type === 'listen' && Boolean(selectedOption)) ||
    (currentQuestion.type === 'sentence' && assembledTokens.length > 0);

  const mascotMood: MascotMood = feedback
    ? feedback.correct
      ? 'happy'
      : 'oops'
    : wrongMatchPair
      ? 'oops'
      : assembledTokens.length > 0 ||
          selectedOption ||
          matchSelectedEn ||
          matchSelectedAr
        ? 'thinking'
        : 'idle';

  return (
    <div className="min-h-dvh bg-[#F6F8FC] flex flex-col">
      {/* Focused lesson HUD */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#E0E7F1]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <button
            type="button"
            onClick={onExit}
            aria-label="إغلاق الدرس"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#4E5B73] hover:bg-[#EEF2F7] hover:text-[#141B29] cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Progress track */}
          <div className="flex-1 h-3.5 bg-[#EAF0F8] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D4ED8] rounded-full transition-transform duration-300 origin-right"
              style={{ width: `${Math.max(4, progressPercent)}%` }}
            />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {combo >= 2 && (
              <div className="hidden sm:flex items-center gap-1 text-xs font-extrabold text-[#B45309] tabular-nums">
                <Zap className="w-4 h-4 fill-[#F59E0B]" />
                <span>x{combo}</span>
              </div>
            )}
            <div
              className="flex items-center gap-1 text-sm font-extrabold text-[#1D4ED8] tabular-nums"
              aria-label={`القلوب المتبقية ${progress.hearts}`}
            >
              <Heart className="w-5 h-5 fill-[#1D4ED8]" />
              <span>{progress.hearts}</span>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={progress.soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[#4E5B73] hover:bg-[#EEF2F7] cursor-pointer"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[#1D4ED8]" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main exercise stage (mascot lives specifically behind the choices, not the page background) */}
      <main className="relative flex-1 flex flex-col justify-center max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 overflow-x-clip">
        <div
          key={`${currentQuestion.id}_${shakeTrigger}`}
          className={`relative z-10 space-y-6 ${
            shakeTrigger > 0 && feedback && !feedback.correct
              ? 'animate-shake'
              : 'animate-pop-in'
          }`}
        >
          {/* Quiet step kicker */}
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs font-semibold text-[#4E5B73]">
              {inReviewMode ? (
                <span className="text-[#1D4ED8] font-extrabold">
                  تصحيح الأخطاء · تم إصلاح {fixedMistakesCount} من{' '}
                  {reviewTotalCount}
                </span>
              ) : (
                <>
                  المرحلة {stage.order} · {stage.titleAr} · سؤال{' '}
                  <span className="tabular-nums">
                    {questionIdx + 1} / {activeQuestions.length}
                  </span>
                  {stage.levelId === 'beginner' && (
                    <span className="text-[#1D4ED8] font-bold">
                      {' '}
                      · بدون خسارة قلوب
                    </span>
                  )}
                </>
              )}
            </div>
            <div className="hidden sm:block text-xs font-semibold text-[#7B89A1]">
              اضغط Enter للتحقق أو المتابعة
            </div>
          </div>

          {/* 1. Meaning Question */}
          {currentQuestion.type === 'meaning' && (
            <div className="space-y-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141B29]">
                ما معنى هذه الكلمة بالعربية؟
              </h2>

              <div className="bg-white/65 backdrop-blur-[2px] rounded-3xl border border-[#DCE8F8] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1.5">
                  <div className="font-en text-4xl sm:text-5xl font-extrabold text-[#1D4ED8] tracking-tight">
                    {currentQuestion.promptEn}
                  </div>
                  <div className="text-sm font-semibold text-[#4E5B73]">
                    النطق التقريبي: <span className="text-[#141B29]">{currentQuestion.pronunciationAr}</span>
                    {currentQuestion.hintAr && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{currentQuestion.hintAr}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQuestion.audioText, 0.95)}
                    className="game-btn-primary px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>استمع</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQuestion.audioText, 0.65)}
                    aria-label="استمع ببطء"
                    className="game-btn-secondary px-3.5 py-3 rounded-2xl text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Turtle className="w-5 h-5 text-[#1D4ED8]" />
                    <span>بطيء</span>
                  </button>
                </div>
              </div>

              <div className="relative py-2 min-h-[170px] flex flex-col justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0 opacity-65 sm:opacity-80"
                >
                  <CuteWhiteMascot mood={mascotMood} size="lg" variant="backdrop" />
                </div>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {shuffledMeaningOptions.map((option, idx) => {
                    const isSelected = selectedOption === option;
                    const isCorrectOpt = option === currentQuestion.correctAnswer;
                    let stateClass = 'game-tile-frosted';
                    if (feedback) {
                      if (isCorrectOpt) stateClass = 'game-tile-correct';
                      else if (isSelected && !feedback.correct)
                        stateClass = 'game-tile-wrong';
                    } else if (isSelected) {
                      stateClass = 'game-tile-selected';
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => {
                          playSfx('tap', progress.soundEnabled);
                          setSelectedOption(option);
                        }}
                        className={`game-tile ${stateClass} rounded-2xl px-5 py-4 text-right flex items-center justify-between gap-3 cursor-pointer`}
                      >
                        <span className="text-lg font-bold">{option}</span>
                        <span className="w-7 h-7 rounded-lg bg-[#EEF2F7]/90 text-[#4E5B73] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 2. Listen Question */}
          {currentQuestion.type === 'listen' && (
            <div className="space-y-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141B29]">
                {currentQuestion.instructionAr}
              </h2>

              <div className="bg-white/65 backdrop-blur-[2px] rounded-3xl border border-[#DCE8F8] p-6 sm:p-7 flex flex-col items-center gap-4">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQuestion.audioText, 0.85)}
                    className="game-btn-primary px-7 py-4 rounded-2xl text-lg font-extrabold flex items-center gap-3 cursor-pointer"
                  >
                    <Volume2 className="w-6 h-6" />
                    <span>تشغيل النطق</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQuestion.audioText, 0.58)}
                    className="game-btn-secondary px-5 py-4 rounded-2xl text-base font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <Turtle className="w-5 h-5 text-[#1D4ED8]" />
                    <span>نطق بطيء</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('hint', progress.soundEnabled);
                      setRevealListenText((v) => !v);
                    }}
                    className="game-btn-secondary px-4 py-4 rounded-2xl text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lightbulb className="w-4 h-4 text-[#B45309]" />
                    <span>{revealListenText ? 'إخفاء' : 'تلميح'}</span>
                  </button>
                </div>

                {revealListenText && (
                  <div className="font-en text-xl sm:text-2xl font-extrabold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-5 py-2 rounded-2xl">
                    {currentQuestion.audioText}
                  </div>
                )}
              </div>

              <div className="relative py-2 min-h-[170px] flex flex-col justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0 opacity-65 sm:opacity-80"
                >
                  <CuteWhiteMascot mood={mascotMood} size="lg" variant="backdrop" />
                </div>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {shuffledListenOptions.map((option, idx) => {
                    const isSelected = selectedOption === option.value;
                    const isCorrectOpt = option.value === currentQuestion.correctAnswer;
                    let stateClass = 'game-tile-frosted';
                    if (feedback) {
                      if (isCorrectOpt) stateClass = 'game-tile-correct';
                      else if (isSelected && !feedback.correct)
                        stateClass = 'game-tile-wrong';
                    } else if (isSelected) {
                      stateClass = 'game-tile-selected';
                    }

                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => {
                          playSfx('tap', progress.soundEnabled);
                          setSelectedOption(option.value);
                        }}
                        className={`game-tile ${stateClass} rounded-2xl px-5 py-4 text-right flex items-center justify-between gap-3 cursor-pointer`}
                      >
                        <div>
                          <div className="text-lg font-bold">{option.label}</div>
                          {feedback && option.subLabel && (
                            <div className="font-en text-xs font-semibold text-[#4E5B73] mt-0.5 text-right">
                              {option.subLabel}
                            </div>
                          )}
                        </div>
                        <span className="w-7 h-7 rounded-lg bg-[#EEF2F7]/90 text-[#4E5B73] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 3. Sentence Assembly Question */}
          {currentQuestion.type === 'sentence' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141B29]">
                  {currentQuestion.promptAr}
                </h2>
                <p className="text-sm text-[#4E5B73]">
                  اضغط على الكلمات بالترتيب من اليسار إلى اليمين. يمكنك الاستماع أو طلب تلميح في أي وقت.
                </p>
              </div>

              {/* Easy Helper Bar: Listen, Slow, Hint, Undo, Clear */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQuestion.audioText, 0.9)}
                  className="game-btn-secondary px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#1D4ED8]" />
                  <span>استمع للجملة</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQuestion.audioText, 0.62)}
                  className="game-btn-secondary px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Turtle className="w-4 h-4 text-[#1D4ED8]" />
                  <span>بطيء</span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={handleSentenceHint}
                  className="game-btn-secondary px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Lightbulb className="w-4 h-4 text-[#B45309]" />
                  <span>تلميح الكلمة التالية</span>
                </button>
                {assembledTokens.length > 0 && !feedback && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('tap', progress.soundEnabled);
                        setAssembledTokens((prev) => prev.slice(0, -1));
                      }}
                      className="game-btn-secondary px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Undo2 className="w-4 h-4 text-[#4E5B73]" />
                      <span>تراجع</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('tap', progress.soundEnabled);
                        setAssembledTokens([]);
                      }}
                      className="game-btn-secondary px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-[#4E5B73]" />
                      <span>مسح</span>
                    </button>
                  </>
                )}
              </div>

              {/* LTR Answer Assembly Tray */}
              <div
                dir="ltr"
                className="min-h-[88px] bg-white/70 backdrop-blur-[2px] rounded-3xl border-2 border-dashed border-[#BFD4EE] p-4 flex flex-wrap items-center gap-2.5"
              >
                {assembledTokens.length === 0 ? (
                  <span className="text-sm font-medium text-[#7B89A1] font-en px-2">
                    Tap words below to build your sentence...
                  </span>
                ) : (
                  assembledTokens.map((tok) => (
                    <button
                      key={tok.id}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => {
                        playSfx('tap', progress.soundEnabled);
                        setAssembledTokens((prev) =>
                          prev.filter((item) => item.id !== tok.id)
                        );
                      }}
                      className="font-en game-tile game-tile-selected px-4 py-2.5 rounded-xl text-base font-bold cursor-pointer"
                    >
                      {tok.text}
                    </button>
                  ))
                )}
              </div>

              {/* Word Bank with cute white mascot behind the choices */}
              <div className="relative py-4 min-h-[160px] flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0 opacity-65 sm:opacity-80"
                >
                  <CuteWhiteMascot mood={mascotMood} size="lg" variant="backdrop" />
                </div>

                <div dir="ltr" className="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
                  {shuffledSentenceTokens.map((tok) => {
                    const used = assembledTokens.some((item) => item.id === tok.id);
                    return (
                      <button
                        key={tok.id}
                        type="button"
                        disabled={used || Boolean(feedback)}
                        onClick={() => {
                          playSfx('tap', progress.soundEnabled);
                          speakEnglish(tok.text.replace(/[,.?]/g, ''), 0.95);
                          setAssembledTokens((prev) => [...prev, tok]);
                        }}
                        className={`font-en px-5 py-3 rounded-xl text-base font-bold cursor-pointer transition-opacity ${
                          used
                            ? 'bg-[#E9EEF5]/60 text-transparent border border-[#D5DEEC]/70 cursor-default select-none'
                            : 'game-tile game-tile-frosted text-[#141B29]'
                        }`}
                      >
                        {tok.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 4. Match Pairs Mini-Game */}
          {currentQuestion.type === 'match' && (
            <div className="space-y-6">
              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141B29]">
                  {currentQuestion.instructionAr}
                </h2>
                <p className="text-sm text-[#4E5B73]">
                  اضغط على الكلمة الإنجليزية لسماع نطقها بالإنجليزية، وعلى العربية لسماع نطقها بالعربية.
                </p>
              </div>

              <div className="relative py-2">
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0 opacity-60 sm:opacity-75"
                >
                  <CuteWhiteMascot mood={mascotMood} size="xl" variant="backdrop" />
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-4 sm:gap-6">
                  {/* English column */}
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-[#4E5B73] text-center">
                      الإنجليزية · نطق إنجليزي
                    </div>
                    {shuffledMatchColumns.enList.map((pair) => {
                      const isMatched = matchedIds.includes(pair.id);
                      const isSelected = matchSelectedEn === pair.id;
                      const isWrong = wrongMatchPair?.en === pair.id;
                      return (
                        <button
                          key={`en_${pair.id}`}
                          type="button"
                          disabled={isMatched}
                          onClick={() => {
                            playSfx('tap', progress.soundEnabled);
                            speakEnglish(pair.audioText, 0.95);
                            if (matchSelectedAr) {
                              checkMatchAttempt(
                                pair.id,
                                matchSelectedAr,
                                currentQuestion,
                                'en'
                              );
                            } else {
                              setMatchSelectedEn(pair.id);
                            }
                          }}
                          className={`w-full game-tile font-en py-3.5 px-3.5 rounded-2xl text-base sm:text-lg font-extrabold cursor-pointer flex items-center justify-between gap-2 ${
                            isMatched
                              ? 'game-tile-correct opacity-70 cursor-default'
                              : isWrong
                                ? 'game-tile-wrong animate-shake'
                                : isSelected
                                  ? 'game-tile-selected'
                                  : 'game-tile-frosted'
                          }`}
                        >
                          <Volume2 className="w-4 h-4 shrink-0 text-[#1D4ED8]/75" />
                          <span className="flex-1 text-center leading-snug">
                            {pair.en}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Arabic column */}
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-[#4E5B73] text-center">
                      العربية · نطق عربي
                    </div>
                    {shuffledMatchColumns.arList.map((pair) => {
                      const isMatched = matchedIds.includes(pair.id);
                      const isSelected = matchSelectedAr === pair.id;
                      const isWrong = wrongMatchPair?.ar === pair.id;
                      return (
                        <button
                          key={`ar_${pair.id}`}
                          type="button"
                          disabled={isMatched}
                          onClick={() => {
                            playSfx('tap', progress.soundEnabled);
                            speakArabic(pair.ar, 0.95);
                            if (matchSelectedEn) {
                              checkMatchAttempt(
                                matchSelectedEn,
                                pair.id,
                                currentQuestion,
                                'ar'
                              );
                            } else {
                              setMatchSelectedAr(pair.id);
                            }
                          }}
                          className={`w-full game-tile py-3.5 px-3.5 rounded-2xl text-base sm:text-lg font-bold cursor-pointer flex items-center justify-between gap-2 ${
                            isMatched
                              ? 'game-tile-correct opacity-70 cursor-default'
                              : isWrong
                                ? 'game-tile-wrong animate-shake'
                                : isSelected
                                  ? 'game-tile-selected'
                                  : 'game-tile-frosted'
                          }`}
                        >
                          <span className="flex-1 text-center leading-snug">
                            {pair.ar}
                          </span>
                          <Volume2 className="w-4 h-4 shrink-0 text-[#1D4ED8]/75" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Sticky Bottom Action / Feedback Drawer */}
      <footer
        className={`sticky bottom-0 z-20 border-t transition-colors ${
          feedback
            ? feedback.correct
              ? 'bg-[#F0FDF4] border-[#BBF7D0]'
              : 'bg-[#FEF2F2] border-[#FECACA]'
            : 'bg-white border-[#E0E7F1]'
        }`}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
          {feedback ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-up">
              <div className="flex items-center gap-3.5">
                <div className="shrink-0">
                  <CuteWhiteMascot
                    mood={feedback.correct ? 'happy' : 'oops'}
                    size="sm"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {feedback.correct ? (
                      <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0" />
                    )}
                    <div
                      className={`text-lg font-extrabold ${
                        feedback.correct ? 'text-[#14532D]' : 'text-[#7F1D1D]'
                      }`}
                    >
                      {feedback.title}
                    </div>
                  </div>
                  <p className="text-sm text-[#364155]">
                    {feedback.explanation}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {feedback.audioText && (
                  <button
                    type="button"
                    onClick={() => speakEnglish(feedback.audioText!, 0.9)}
                    aria-label="إعادة النطق"
                    className="game-btn-secondary w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5 text-[#1D4ED8]" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className={`${
                    feedback.correct ? 'game-btn-success' : 'game-btn-primary'
                  } px-7 py-3 rounded-2xl text-base font-extrabold flex items-center gap-2 cursor-pointer`}
                >
                  <span>متابعة</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              {currentQuestion.type === 'match' ? (
                <div className="text-sm font-semibold text-[#4E5B73] tabular-nums">
                  الأزواج المتطابقة: {matchedIds.length} / {currentQuestion.pairs.length}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', progress.soundEnabled);
                    setSelectedOption(null);
                    setAssembledTokens([]);
                    handleNextQuestion();
                  }}
                  className="text-sm font-bold text-[#4E5B73] hover:text-[#141B29] px-3 py-2 cursor-pointer"
                >
                  تخطي السؤال
                </button>
              )}

              {currentQuestion.type !== 'match' && (
                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheck}
                  className={`px-8 py-3 rounded-2xl text-base font-extrabold transition-opacity cursor-pointer ${
                    canCheck
                      ? 'game-btn-primary'
                      : 'bg-[#E2E8F0] text-[#7B89A1] cursor-not-allowed'
                  }`}
                >
                  تحقق من الإجابة
                </button>
              )}
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
