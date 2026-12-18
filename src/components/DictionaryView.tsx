import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  List,
  Search,
  Turtle,
  Volume2,
} from 'lucide-react';
import { LEVEL_MAP, LEVELS, VOCAB_ITEMS } from '../data/curriculum';
import { UserProgress } from '../types';
import { playSfx, speakArabic, speakEnglish } from '../utils/audio';

interface DictionaryViewProps {
  progress: UserProgress;
}

export default function DictionaryView({ progress }: DictionaryViewProps) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [mode, setMode] = useState<'list' | 'flashcards'>('list');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const masteredSet = useMemo(
    () => new Set(progress.masteredVocabIds),
    [progress.masteredVocabIds]
  );

  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VOCAB_ITEMS.filter((item) => {
      if (levelFilter === 'mastered' && !masteredSet.has(item.id)) return false;
      if (
        levelFilter !== 'all' &&
        levelFilter !== 'mastered' &&
        item.levelId !== levelFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.en.toLowerCase().includes(q) ||
        item.ar.includes(q) ||
        item.pronunciationAr.includes(q)
      );
    });
  }, [levelFilter, masteredSet, search]);

  const safeCardIdx =
    filteredWords.length > 0 ? cardIdx % filteredWords.length : 0;
  const activeCard = filteredWords[safeCardIdx];

  const handleSelectFilter = (val: string) => {
    setLevelFilter(val);
    setCardIdx(0);
    setFlipped(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-sm font-semibold text-[#1D4ED8] tabular-nums">
            قاموسي · {progress.masteredVocabIds.length} كلمة متقنة من{' '}
            {VOCAB_ITEMS.length}
          </div>
          <h1 className="text-3xl font-extrabold text-[#141B29]">
            بنك الكلمات والنطق الصوتي
          </h1>
        </div>

        {/* Interactive segmented mode toggle */}
        <div className="inline-flex items-center p-1 bg-[#E9EEF5] rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('list')}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              mode === 'list'
                ? 'bg-white text-[#1D4ED8] shadow-sm'
                : 'text-[#4E5B73] hover:text-[#141B29]'
            }`}
          >
            <List className="w-4 h-4" />
            <span>القائمة</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('flashcards');
              setFlipped(false);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              mode === 'flashcards'
                ? 'bg-white text-[#1D4ED8] shadow-sm'
                : 'text-[#4E5B73] hover:text-[#141B29]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>بطاقات مراجعة</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#4E5B73] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCardIdx(0);
              setFlipped(false);
            }}
            placeholder="ابحث بالعربية أو الإنجليزية..."
            className="w-full bg-white border border-[#E0E7F1] rounded-xl pr-10 pl-4 py-2.5 text-sm font-semibold text-[#141B29] placeholder:text-[#707E96] focus:border-[#1D4ED8]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#E9EEF5] rounded-xl">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'mastered', label: 'المتقنة' },
            ...LEVELS.map((l) => ({ id: l.id, label: l.titleAr })),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                levelFilter === tab.id
                  ? 'bg-white text-[#1D4ED8] shadow-sm'
                  : 'text-[#4E5B73] hover:text-[#141B29]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredWords.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E0E7F1] p-12 text-center space-y-2">
          <div className="text-lg font-extrabold text-[#141B29]">
            لا توجد كلمات مطابقة للبحث
          </div>
          <p className="text-sm text-[#4E5B73]">
            جرّب تغيير كلمة البحث أو اختيار وحدة أخرى.
          </p>
        </div>
      ) : mode === 'flashcards' && activeCard ? (
        <div className="max-w-xl mx-auto py-4 space-y-6">
          <div className="text-center text-sm font-bold text-[#4E5B73] tabular-nums">
            بطاقة {safeCardIdx + 1} من {filteredWords.length} · اضغط على البطاقة لقلبها
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx('flip', progress.soundEnabled);
              setFlipped((f) => !f);
            }}
            className="flip-perspective w-full h-72 sm:h-80 cursor-pointer block"
          >
            <div className={`flip-inner ${flipped ? 'is-flipped' : ''}`}>
              {/* Front: English */}
              <div className="flip-face bg-white rounded-3xl border-2 border-[#E0E7F1] flex flex-col items-center justify-center p-8 gap-3">
                <div className="text-xs font-bold text-[#1D4ED8]">
                  {activeCard.partOfSpeech}
                </div>
                <div className="font-en text-4xl sm:text-5xl font-extrabold text-[#141B29]">
                  {activeCard.en}
                </div>
                <div className="text-base font-semibold text-[#4E5B73]">
                  ({activeCard.pronunciationAr})
                </div>
                <div className="text-xs font-semibold text-[#707E96] pt-2">
                  اضغط لرؤية المعنى والمثال
                </div>
              </div>

              {/* Back: Arabic + Example */}
              <div className="flip-face flip-back bg-[#1D4ED8] text-white rounded-3xl flex flex-col items-center justify-center p-8 gap-4 text-center">
                <div className="text-4xl font-extrabold">{activeCard.ar}</div>
                <div className="w-12 h-0.5 bg-white/30 rounded-full" />
                <div className="font-en text-lg font-bold text-white/95">
                  {activeCard.exampleEn}
                </div>
                <div className="text-sm font-semibold text-white/85">
                  {activeCard.exampleAr}
                </div>
              </div>
            </div>
          </button>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIdx(
                  (i) => (i - 1 + filteredWords.length) % filteredWords.length
                );
              }}
              className="game-btn-secondary px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-1 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
              <span>السابقة</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => speakEnglish(activeCard.en, 0.92)}
                className="game-btn-primary px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>إنجليزي</span>
              </button>
              <button
                type="button"
                onClick={() => speakArabic(activeCard.ar, 0.95)}
                className="game-btn-secondary px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#1D4ED8]" />
                <span>عربي</span>
              </button>
              <button
                type="button"
                onClick={() => speakEnglish(activeCard.en, 0.6)}
                aria-label="نطق إنجليزي بطيء"
                className="game-btn-secondary p-3 rounded-2xl cursor-pointer"
              >
                <Turtle className="w-5 h-5 text-[#1D4ED8]" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => (i + 1) % filteredWords.length);
              }}
              className="game-btn-secondary px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>التالية</span>
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWords.map((item) => {
            const isMastered = masteredSet.has(item.id);
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-[#E0E7F1] p-5 flex flex-col justify-between gap-4 hover:border-[#B8C8DF] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#4E5B73] mb-1">
                      <span>{LEVEL_MAP[item.levelId].titleAr}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.partOfSpeech}</span>
                      {isMastered && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-[#15803D] font-bold">متقنة</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-en text-2xl font-extrabold text-[#1D4ED8] text-right">
                      {item.en}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-lg font-extrabold text-[#141B29]">
                        {item.ar}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakArabic(item.ar, 0.95)}
                        aria-label={`استمع إلى النطق العربي لكلمة ${item.ar}`}
                        className="w-7 h-7 rounded-lg bg-[#EEF2F7] text-[#4E5B73] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-xs font-semibold text-[#4E5B73] mt-1">
                      النطق: {item.pronunciationAr}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakEnglish(item.en, 0.92)}
                      aria-label={`استمع إلى ${item.en}`}
                      className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglish(item.en, 0.6)}
                      aria-label={`استمع ببطء إلى ${item.en}`}
                      className="w-10 h-9 rounded-xl bg-[#EEF2F7] text-[#4E5B73] hover:text-[#1D4ED8] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Turtle className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EAF0F8] space-y-0.5">
                  <div className="font-en text-sm font-semibold text-[#141B29] text-right">
                    {item.exampleEn}
                  </div>
                  <div className="text-xs text-[#4E5B73]">{item.exampleAr}</div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
