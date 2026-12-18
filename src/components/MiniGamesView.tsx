import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Play,
  RotateCcw,
  Shuffle,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { LEVELS, VOCAB_ITEMS } from '../data/curriculum';
import { LevelId, MiniGameType, UserProgress, VocabItem } from '../types';
import { playSfx, speakArabic, speakEnglish } from '../utils/audio';
import { shuffleArray } from '../utils/storage';

interface MiniGamesViewProps {
  progress: UserProgress;
  onAddXp: (amount: number) => void;
  onUpdateBlitzBest: (score: number) => void;
  onUpdateMemoryBest: (moves: number) => void;
  onIncrementScrambleSolved: () => void;
}

const BLITZ_IMG = '/src/assets/images/minigame_blitz_blue_1797622575824.jpg';
const MEMORY_IMG = '/src/assets/images/minigame_memory_blue_1797622574732.jpg';
const SCRAMBLE_IMG = '/src/assets/images/minigame_scramble_blue_1797622574811.jpg';

const SCRAMBLE_POOL = VOCAB_ITEMS.filter(
  (v) => /^[a-zA-Z]{3,8}$/.test(v.en)
);

function getPoolByLevel(level: 'all' | LevelId): VocabItem[] {
  if (level === 'all') return VOCAB_ITEMS;
  const filtered = VOCAB_ITEMS.filter((v) => v.levelId === level);
  return filtered.length >= 6 ? filtered : VOCAB_ITEMS;
}

function createBlitzRound(level: 'all' | LevelId, excludeId?: string) {
  const pool = getPoolByLevel(level);
  const candidates = excludeId
    ? pool.filter((v) => v.id !== excludeId)
    : pool;
  const target = candidates[Math.floor(Math.random() * candidates.length)];
  const distractors = shuffleArray(
    pool.filter((v) => v.id !== target.id && v.ar !== target.ar)
  ).slice(0, 3);
  return {
    target,
    options: shuffleArray([target.ar, ...distractors.map((d) => d.ar)]),
  };
}

interface MemoryCard {
  uid: string;
  pairId: string;
  kind: 'en' | 'ar';
  label: string;
  audioText: string;
}

function createMemoryDeck(level: 'all' | LevelId): MemoryCard[] {
  const pool = getPoolByLevel(level);
  const chosen = shuffleArray(pool).slice(0, 6);
  const cards: MemoryCard[] = [];
  chosen.forEach((v) => {
    cards.push({
      uid: `en_${v.id}`,
      pairId: v.id,
      kind: 'en',
      label: v.en,
      audioText: v.en,
    });
    cards.push({
      uid: `ar_${v.id}`,
      pairId: v.id,
      kind: 'ar',
      label: v.ar,
      audioText: v.en,
    });
  });
  return shuffleArray(cards);
}

function createScrambleRound(level: 'all' | LevelId, excludeId?: string) {
  const pool = getPoolByLevel(level).filter((v) =>
    /^[a-zA-Z]{3,11}$/.test(v.en)
  );
  const source = pool.length >= 2 ? pool : SCRAMBLE_POOL;
  const candidates = excludeId
    ? source.filter((v) => v.id !== excludeId)
    : source;
  const word = candidates[Math.floor(Math.random() * candidates.length)];
  const rawLetters = word.en.toUpperCase().split('');
  let shuffled = shuffleArray(
    rawLetters.map((char, idx) => ({ id: idx, char }))
  );
  if (
    shuffled.map((l) => l.char).join('') === rawLetters.join('') &&
    rawLetters.length > 2
  ) {
    shuffled = [...shuffled.slice(1), shuffled[0]];
  }
  return { word, letters: shuffled };
}

