import { useEffect, useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import { playSfx } from '../utils/audio';
import CuteWhiteMascot from './CuteWhiteMascot';

interface WelcomeSplashProps {
  soundEnabled: boolean;
  userName?: string;
  nextLessonTitle?: string;
  onStartLesson?: () => void;
  onContinue: () => void;
}

export default function WelcomeSplash({
  soundEnabled,
  userName,
  nextLessonTitle,
  onStartLesson,
  onContinue,
}: WelcomeSplashProps) {
  const isReturning = Boolean(userName);
  const [stage, setStage] = useState<'brand' | 'greeting'>('brand');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStage('greeting');
    }, 1700);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      onClick={() => {
        if (stage === 'brand') setStage('greeting');
      }}
      className="min-h-dvh bg-gradient-to-b from-[#1D4ED8] via-[#1E40AF] to-[#1E3A8A] text-white flex flex-col items-center justify-center px-5 py-10 relative overflow-hidden"
    >
      {/* Subtle decorative white translucent rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-28 w-96 h-96 rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-28 w-[26rem] h-[26rem] rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 right-1/6 w-32 h-32 rounded-full border-2 border-dashed border-white/20"
      />

      {/* STAGE 1: Only white app name + tagline */}
      {stage === 'brand' && (
        <div className="relative z-10 text-center space-y-3 animate-pop-in select-none cursor-pointer">
          <div className="font-en text-5xl sm:text-7xl font-black tracking-tight text-white drop-shadow-sm">
            LingoStep
          </div>
          <p className="text-lg sm:text-2xl font-bold text-blue-100">
            تعلّم الإنجليزية بسهولة ومتعة
          </p>
        </div>
      )}

      {/* STAGE 2: Calm waving mascot + user name + "هيا لنبدأ درس ..." */}
      {stage === 'greeting' && (
        <div className="relative z-10 w-full max-w-lg text-center space-y-6 animate-pop-in">
          {/* Calm still waving white mascot (👋🏻) */}
          <div className="flex justify-center pt-1">
            <CuteWhiteMascot
              mood="wave"
              size="xl"
              still
              message={isReturning ? `مرحباً ${userName}!` : 'مرحباً بك!'}
            />
          </div>

          {isReturning ? (
            <div className="space-y-2.5">
              <h1 className="text-3xl sm:text-4xl font-black text-white leading-snug">
                {userName}
              </h1>
              <p className="text-lg sm:text-xl font-bold text-blue-100 leading-relaxed">
                هيا لنبدأ درس:{' '}
                <span className="text-white underline decoration-white/50 underline-offset-4">
                  {nextLessonTitle}
                </span>
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug">
                نوّرت <span className="font-en">LingoStep</span>!
              </h1>
              <p className="text-base sm:text-lg font-bold text-blue-100 leading-relaxed">
                هيا لننشئ حسابك ونبدأ درسنا الأول السهل.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3 pt-2 max-w-sm mx-auto">
            {isReturning && onStartLesson ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', soundEnabled);
                    onStartLesson();
                  }}
                  className="w-full bg-white hover:bg-[#EFF6FF] text-[#1D4ED8] border-b-4 border-[#BFDBFE] active:translate-y-[2px] py-4 px-6 rounded-2xl text-base font-black flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>هيا لنبدأ: {nextLessonTitle}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', soundEnabled);
                    onContinue();
                  }}
                  className="w-full bg-white/12 hover:bg-white/20 text-white border border-white/30 py-3 px-6 rounded-2xl text-sm font-bold cursor-pointer transition-colors"
                >
                  الانتقال إلى المسار
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', soundEnabled);
                  onContinue();
                }}
                className="w-full bg-white hover:bg-[#EFF6FF] text-[#1D4ED8] border-b-4 border-[#BFDBFE] active:translate-y-[2px] py-4 px-6 rounded-2xl text-base font-black flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg"
              >
                <span>هيا نبدأ</span>
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
