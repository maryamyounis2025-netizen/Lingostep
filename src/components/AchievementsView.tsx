import { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Crown,
  Flame,
  RotateCcw,
  Star,
  Zap,
} from 'lucide-react';
import { LEVELS, STAGES, VOCAB_ITEMS } from '../data/curriculum';
import { UserProgress } from '../types';
import { getRankInfo } from '../utils/storage';

interface AchievementsViewProps {
  progress: UserProgress;
  onResetProgress: () => void;
}

export default function AchievementsView({
  progress,
  onResetProgress,
}: AchievementsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const rank = getRankInfo(progress.xp);
  const completedStages = STAGES.filter(
    (s) => progress.stageProgress[s.id]?.completed
  ).length;
  const totalStars = Object.values(progress.stageProgress).reduce(
    (sum, s) => sum + (s?.stars || 0),
    0
  );

  const levelSummaries = LEVELS.map((lvl) => {
    const stages = STAGES.filter((s) => s.levelId === lvl.id);
    const done = stages.filter((s) => progress.stageProgress[s.id]?.completed).length;
    const stars = stages.reduce(
      (sum, s) => sum + (progress.stageProgress[s.id]?.stars || 0),
      0
    );
    return {
      ...lvl,
      done,
      total: stages.length,
      stars,
      maxStars: stages.length * 3,
      pct: Math.round((done / Math.max(1, stages.length)) * 100),
      completedAll: done === stages.length && stages.length > 0,
    };
  });

  const badges = [
    {
      id: 'first_step',
      title: 'خطوة أولى',
      desc: 'أكمل أول مرحلة في أي مستوى',
      unlocked: completedStages >= 1,
      icon: Star,
    },
    {
      id: 'beginner_done',
      title: 'إتقان المبتدئ (A1)',
      desc: 'أتمّ جميع مراحل مستوى المبتدئ',
      unlocked: Boolean(levelSummaries.find((l) => l.id === 'beginner')?.completedAll),
      icon: Crown,
    },
    {
      id: 'intermediate_done',
      title: 'بطل المتوسط (B1)',
      desc: 'أتمّ جميع مراحل المستوى المتوسط',
      unlocked: Boolean(
        levelSummaries.find((l) => l.id === 'intermediate')?.completedAll
      ),
      icon: Award,
    },
    {
      id: 'advanced_done',
      title: 'نجم المتقدم (B2)',
      desc: 'أتمّ جميع مراحل المستوى المتقدم',
      unlocked: Boolean(levelSummaries.find((l) => l.id === 'advanced')?.completedAll),
      icon: Zap,
    },
    {
      id: 'pro_done',
      title: 'وسام الاحتراف (C1)',
      desc: 'أتمّ جميع مراحل مستوى المحترف',
      unlocked: Boolean(levelSummaries.find((l) => l.id === 'pro')?.completedAll),
      icon: Crown,
    },
    {
      id: 'vocab_collector',
      title: 'جامع الكلمات',
      desc: 'أتقن 25 كلمة إنجليزية أو أكثر',
      unlocked: progress.masteredVocabIds.length >= 25,
      icon: BookOpen,
    },
    {
      id: 'speed_runner',
      title: 'قناص السرعة',
      desc: 'سجّل 60 نقطة أو أكثر في تحدي السرعة',
      unlocked: progress.bestBlitzScore >= 60,
      icon: Zap,
    },
    {
      id: 'perfectionist',
      title: 'دقة كاملة',
      desc: 'أنهِ درساً بدون أي خطأ (100%)',
      unlocked: progress.perfectLessons >= 1,
      icon: Award,
    },
    {
      id: 'streak_hero',
      title: 'مواظبة يومية',
      desc: 'حافظ على سلسلة 3 أيام متواصلة',
      unlocked: progress.streak >= 3,
      icon: Flame,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-1.5">
        <div className="text-sm font-semibold text-[#1D4ED8]">
          المستوى {rank.level} · {rank.titleAr}
        </div>
        <h1 className="text-3xl font-extrabold text-[#141B29]">
          إنجازاتك وإحصاءاتك
        </h1>
      </div>

      {/* Summary Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E0E7F1] p-5 space-y-1">
          <div className="text-3xl font-extrabold text-[#1D4ED8] tabular-nums">
            {progress.xp}
          </div>
          <div className="text-sm font-semibold text-[#4E5B73]">
            إجمالي النقاط (XP)
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E0E7F1] p-5 space-y-1">
          <div className="text-3xl font-extrabold text-[#B45309] tabular-nums">
            {totalStars} / {STAGES.length * 3}
          </div>
          <div className="text-sm font-semibold text-[#4E5B73]">
            النجوم المجموعة
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E0E7F1] p-5 space-y-1">
          <div className="text-3xl font-extrabold text-[#141B29] tabular-nums">
            {progress.masteredVocabIds.length} / {VOCAB_ITEMS.length}
          </div>
          <div className="text-sm font-semibold text-[#4E5B73]">
            كلمات متقنة
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E0E7F1] p-5 space-y-1">
          <div className="text-3xl font-extrabold text-[#141B29] tabular-nums">
            {progress.bestBlitzScore}
          </div>
          <div className="text-sm font-semibold text-[#4E5B73]">
            أعلى نتيجة سرعة
          </div>
        </div>
      </section>

      {/* Progress by Proficiency Level */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#141B29]">
          تقدّمك حسب المستوى
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {levelSummaries.map((lvl) => (
            <div
              key={lvl.id}
              className="bg-white rounded-2xl border border-[#E0E7F1] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="font-extrabold text-lg text-[#141B29]">
                  {lvl.titleAr}
                </div>
                <span className="font-en text-xs font-extrabold text-[#1D4ED8]">
                  {lvl.code}
                </span>
              </div>
              <div className="h-2.5 bg-[#EAF0F8] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1D4ED8] rounded-full"
                  style={{ width: `${Math.max(lvl.done > 0 ? 6 : 0, lvl.pct)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#4E5B73] tabular-nums">
                <span>
                  {lvl.done}/{lvl.total} مرحلة
                </span>
                <span>
                  {lvl.stars}/{lvl.maxStars} نجمة
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Badges grid */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#141B29]">الأوسمة</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 flex items-center gap-4 ${
                  badge.unlocked
                    ? 'bg-white border-[#BFDBFE]'
                    : 'bg-[#F2F5FA] border-[#E0E7F1] opacity-75'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                    badge.unlocked
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#DEE6F1] text-[#707E96]'
                  }`}
                >
                  <Icon className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-extrabold text-[#141B29]">
                      {badge.title}
                    </h3>
                    {badge.unlocked && (
                      <Check className="w-4 h-4 text-[#15803D]" strokeWidth={3} />
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#4E5B73] mt-0.5">
                    {badge.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Safe inline Reset control (no window.confirm) */}
      <section className="pt-6 border-t border-[#E0E7F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-extrabold text-[#141B29]">
            إعادة ضبط التقدم
          </div>
          <p className="text-xs text-[#4E5B73]">
            يمسح جميع النقاط والمراحل المحفوظة محلياً لتبدأ من المرحلة الأولى.
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="game-btn-primary px-4 py-2 rounded-xl text-sm font-bold cursor-pointer"
            >
              تأكيد المسح
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="game-btn-secondary px-4 py-2 rounded-xl text-sm font-bold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="game-btn-secondary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>البدء من جديد</span>
          </button>
        )}
      </section>
    </div>
  );
}