export default function MiniGamesView({
  progress,
  onAddXp,
  onUpdateBlitzBest,
  onUpdateMemoryBest,
  onIncrementScrambleSolved,
}: MiniGamesViewProps) {
  const [activeGame, setActiveGame] = useState<MiniGameType | null>(null);
  const [levelFilter, setLevelFilter] = useState<'all' | LevelId>('all');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  // Blitz game state
  const [blitzTime, setBlitzTime] = useState(60);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzCombo, setBlitzCombo] = useState(0);
  const [blitzOver, setBlitzOver] = useState(false);
  const [blitzRound, setBlitzRound] = useState<{
    target: VocabItem;
    options: string[];
  }>(() => createBlitzRound('all'));
  const [blitzFlash, setBlitzFlash] = useState<'none' | 'good' | 'bad'>('none');

  // Memory game state
  const [memoryDeck, setMemoryDeck] = useState<MemoryCard[]>(() =>
    createMemoryDeck('all')
  );
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryWon, setMemoryWon] = useState(false);

  // Scramble game state
  const [scrambleRound, setScrambleRound] = useState(() =>
    createScrambleRound('all')
  );
  const [pickedLetters, setPickedLetters] = useState<
    { id: number; char: string }[]
  >([]);
  const [scrambleStatus, setScrambleStatus] = useState<
    'playing' | 'correct' | 'wrong'
  >('playing');
  const [scrambleHintShown, setScrambleHintShown] = useState(false);
  const [scrambleStreak, setScrambleStreak] = useState(0);

  // Blitz timer loop
  useEffect(() => {
    if (activeGame !== 'blitz' || blitzOver) return;
    if (blitzTime <= 0) {
      setBlitzOver(true);
      playSfx('victory', progress.soundEnabled);
      onUpdateBlitzBest(blitzScore);
      if (blitzScore > 0) {
        onAddXp(Math.min(60, Math.round(blitzScore / 2) + 5));
      }
      return;
    }
    const id = window.setInterval(() => {
      setBlitzTime((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    activeGame,
    blitzOver,
    blitzScore,
    blitzTime,
    onAddXp,
    onUpdateBlitzBest,
    progress.soundEnabled,
  ]);

  const startBlitz = () => {
    playSfx('tap', progress.soundEnabled);
    setBlitzTime(60);
    setBlitzScore(0);
    setBlitzCombo(0);
    setBlitzOver(false);
    setBlitzFlash('none');
    setBlitzRound(createBlitzRound(levelFilter));
    setActiveGame('blitz');
  };

  const handleBlitzAnswer = (option: string) => {
    if (blitzOver || blitzFlash !== 'none') return;
    if (option === blitzRound.target.ar) {
      playSfx('correct', progress.soundEnabled);
      speakEnglish(blitzRound.target.en, 1.0);
      const nextCombo = blitzCombo + 1;
      const points = 10 + Math.min(10, (nextCombo - 1) * 2);
      setBlitzCombo(nextCombo);
      setBlitzScore((s) => s + points);
      setBlitzFlash('good');
      setTimeout(() => {
        setBlitzFlash('none');
        setBlitzRound(createBlitzRound(levelFilter, blitzRound.target.id));
      }, 260);
    } else {
      playSfx('wrong', progress.soundEnabled);
      setBlitzCombo(0);
      setBlitzFlash('bad');
      setTimeout(() => {
        setBlitzFlash('none');
        setBlitzRound(createBlitzRound(levelFilter, blitzRound.target.id));
      }, 380);
    }
  };

  const startMemory = () => {
    playSfx('tap', progress.soundEnabled);
    setMemoryDeck(createMemoryDeck(levelFilter));
    setFlippedUids([]);
    setMatchedPairIds([]);
    setMemoryMoves(0);
    setMemoryWon(false);
    setActiveGame('memory');
  };

  const handleMemoryFlip = (card: MemoryCard) => {
    if (
      memoryWon ||
      flippedUids.length >= 2 ||
      flippedUids.includes(card.uid) ||
      matchedPairIds.includes(card.pairId)
    ) {
      return;
    }
    playSfx('flip', progress.soundEnabled);
    if (card.kind === 'en') {
      speakEnglish(card.audioText, 0.95);
    } else {
      speakArabic(card.label, 0.95);
    }
    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      const firstCard = memoryDeck.find((c) => c.uid === nextFlipped[0]);
      const secondCard = card;
      const nextMoves = memoryMoves + 1;
      setMemoryMoves(nextMoves);

      if (firstCard && firstCard.pairId === secondCard.pairId) {
        playSfx('match', progress.soundEnabled);
        const nextMatched = [...matchedPairIds, secondCard.pairId];
        setTimeout(() => {
          setMatchedPairIds(nextMatched);
          setFlippedUids([]);
          if (nextMatched.length === 6) {
            setMemoryWon(true);
            playSfx('victory', progress.soundEnabled);
            onUpdateMemoryBest(nextMoves);
            onAddXp(25);
          }
        }, 320);
      } else {
        setTimeout(() => {
          setFlippedUids([]);
        }, 680);
      }
    }
  };

  const startScramble = useCallback(() => {
    playSfx('tap', progress.soundEnabled);
    setScrambleRound(createScrambleRound(levelFilter));
    setPickedLetters([]);
    setScrambleStatus('playing');
    setScrambleHintShown(false);
    setActiveGame('scramble');
  }, [levelFilter, progress.soundEnabled]);

  const handlePickLetter = (letter: { id: number; char: string }) => {
    if (scrambleStatus !== 'playing') return;
    if (pickedLetters.some((l) => l.id === letter.id)) return;
    playSfx('tap', progress.soundEnabled);
    const nextPicked = [...pickedLetters, letter];
    setPickedLetters(nextPicked);

    const target = scrambleRound.word.en.toUpperCase();
    if (nextPicked.length === target.length) {
      const attempt = nextPicked.map((l) => l.char).join('');
      if (attempt === target) {
        playSfx('correct', progress.soundEnabled);
        speakEnglish(scrambleRound.word.en, 0.92);
        setScrambleStatus('correct');
        setScrambleStreak((s) => s + 1);
        onIncrementScrambleSolved();
        onAddXp(10);
      } else {
        playSfx('wrong', progress.soundEnabled);
        setScrambleStatus('wrong');
        setScrambleStreak(0);
        setTimeout(() => {
          setPickedLetters([]);
          setScrambleStatus('playing');
        }, 650);
      }
    }
  };

  const nextScrambleWord = () => {
    playSfx('tap', progress.soundEnabled);
    setScrambleRound(createScrambleRound(levelFilter, scrambleRound.word.id));
    setPickedLetters([]);
    setScrambleStatus('playing');
    setScrambleHintShown(false);
  };

  // Hub Landing
  if (!activeGame) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-sm font-semibold text-[#1D4ED8]">
              ألعاب سريعة · اختر مستواك وابدأ التحدي
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#141B29]">
              طوّر إنجليزيتك بالتحدّي واللعب
            </h1>
            <p className="text-base text-[#4E5B73]">
              ثلاث ألعاب سريعة تتكيّف مع مستواك من المبتدئ حتى المحترف لتثبيت المفردات والإملاء.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E9EEF5] rounded-xl self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setLevelFilter('all')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                levelFilter === 'all'
                  ? 'bg-white text-[#1D4ED8] shadow-sm'
                  : 'text-[#4E5B73] hover:text-[#141B29]'
              }`}
            >
              كل المستويات
            </button>
            {LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setLevelFilter(lvl.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  levelFilter === lvl.id
                    ? 'bg-white text-[#1D4ED8] shadow-sm'
                    : 'text-[#4E5B73] hover:text-[#141B29]'
                }`}
              >
                {lvl.titleAr}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Card 1: Blitz */}
          <article className="flex flex-col bg-white rounded-3xl border border-[#E0E7F1] overflow-hidden transition-colors hover:border-[#B8C8DF]">
            <div className="aspect-[4/3] bg-white border-b border-[#E6ECF5] overflow-hidden">
              {!imgErrors.blitz ? (
                <img
                  src={BLITZ_IMG}
                  alt="ساعة إيقاف زرقاء للعبة تحدي السرعة"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrors((prev) => ({ ...prev, blitz: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#EFF6FF] text-[#1D4ED8]">
                  <Clock className="w-16 h-16" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#4E5B73] tabular-nums">
                  60 ثانية · أعلى نتيجة: {progress.bestBlitzScore}
                </div>
                <h2 className="text-xl font-extrabold text-[#141B29]">
                  تحدي السرعة
                </h2>
                <p className="text-sm text-[#4E5B73] leading-relaxed">
                  اختر المعنى العربي الصحيح لأكبر عدد ممكن من الكلمات قبل انتهاء الوقت.
                </p>
              </div>
              <button
                type="button"
                onClick={startBlitz}
                className="game-btn-primary w-full py-3 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>ابدأ التحدي</span>
              </button>
            </div>
          </article>

          {/* Card 2: Memory */}
          <article className="flex flex-col bg-white rounded-3xl border border-[#E0E7F1] overflow-hidden transition-colors hover:border-[#B8C8DF]">
            <div className="aspect-[4/3] bg-white border-b border-[#E6ECF5] overflow-hidden">
              {!imgErrors.memory ? (
                <img
                  src={MEMORY_IMG}
                  alt="بطاقات ذاكرة زرقاء وبيضاء"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrors((prev) => ({ ...prev, memory: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#EFF6FF] text-[#1D4ED8]">
                  <Shuffle className="w-16 h-16" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#4E5B73] tabular-nums">
                  6 أزواج · أفضل أداء:{' '}
                  {progress.bestMemoryMoves
                    ? `${progress.bestMemoryMoves} محاولة`
                    : 'لم يُسجّل'}
                </div>
                <h2 className="text-xl font-extrabold text-[#141B29]">
                  لعبة الذاكرة
                </h2>
                <p className="text-sm text-[#4E5B73] leading-relaxed">
                  اقلب البطاقات الزرقاء والبيضاء وطابق كل كلمة إنجليزية بمعناها العربي.
                </p>
              </div>
              <button
                type="button"
                onClick={startMemory}
                className="game-btn-primary w-full py-3 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>العب الآن</span>
              </button>
            </div>
          </article>

          {/* Card 3: Word Scramble */}
          <article className="flex flex-col bg-white rounded-3xl border border-[#E0E7F1] overflow-hidden transition-colors hover:border-[#B8C8DF]">
            <div className="aspect-[4/3] bg-white border-b border-[#E6ECF5] overflow-hidden">
              {!imgErrors.scramble ? (
                <img
                  src={SCRAMBLE_IMG}
                  alt="مربعات حروف زرقاء وبيضاء للعبة تركيب الكلمات"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrors((prev) => ({ ...prev, scramble: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#EFF6FF] text-[#1D4ED8]">
                  <Zap className="w-16 h-16" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#4E5B73] tabular-nums">
                  إملاء تفاعلي · كلمات محلولة: {progress.scrambleSolved}
                </div>
                <h2 className="text-xl font-extrabold text-[#141B29]">
                  ترتيب الحروف
                </h2>
                <p className="text-sm text-[#4E5B73] leading-relaxed">
                  ركّب الحروف المبعثرة لكتابة الكلمة الإنجليزية الصحيحة مع النطق الصوتي.
                </p>
              </div>
              <button
                type="button"
                onClick={startScramble}
                className="game-btn-primary w-full py-3 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>ابدأ اللعب</span>
              </button>
            </div>
          </article>
        </div>
      </div>
    );
  }

  // Active Game 1: Blitz
  if (activeGame === 'blitz') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveGame(null)}
            className="game-btn-secondary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الألعاب</span>
          </button>

          <div className="flex items-center gap-4 text-sm font-extrabold tabular-nums">
            <span className="flex items-center gap-1.5 text-[#1D4ED8]">
              <Clock className="w-5 h-5" />
              {blitzTime} ث
            </span>
            <span className="flex items-center gap-1.5 text-[#141B29]">
              <Trophy className="w-5 h-5 text-[#B45309]" />
              {blitzScore}
            </span>
            {blitzCombo >= 2 && (
              <span className="text-[#B45309]">x{blitzCombo}</span>
            )}
          </div>
        </div>

        {blitzOver ? (
          <div className="bg-white rounded-3xl border border-[#E0E7F1] p-8 text-center space-y-5 animate-pop-in">
            <Trophy className="w-14 h-14 mx-auto text-[#B45309]" />
            <h2 className="text-3xl font-extrabold text-[#141B29]">
              انتهى الوقت!
            </h2>
            <p className="text-lg text-[#4E5B73]">
              حققت{' '}
              <span className="font-extrabold text-[#1D4ED8] tabular-nums">
                {blitzScore}
              </span>{' '}
              نقطة (أعلى نتيجة:{' '}
              <span className="tabular-nums font-bold">
                {Math.max(progress.bestBlitzScore, blitzScore)}
              </span>
              )
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={startBlitz}
                className="game-btn-primary px-7 py-3 rounded-2xl text-base font-extrabold flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>العب مرة أخرى</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="game-btn-secondary px-6 py-3 rounded-2xl text-base font-bold cursor-pointer"
              >
                عودة للألعاب
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="h-2.5 bg-[#EAF0F8] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] rounded-full transition-transform duration-300 origin-right"
                style={{ width: `${(blitzTime / 60) * 100}%` }}
              />
            </div>

            <div
              className={`bg-white rounded-3xl border-2 p-8 text-center space-y-4 transition-colors ${
                blitzFlash === 'good'
                  ? 'border-[#15803D] bg-[#F0FDF4]'
                  : blitzFlash === 'bad'
                    ? 'border-[#B91C1C] bg-[#FEF2F2] animate-shake'
                    : 'border-[#E0E7F1]'
              }`}
            >
              <div className="text-xs font-semibold text-[#4E5B73]">
                اختر المعنى الصحيح بأسرع وقت
              </div>
              <div className="font-en text-4xl sm:text-5xl font-extrabold text-[#1D4ED8]">
                {blitzRound.target.en}
              </div>
              <button
                type="button"
                onClick={() => speakEnglish(blitzRound.target.en, 1.0)}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E5B73] hover:text-[#1D4ED8] cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>استمع</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {blitzRound.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleBlitzAnswer(opt)}
                  className="game-tile rounded-2xl py-5 px-5 text-xl font-extrabold text-[#141B29] cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Active Game 2: Memory Cards
  if (activeGame === 'memory') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveGame(null)}
            className="game-btn-secondary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الألعاب</span>
          </button>

          <div className="flex items-center gap-5 text-sm font-extrabold tabular-nums">
            <span className="text-[#4E5B73]">
              المحاولات: <span className="text-[#141B29]">{memoryMoves}</span>
            </span>
            <span className="text-[#1D4ED8]">
              الأزواج: {matchedPairIds.length} / 6
            </span>
            <button
              type="button"
              onClick={startMemory}
              className="text-sm font-bold text-[#141B29] hover:text-[#1D4ED8] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة</span>
            </button>
          </div>
        </div>

        {memoryWon ? (
          <div className="bg-white rounded-3xl border border-[#E0E7F1] p-8 text-center space-y-5 animate-pop-in">
            <CheckCircle2 className="w-14 h-14 mx-auto text-[#15803D]" />
            <h2 className="text-3xl font-extrabold text-[#141B29]">
              ذاكرة قوية! طابقت كل البطاقات
            </h2>
            <p className="text-base text-[#4E5B73] tabular-nums">
              أتممت اللعبة في {memoryMoves} محاولة وحصلت على +25 نقطة خبرة.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={startMemory}
                className="game-btn-primary px-7 py-3 rounded-2xl text-base font-extrabold cursor-pointer"
              >
                جولة جديدة
              </button>
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="game-btn-secondary px-6 py-3 rounded-2xl text-base font-bold cursor-pointer"
              >
                عودة للألعاب
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
            {memoryDeck.map((card) => {
              const isMatched = matchedPairIds.includes(card.pairId);
              const isFaceUp = isMatched || flippedUids.includes(card.uid);
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleMemoryFlip(card)}
                  aria-label={isFaceUp ? card.label : 'بطاقة مخفية'}
                  className="flip-perspective h-28 sm:h-32 cursor-pointer focus-visible:outline-[#1D4ED8]"
                >
                  <div
                    className={`flip-inner ${isFaceUp ? 'is-flipped' : ''}`}
                  >
                    {/* Card back (Crimson red) */}
                    <div className="flip-face rounded-2xl bg-[#1D4ED8] border-b-4 border-[#1E3A8A] flex items-center justify-center text-white/90 font-extrabold text-2xl">
                      ؟
                    </div>
                    {/* Card front (Crisp white) */}
                    <div
                      className={`flip-face flip-back rounded-2xl border-2 flex flex-col items-center justify-center p-2 text-center ${
                        isMatched
                          ? 'bg-[#F0FDF4] border-[#15803D] text-[#14532D]'
                          : 'bg-white border-[#1D4ED8] text-[#141B29]'
                      }`}
                    >
                      <span
                        className={
                          card.kind === 'en'
                            ? 'font-en text-base sm:text-lg font-extrabold'
                            : 'text-base sm:text-lg font-extrabold'
                        }
                      >
                        {card.label}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Active Game 3: Word Scramble
  const targetLen = scrambleRound.word.en.length;
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveGame(null)}
          className="game-btn-secondary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>الألعاب</span>
        </button>

        <div className="flex items-center gap-4 text-sm font-extrabold tabular-nums">
          <span className="text-[#4E5B73]">
            محلولة: <span className="text-[#141B29]">{progress.scrambleSolved}</span>
          </span>
          {scrambleStreak > 0 && (
            <span className="text-[#B45309]">سلسلة {scrambleStreak}</span>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#E0E7F1] p-6 sm:p-8 text-center space-y-4">
        <div className="text-xs font-semibold text-[#4E5B73]">
          رتّب الحروف لكتابة هذه الكلمة بالإنجليزية
        </div>
        <div className="text-4xl font-extrabold text-[#141B29]">
          {scrambleRound.word.ar}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => speakEnglish(scrambleRound.word.en, 0.85)}
            className="game-btn-secondary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#1D4ED8]" />
            <span>استمع للكلمة</span>
          </button>
          <button
            type="button"
            onClick={() => setScrambleHintShown(true)}
            className="game-btn-secondary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-[#B45309]" />
            <span>تلميح النطق</span>
          </button>
        </div>

        {scrambleHintShown && (
          <div className="text-sm font-semibold text-[#B45309]">
            النطق التقريبي: {scrambleRound.word.pronunciationAr} · تبدأ بحرف{' '}
            <span className="font-en font-extrabold">
              {scrambleRound.word.en[0].toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Letter slots tray (LTR) */}
      <div
        dir="ltr"
        className={`flex flex-wrap items-center justify-center gap-2.5 min-h-[72px] ${
          scrambleStatus === 'wrong' ? 'animate-shake' : ''
        }`}
      >
        {Array.from({ length: targetLen }).map((_, idx) => {
          const picked = pickedLetters[idx];
          return (
            <button
              key={idx}
              type="button"
              disabled={!picked || scrambleStatus === 'correct'}
              onClick={() =>
                picked &&
                setPickedLetters((prev) =>
                  prev.filter((item) => item.id !== picked.id)
                )
              }
              className={`font-en w-12 h-14 sm:w-14 sm:h-16 rounded-2xl text-2xl font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
                scrambleStatus === 'correct'
                  ? 'bg-[#F0FDF4] border-2 border-[#15803D] text-[#14532D]'
                  : scrambleStatus === 'wrong'
                    ? 'bg-[#FEF2F2] border-2 border-[#B91C1C] text-[#991B1B]'
                    : picked
                      ? 'game-tile game-tile-selected'
                      : 'bg-white border-2 border-dashed border-[#CFD9E8]'
              }`}
            >
              {picked?.char || ''}
            </button>
          );
        })}
      </div>

      {/* Shuffled letter bank */}
      <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
        {scrambleRound.letters.map((letter) => {
          const used = pickedLetters.some((l) => l.id === letter.id);
          return (
            <button
              key={letter.id}
              type="button"
              disabled={used || scrambleStatus !== 'playing'}
              onClick={() => handlePickLetter(letter)}
              className={`font-en w-12 h-14 sm:w-14 sm:h-16 rounded-2xl text-2xl font-extrabold cursor-pointer transition-opacity ${
                used
                  ? 'bg-[#E9EEF5] text-transparent border border-[#D5DEEC] cursor-default'
                  : 'game-tile text-[#141B29]'
              }`}
            >
              {letter.char}
            </button>
          );
        })}
      </div>

      {/* Actions footer */}
      <div className="flex items-center justify-center gap-3 pt-2">
        {scrambleStatus === 'correct' ? (
          <button
            type="button"
            onClick={nextScrambleWord}
            className="game-btn-success px-8 py-3 rounded-2xl text-base font-extrabold cursor-pointer"
          >
            أحسنت! الكلمة التالية
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setPickedLetters([])}
              className="game-btn-secondary px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
            >
              مسح الحروف
            </button>
            <button
              type="button"
              onClick={nextScrambleWord}
              className="game-btn-secondary px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
            >
              كلمة أخرى
            </button>
          </>
        )}
      </div>
    </div>
  );
}
