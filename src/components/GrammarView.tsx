import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  GRAMMAR_RULES,
  GRAMMAR_TIERS,
  GrammarRule,
  GrammarTier,
} from '../data/grammar';
import { UserProgress } from '../types';
import { playSfx, speakEnglish } from '../utils/audio';
import CuteWhiteMascot, { MascotMood } from './CuteWhiteMascot';

const GRAMMAR_DONE_KEY = 'yalla_english_grammar_done_v1';

const RETRY_MESSAGES = [
  'حاول مرة أخرى!',
  'قريب جداً! جرّب خياراً آخر',
  'لا بأس، راجع القاعدة وجرّب ثانية',
  'تستطيع حلّها، ركّز في الصيغة',
];

const SUCCESS_MESSAGES = [
  'ممتاز! فهمت القاعدة 👍🏻',
  'أحسنت! إجابة دقيقة 👍🏻',
  'رائع جداً! استمر 👍🏻',
];

function loadDoneRules(): string[] {
  try {
    const raw = localStorage.getItem(GRAMMAR_DONE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDoneRules(ids: string[]) {
  try {
    localStorage.setItem(GRAMMAR_DONE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

interface GrammarViewProps {
  progress: UserProgress;
  onAddXp: (amount: number) => void;
}

export default function GrammarView({ progress, onAddXp }: GrammarViewProps) {
  const [tier, setTier] = useState<GrammarTier>('easy');
  const [openId, setOpenId] = useState<string>('g-to-be');
  const [doneIds, setDoneIds] = useState<string[]>(() => loadDoneRules());
  const [quizState, setQuizState] = useState<
    Record<
      string,
      {
        selected: string;
        isCorrect: boolean;
        message: string;
      }
    >
  >({});

  const visibleRules = GRAMMAR_RULES.filter((r) => r.tier === tier);
  const completedCount = doneIds.length;
  const totalCount = GRAMMAR_RULES.length;

  const handleSelectTier = (nextTier: GrammarTier) => {
    setTier(nextTier);
    const first = GRAMMAR_RULES.find((r) => r.tier === nextTier);
    if (first) setOpenId(first.id);
    playSfx('tap', progress.soundEnabled);
  };

  const handlePickOption = (rule: GrammarRule, option: string) => {
    const isCorrect = option === rule.quiz.correct;
    const msgList = isCorrect ? SUCCESS_MESSAGES : RETRY_MESSAGES;
    const message = msgList[Math.floor(Math.random() * msgList.length)];

    setQuizState((prev) => ({
      ...prev,
      [rule.id]: { selected: option, isCorrect, message },
    }));

    if (isCorrect) {
      // Joyful sound only on correct answers; wrong answers stay completely silent
      playSfx('correct', progress.soundEnabled);
      if (!doneIds.includes(rule.id)) {
        const nextDone = [...doneIds, rule.id];
        setDoneIds(nextDone);
        saveDoneRules(nextDone);
        onAddXp(15);
      }
    }
  };

  const handleResetRuleQuiz = (ruleId: string) => {
    setQuizState((prev) => {
      const copy = { ...prev };
      delete copy[ruleId];
      return copy;
    });
  };

  const tierDoneCount = (t: GrammarTier) =>
    GRAMMAR_RULES.filter((r) => r.tier === t && doneIds.includes(r.id)).length;

  const tierTotalCount = (t: GrammarTier) =>
    GRAMMAR_RULES.filter((r) => r.tier === t).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-6">
      {/* Header */}
      <section className="bg-white border border-[#DCE8F8] rounded-3xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(29,78,216,0.06)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-black text-[#141B29]">
              القواعد الأساسية من السهل إلى الصعب
            </h1>
            <p className="text-sm sm:text-base font-medium text-[#4E5B73]">
              شرح واضح بالعربي، أمثلة منطوقة، واختبار سريع لكل قاعدة بدون توتر.
            </p>
          </div>
          <div className="shrink-0 bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl px-4 py-2.5 text-center">
            <div className="text-xl font-black text-[#1D4ED8] tabular-nums">
              {completedCount}/{totalCount}
            </div>
            <div className="text-xs font-bold text-[#1E40AF]">قاعدة متقنة</div>
          </div>
        </div>

        {/* Tier Selector */}
        <div
          role="tablist"
          aria-label="مستوى القواعد"
          className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3"
        >
          {GRAMMAR_TIERS.map((t) => {
            const active = tier === t.id;
            const dCount = tierDoneCount(t.id);
            const tCount = tierTotalCount(t.id);
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleSelectTier(t.id)}
                className={`rounded-2xl border-2 px-3 py-3 text-right transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-[0_4px_0_#1E3A8A]'
                    : 'bg-[#F8FAFF] border-[#DCE8F8] text-[#141B29] hover:border-[#93C5FD]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-black">
                    {t.titleAr}
                  </span>
                  <span
                    className={`text-[11px] font-bold tabular-nums ${
                      active ? 'text-blue-100' : 'text-[#4E5B73]'
                    }`}
                  >
                    {dCount}/{tCount}
                  </span>
                </div>
                <div
                  className={`text-[11px] sm:text-xs font-semibold mt-0.5 ${
                    active ? 'text-blue-100' : 'text-[#4E5B73]'
                  }`}
                >
                  {t.badgeAr}
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-xs sm:text-sm font-semibold text-[#4E5B73]">
          {GRAMMAR_TIERS.find((t) => t.id === tier)?.descriptionAr}
        </p>
      </section>

      {/* Rules list */}
      <div className="space-y-4">
        {visibleRules.map((rule) => {
          const isOpen = openId === rule.id;
          const isDone = doneIds.includes(rule.id);
          const qState = quizState[rule.id];
          const mascotMood: MascotMood = qState
            ? qState.isCorrect
              ? 'happy'
              : 'oops'
            : 'idle';

          return (
            <article
              key={rule.id}
              className={`bg-white border-2 rounded-3xl transition-colors overflow-hidden ${
                isDone
                  ? 'border-[#93C5FD]'
                  : isOpen
                    ? 'border-[#1D4ED8]'
                    : 'border-[#DCE8F8]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setOpenId(isOpen ? '' : rule.id);
                  playSfx('tap', progress.soundEnabled);
                }}
                className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-right cursor-pointer hover:bg-[#F8FAFF] transition-colors"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center font-black text-base ${
                      isDone
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      rule.order
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-black text-[#141B29] leading-snug">
                      {rule.titleAr}
                    </h2>
                    <p className="text-xs sm:text-sm font-medium text-[#4E5B73] truncate">
                      {rule.subtitleAr}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[#1D4ED8]">
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="px-5 sm:px-6 pb-6 pt-1 space-y-5 border-t border-[#E8EEF8]">
                  {/* Formula block */}
                  <div
                    dir="ltr"
                    className="mt-4 bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] rounded-2xl px-4 py-3 text-center font-mono text-xs sm:text-sm font-bold tracking-wide"
                  >
                    {rule.formula}
                  </div>

                  {/* Explanation */}
                  <p className="text-sm sm:text-base font-medium text-[#1F2937] leading-relaxed">
                    {rule.explanationAr}
                  </p>

                  {/* Tip */}
                  <div className="flex items-start gap-2.5 bg-[#F8FAFF] border border-[#DCE8F8] rounded-2xl px-4 py-3">
                    <Lightbulb className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-1" />
                    <p className="text-xs sm:text-sm font-semibold text-[#1E3A8A] leading-relaxed">
                      {rule.keyTipAr}
                    </p>
                  </div>

                  {/* Examples */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-extrabold text-[#4E5B73]">
                      أمثلة تطبيقية (اضغط للسماع)
                    </h3>
                    <div className="space-y-2">
                      {rule.examples.map((ex, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => speakEnglish(ex.en, 0.92)}
                          className="w-full flex items-center justify-between gap-3 bg-[#F8FAFF] hover:bg-[#EFF6FF] border border-[#DCE8F8] rounded-2xl px-4 py-3 text-right transition-colors cursor-pointer"
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div
                              dir="ltr"
                              className="text-left text-sm sm:text-base font-extrabold text-[#141B29]"
                            >
                              {ex.en}
                            </div>
                            <div className="text-xs sm:text-sm font-medium text-[#4E5B73]">
                              {ex.ar}
                            </div>
                          </div>
                          <span className="w-9 h-9 rounded-xl bg-white border border-[#BFDBFE] flex items-center justify-center text-[#1D4ED8] shrink-0">
                            <Volume2 className="w-4 h-4" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interactive quick-check with cute white mascot behind the choices */}
                  <div className="bg-[#F6F9FF] border border-[#DCE8F8] rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#1D4ED8]">
                        اختبر فهمك بسرعة (+15 XP)
                      </span>
                      {qState && (
                        <button
                          type="button"
                          onClick={() => handleResetRuleQuiz(rule.id)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#4E5B73] hover:text-[#1D4ED8] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>إعادة</span>
                        </button>
                      )}
                    </div>

                    <p className="text-sm font-bold text-[#141B29]">
                      {rule.quiz.promptAr}
                    </p>
                    <div
                      dir="ltr"
                      className="text-left text-base sm:text-lg font-black text-[#1E3A8A] bg-white border border-[#DCE8F8] rounded-xl px-4 py-2.5"
                    >
                      {rule.quiz.promptEn}
                    </div>

                    {/* Choices wrapper with CuteWhiteMascot placed directly behind the choices */}
                    <div className="relative pt-3 pb-3 min-h-[150px] flex flex-col justify-center">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0"
                      >
                        <div className="opacity-65 sm:opacity-75">
                          <CuteWhiteMascot
                            mood={mascotMood}
                            size="md"
                            variant="backdrop"
                          />
                        </div>
                      </div>

                      <div
                        className={`relative z-10 grid gap-2.5 ${
                          rule.quiz.options.length === 3
                            ? 'grid-cols-3'
                            : 'grid-cols-2'
                        }`}
                      >
                        {rule.quiz.options.map((opt) => {
                          const picked = qState?.selected === opt;
                          const isAnswer = opt === rule.quiz.correct;
                          let cls =
                            'bg-white/80 backdrop-blur-[2px] border-[#DCE8F8] text-[#141B29] hover:border-[#60A5FA]';
                          if (qState) {
                            if (picked && qState.isCorrect) {
                              cls =
                                'bg-[#DCFCE7]/90 border-[#16A34A] text-[#14532D]';
                            } else if (picked && !qState.isCorrect) {
                              cls =
                                'bg-[#FEF2F2]/90 border-[#DC2626] text-[#7F1D1D]';
                            } else if (qState.isCorrect && isAnswer) {
                              cls =
                                'bg-[#DCFCE7]/90 border-[#16A34A] text-[#14532D]';
                            }
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              dir="ltr"
                              onClick={() => handlePickOption(rule, opt)}
                              className={`border-2 rounded-2xl py-3 px-3 text-sm sm:text-base font-extrabold transition-all cursor-pointer shadow-[0_3px_0_rgba(29,78,216,0.08)] active:translate-y-[1px] ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {qState && (
                      <div
                        className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-bold leading-relaxed ${
                          qState.isCorrect
                            ? 'bg-[#F0FDF4] border border-[#86EFAC] text-[#14532D]'
                            : 'bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A]'
                        }`}
                      >
                        <div>{qState.message}</div>
                        {qState.isCorrect && (
                          <div className="mt-1 font-medium text-[#166534]">
                            {rule.quiz.noteAr}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
