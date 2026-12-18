import {
  BookText,
  Check,
  Crown,
  Flame,
  Heart,
  Lock,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  Award,
} from 'lucide-react';
import { LEVELS, STAGES, UNITS } from '../data/curriculum';
import { LevelId, Stage, UserProgress } from '../types';
import {
  getNextRecommendedStageId,
  getRankInfo,
  isStageUnlocked,
} from '../utils/storage';
import CuteWhiteMascot from './CuteWhiteMascot';

interface LearningPathViewProps {
  progress: UserProgress;
  userName?: string;
  onStartStage: (stageId: string) => void;
  onSelectLevel: (levelId: LevelId) => void;
  onToggleSound: () => void;
  onRefillHearts: () => void;
  onOpenGrammar?: () => void;
}

export default function LearningPathView({
  progress,
  userName,
  onStartStage,
  onSelectLevel,
  onToggleSound,
  onRefillHearts,
  onOpenGrammar,
}: LearningPathViewProps) {

  const selectedLevel: LevelId = progress.selectedLevel || 'beginner';
  const activeLevelInfo =
    LEVELS.find((l) => l.id === selectedLevel) || LEVELS[0];

  const nextStageId = getNextRecommendedStageId(progress, selectedLevel);
  const nextStage = STAGES.find((s) => s.id === nextStageId) || STAGES[0];
  const rank = getRankInfo(progress.xp);
  const completedCount = STAGES.filter(
    (s) => progress.stageProgress[s.id]?.completed
  ).length;
  const totalStars = Object.values(progress.stageProgress).reduce(
    (sum, item) => sum + (item?.stars || 0),
    0
  );
  const visibleUnits = UNITS.filter((u) => u.levelId === selectedLevel);

  const renderStageNode = (stage: Stage, idxInUnit: number) => {
    const unlocked = isStageUnlocked(stage.id, progress);
    const stageData = progress.stageProgress[stage.id];
    const completed = Boolean(stageData?.completed);
    const stars = stageData?.stars || 0;
    const isCurrent = stage.id === nextStageId && !completed;

    // Subtle zigzag offset on desktop so the learning map feels like a fun board game path
    const offsetClasses = [
      'sm:translate-x-0',
      'sm:-translate-x-10',
      'sm:translate-x-10',
      'sm:translate-x-0',
    ];
    const offsetClass = offsetClasses[idxInUnit % offsetClasses.length];

    return (
      <div
        key={stage.id}
        className={`relative flex flex-col items-center ${offsetClass}`}
      >
        <div
          onClick={() => unlocked && onStartStage(stage.id)}
          role={unlocked ? 'button' : undefined}
          tabIndex={unlocked ? 0 : undefined}
          onKeyDown={(e) => {
            if (unlocked && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onStartStage(stage.id);
            }
          }}
          className={`flex flex-col sm:flex-row items-center gap-4 sm:gap-5 w-full max-w-xl bg-white rounded-2xl border border-[#E0E7F1] p-4 sm:p-5 transition-colors ${
            unlocked
              ? 'cursor-pointer hover:border-[#1D4ED8] hover:bg-[#F8FBFF]'
              : 'opacity-80'
          }`}
        >
          {/* Game milestone circular button */}
          <button
            type="button"
            disabled={!unlocked}
            onClick={(e) => {
              e.stopPropagation();
              if (unlocked) onStartStage(stage.id);
            }}
            aria-label={
              unlocked
                ? `ابدأ المرحلة ${stage.order}: ${stage.titleAr}`
                : `المرحلة ${stage.order} مغلقة`
            }
            className={`relative w-16 h-16 shrink-0 rounded-2xl flex items-center justify-center font-extrabold text-xl cursor-pointer transition-transform ${
              !unlocked
                ? 'bg-[#EDF2F7] text-[#7C8AA2] border-b-4 border-[#D2DBE8] cursor-not-allowed'
                : completed
                  ? 'bg-[#1D4ED8] text-white border-b-4 border-[#1E3A8A] active:translate-y-[2px]'
                  : isCurrent
                    ? 'bg-[#1D4ED8] text-white border-b-4 border-[#1E3A8A] ring-4 ring-[#1D4ED8]/15 active:translate-y-[2px]'
                    : 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] border-b-4 border-b-[#93C5FD] active:translate-y-[2px]'
            }`}
          >
            {!unlocked ? (
              <Lock className="w-6 h-6" />
            ) : stage.isBoss ? (
              <Crown className="w-7 h-7" />
            ) : completed ? (
              <Check className="w-7 h-7" strokeWidth={3} />
            ) : (
              <span className="tabular-nums">{stage.order}</span>
            )}
          </button>

          {/* Stage info */}
          <div className="flex-1 text-center sm:text-right min-w-0">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-semibold text-[#4E5B73] mb-0.5">
              <span>المرحلة {stage.order}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">+{stage.xpReward} نقطة</span>
              {stage.isBoss && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1D4ED8] font-bold">تحدي مميز</span>
                </>
              )}
            </div>
            <h3 className="text-lg font-bold text-[#141B29] leading-snug">
              {stage.titleAr}
            </h3>
            <p className="text-sm text-[#4E5B73] mt-0.5">
              {stage.subtitleAr}
            </p>

            {/* Earned stars row */}
            <div
              className="flex items-center justify-center sm:justify-start gap-1 mt-2"
              aria-label={`${stars} من 3 نجوم`}
            >
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-4 h-4 ${
                    n <= stars
                      ? 'text-[#B45309] fill-[#F59E0B]'
                      : 'text-[#D2DBE8]'
                  }`}
                />
              ))}
              {completed && stageData && (
                <span className="text-xs font-semibold text-[#4E5B73] mr-1.5 tabular-nums">
                  أفضل دقة {stageData.bestAccuracy}%
                </span>
              )}
            </div>
          </div>

          {/* Action button */}
          <div className="shrink-0">
            <button
              type="button"
              disabled={!unlocked}
              onClick={(e) => {
                e.stopPropagation();
                if (unlocked) onStartStage(stage.id);
              }}
              className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                !unlocked
                  ? 'bg-[#EDF2F7] text-[#7C8AA2] cursor-not-allowed'
                  : completed
                    ? 'game-btn-secondary'
                    : 'game-btn-primary'
              }`}
            >
              {!unlocked ? (
                <span>مغلقة</span>
              ) : completed ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>إعادة</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>العب</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Clean blue & white Hero banner (mascot moved behind choice cards) */}
      <section className="relative bg-gradient-to-bl from-[#EFF6FF] via-[#F9FBFF] to-[#FFFFFF] rounded-3xl border border-[#DCE8F8] p-6 sm:p-9 lg:p-11 overflow-hidden">
        {/* Decorative subtle geometric accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -left-16 w-72 h-72 rounded-full bg-[#DBEAFE]/40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/4 w-48 h-48 rounded-full border-2 border-dashed border-[#BFDBFE]/55"
        />

        {/* Foreground hero text & actions */}
        <div className="relative z-10 max-w-2xl flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#1D4ED8]">
              {userName && (
                <>
                  <span>مرحباً يا {userName}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>المستوى {rank.level}</span>
              <span aria-hidden="true">·</span>
              <span>{rank.titleAr}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#141B29] leading-tight [text-wrap:balance]">
              تعلّم الإنجليزية خطوة بخطوة كأنها لعبة ممتعة
            </h1>
            <p className="text-base text-[#364155] leading-relaxed max-w-xl">
              مراحل قصيرة، نطق صوتي واضح بالعربية والإنجليزية، وتمارين تفاعلية ممتعة من المبتدئ إلى المحترف.
            </p>
          </div>

          {/* Rank XP bar */}
          <div className="space-y-2 max-w-md">
            <div className="flex items-center justify-between text-xs font-bold text-[#364155]">
              <span>التقدم للمستوى التالي</span>
              <span className="tabular-nums text-[#141B29]">
                {progress.xp} / {rank.nextXp} نقطة
              </span>
            </div>
            <div className="h-3 bg-[#E3ECF7] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] rounded-full transition-transform duration-300 origin-right"
                style={{ width: `${Math.max(4, rank.progressPercent)}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onStartStage(nextStage.id)}
              className="game-btn-primary px-7 py-3 rounded-2xl text-base font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>ابدأ: {nextStage.titleAr}</span>
            </button>

            {onOpenGrammar && (
              <button
                type="button"
                onClick={onOpenGrammar}
                className="game-btn-secondary px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 cursor-pointer"
              >
                <BookText className="w-4 h-4 text-[#1D4ED8]" />
                <span>تعلّم القواعد</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              className="game-btn-secondary px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 cursor-pointer"
              aria-pressed={progress.soundEnabled}
            >
              {progress.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-[#1D4ED8]" />
                  <span>الأصوات مفعّلة</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-[#4E5B73]" />
                  <span>الأصوات مكتومة</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Clean 4-column unboxed KPI strip */}
      <section
        aria-label="ملخص تقدمك"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white rounded-2xl border border-[#E0E7F1] p-5"
      >
        <div className="flex items-center gap-3.5 px-2">
          <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#141B29] tabular-nums leading-none">
              {progress.xp}
            </div>
            <div className="text-xs font-semibold text-[#4E5B73] mt-1">
              نقاط الخبرة
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3.5 px-2">
          <div className="w-11 h-11 rounded-xl bg-[#FFFBEB] text-[#B45309] flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#141B29] tabular-nums leading-none">
              {progress.streak}
            </div>
            <div className="text-xs font-semibold text-[#4E5B73] mt-1">
              {progress.streak === 1 ? 'يوم متواصل' : 'أيام متواصلة'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3.5 px-2">
          <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 fill-[#1D4ED8]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-extrabold text-[#141B29] tabular-nums leading-none">
                {progress.hearts}/{progress.maxHearts}
              </span>
              {progress.hearts < progress.maxHearts && (
                <button
                  type="button"
                  onClick={onRefillHearts}
                  className="text-xs font-bold text-[#1D4ED8] underline underline-offset-2 cursor-pointer"
                >
                  تعبئة
                </button>
              )}
            </div>
            <div className="text-xs font-semibold text-[#4E5B73] mt-1">
              القلوب المتبقية
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3.5 px-2">
          <div className="w-11 h-11 rounded-xl bg-[#FFFBEB] text-[#B45309] flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 fill-[#F59E0B]" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#141B29] tabular-nums leading-none">
              {completedCount}/{STAGES.length}
            </div>
            <div className="text-xs font-semibold text-[#4E5B73] mt-1 tabular-nums">
              مراحل · {totalStars} نجمة
            </div>
          </div>
        </div>
      </section>

      {/* Proficiency Level Selector (Beginner -> Pro) */}
      <section aria-label="اختر المستوى" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#141B29]">
              اختر مستواك: من المبتدئ إلى المحترف
            </h2>
            <p className="text-sm text-[#4E5B73] mt-0.5">
              يمكنك الانتقال بحرية بين المستويات في أي وقت وبدء المرحلة الأولى من كل مستوى مباشرةً.
            </p>
          </div>
          <div className="text-xs font-bold text-[#1D4ED8] whitespace-nowrap shrink-0">
            المستوى الحالي: {activeLevelInfo.titleAr} ({activeLevelInfo.code})
          </div>
        </div>

        <div className="relative pt-4 pb-2">
          {/* Cute white mascot peeking directly behind the level choice cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden z-0 opacity-65 sm:opacity-75"
          >
            <CuteWhiteMascot mood="idle" size="lg" variant="backdrop" />
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {LEVELS.map((lvl) => {
              const levelStages = STAGES.filter((s) => s.levelId === lvl.id);
              const doneCount = levelStages.filter(
                (s) => progress.stageProgress[s.id]?.completed
              ).length;
              const pct = Math.round(
                (doneCount / Math.max(1, levelStages.length)) * 100
              );
              const isSelected = lvl.id === selectedLevel;

              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onSelectLevel(lvl.id)}
                  className={`text-right rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 cursor-pointer transition-colors border-2 border-b-4 active:translate-y-[1px] ${
                    isSelected
                      ? 'bg-[#1D4ED8]/95 text-white border-[#1D4ED8] border-b-[#1E3A8A]'
                      : 'bg-white/75 backdrop-blur-[2px] text-[#141B29] border-[#E0E7F1] border-b-[#CBD5E4] hover:border-[#1D4ED8]'
                  }`}
                >
                <div className="space-y-1">
                  <div
                    className={`flex items-center justify-between text-xs font-bold ${
                      isSelected ? 'text-white/85' : 'text-[#1D4ED8]'
                    }`}
                  >
                    <span>المستوى {lvl.order}</span>
                    <span className="font-en">{lvl.code}</span>
                  </div>
                  <div className="text-xl font-extrabold leading-tight">
                    {lvl.titleAr}
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isSelected ? 'text-white/90' : 'text-[#4E5B73]'
                    }`}
                  >
                    {lvl.descriptionAr}
                  </p>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div
                    className={`flex items-center justify-between text-xs font-bold tabular-nums ${
                      isSelected ? 'text-white/90' : 'text-[#4E5B73]'
                    }`}
                  >
                    <span>
                      {doneCount} / {levelStages.length} مراحل
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div
                    className={`h-2 rounded-full overflow-hidden ${
                      isSelected ? 'bg-white/25' : 'bg-[#EAF0F8]'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full ${
                        isSelected ? 'bg-white' : 'bg-[#1D4ED8]'
                      }`}
                      style={{ width: `${Math.max(doneCount > 0 ? 8 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
          </div>
        </div>
      </section>

      {/* Interactive Game Map Units for Selected Level */}
      <section className="space-y-10 pb-8">
        {visibleUnits.map((unit) => {
          const unitStages = unit.stageIds
            .map((id) => STAGES.find((s) => s.id === id))
            .filter(Boolean) as Stage[];
          const unitDone = unitStages.filter(
            (s) => progress.stageProgress[s.id]?.completed
          ).length;

          return (
            <div key={unit.id} className="space-y-5">
              {/* Unit Header Banner in Crisp Crimson */}
              <div className="rounded-2xl bg-[#1D4ED8] text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-white/80 mb-1 tabular-nums">
                    {activeLevelInfo.titleAr} {activeLevelInfo.code} · الوحدة{' '}
                    {unit.order} · مكتمل {unitDone} من {unitStages.length}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                    {unit.titleAr}
                  </h2>
                  <p className="text-sm text-white/90 mt-1">
                    {unit.descriptionAr}
                  </p>
                </div>
                <div className="text-sm font-bold text-white/95 tabular-nums shrink-0">
                  {Math.round((unitDone / unitStages.length) * 100)}%
                </div>
              </div>

              {/* Winding game stages path with connecting trail line */}
              <div className="relative flex flex-col items-center gap-5 py-3">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-8 bottom-8 left-1/2 -translate-x-1/2 w-1 rounded-full bg-gradient-to-b from-[#BFDBFE] via-[#93C5FD] to-[#BFDBFE]"
                />
                {unitStages.map((stage, idx) => renderStageNode(stage, idx))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
