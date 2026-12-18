import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Compass,
  Mail,
  MessageCircle,
  Play,
  Search,
  Sparkles,
  User,
  Users,
  Video,
  X,
} from 'lucide-react';
import { playSfx } from '../utils/audio';
import { getAccountInitial, readImageAsAvatarDataUrl } from '../utils/avatar';
import CuteWhiteMascot from './CuteWhiteMascot';

export interface UserAccount {
  name: string;
  email: string;
  source: string;
  createdAt: string;
  avatar?: string;
}

const DISCOVERY_OPTIONS = [
  { id: 'tiktok', label: 'تيك توك', sub: 'TikTok', icon: Video },
  { id: 'instagram', label: 'إنستغرام', sub: 'Instagram', icon: Sparkles },
  { id: 'youtube', label: 'يوتيوب', sub: 'YouTube', icon: Play },
  { id: 'friends', label: 'صديق أو عائلة', sub: 'Friends & Family', icon: Users },
  { id: 'google', label: 'بحث في جوجل', sub: 'Google Search', icon: Search },
  { id: 'other', label: 'طريقة أخرى', sub: 'Other', icon: Compass },
];

interface OnboardingFlowProps {
  soundEnabled: boolean;
  initialStep?: 0 | 1;
  isCreatingNew?: boolean;
  onCancel?: () => void;
  onComplete: (account: UserAccount, startFirstLesson: boolean) => void;
}

export default function OnboardingFlow({
  soundEnabled,
  initialStep = 0,
  isCreatingNew = false,
  onCancel,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(initialStep);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleNextFromWelcome = () => {
    playSfx('tap', soundEnabled);
    setStep(1);
  };

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsAvatarDataUrl(file);
      setAvatar(dataUrl);
      playSfx('tap', soundEnabled);
    } catch {
      setError('تعذّر تحميل الصورة، جرّب صورة أخرى.');
    }
    e.target.value = '';
  };

  const handleSubmitAccount = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setError('من فضلك اكتب اسمك (حرفين على الأقل).');
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);
    if (!emailOk) {
      setError('من فضلك أدخل بريداً إلكترونياً صحيحاً.');
      return;
    }

    setError(null);
    playSfx('correct', soundEnabled);
    setStep(2);
  };

  const handleFinishSource = () => {
    if (!source) return;
    playSfx('correct', soundEnabled);
    setStep(3);
  };

  const buildAccount = (): UserAccount => ({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    source,
    avatar,
    createdAt: new Date().toISOString(),
  });

  return (
    <div className="min-h-dvh bg-[#F6F8FC] flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Crisp subtle blue & white decorative background rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#DBEAFE]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#EFF6FF] border border-[#BFDBFE]"
      />

      <div className="relative z-10 w-full max-w-lg">
        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mb-6" aria-label="خطوات البداية">
          {(isCreatingNew ? [1, 2, 3] : [0, 1, 2, 3]).map((i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step
                  ? 'w-8 bg-[#1D4ED8]'
                  : i < step
                    ? 'w-3 bg-[#60A5FA]'
                    : 'w-2 bg-[#CBD5E4]'
              }`}
            />
          ))}
        </div>

        <div className="relative bg-white border border-[#DCE8F8] rounded-3xl shadow-[0_14px_40px_rgba(29,78,216,0.08)] p-6 sm:p-9 animate-pop-in">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="إلغاء والعودة"
              className="absolute top-4 left-4 w-9 h-9 rounded-xl flex items-center justify-center text-[#4E5B73] hover:bg-[#EEF2F7] hover:text-[#141B29] cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* STEP 0: Splash & Warm Welcome */}
          {step === 0 && (
            <div className="text-center space-y-5">
              <div className="space-y-1">
                <div className="font-en text-4xl sm:text-5xl font-black tracking-tight text-[#1D4ED8]">
                  LingoStep
                </div>
                <p className="text-xs font-bold text-[#4E5B73]">
                  خطوتك السهلة لتعلّم الإنجليزية
                </p>
              </div>

              <div className="flex justify-center py-1">
                <CuteWhiteMascot
                  mood="happy"
                  size="xl"
                  interactive
                  message="مرحباً بك! نوّرت التطبيق"
                />
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-black text-[#141B29]">
                  أهلاً وسهلاً بك معنا
                </h1>
                <p className="text-sm sm:text-base font-medium text-[#4E5B73] leading-relaxed">
                  نوّرت <span className="font-en font-extrabold text-[#1D4ED8]">LingoStep</span>! سعداء بوجودك معنا، سنتعلّم الإنجليزية خطوة بخطوة بطريقة سهلة وممتعة كأنها لعبة.
                </p>
              </div>

              <button
                type="button"
                onClick={handleNextFromWelcome}
                className="w-full game-btn-primary py-3.5 px-6 rounded-2xl text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>هيا نبدأ</span>
                <ArrowLeft className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* STEP 1: Name, Email & Optional Profile Picture */}
          {step === 1 && (
            <form onSubmit={handleSubmitAccount} className="space-y-5">
              <div className="flex flex-col items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="اختيار صورة الحساب"
                    className="w-24 h-24 rounded-full border-4 border-[#BFDBFE] bg-[#EFF6FF] flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#1D4ED8] transition-colors shadow-sm"
                  >
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="صورة الحساب"
                        className="w-full h-full object-cover"
                      />
                    ) : name.trim() ? (
                      <span className="text-3xl font-black text-[#1D4ED8]">
                        {getAccountInitial(name)}
                      </span>
                    ) : (
                      <User className="w-10 h-10 text-[#1D4ED8]/70" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="رفع صورة"
                    className="w-8 h-8 rounded-full bg-[#1D4ED8] text-white border-2 border-white flex items-center justify-center absolute -bottom-0.5 -left-0.5 cursor-pointer hover:bg-[#1E40AF] transition-colors shadow"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>
                <span className="text-xs font-semibold text-[#4E5B73]">
                  {avatar ? 'تمت إضافة صورتك بنجاح' : 'أضف صورة لحسابك (اختياري)'}
                </span>
              </div>

              <div className="text-center space-y-1">
                <div className="font-en text-sm font-extrabold text-[#1D4ED8]">
                  LingoStep
                </div>
                <h1 className="text-2xl font-black text-[#141B29]">
                  {isCreatingNew ? 'إنشاء حساب جديد' : 'أنشئ حسابك الشخصي'}
                </h1>
                <p className="text-sm text-[#4E5B73]">
                  اكتب اسمك وبريدك الإلكتروني لنحفظ تقدمك وتجربتك.
                </p>
              </div>

              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="onboard-name"
                    className="block text-sm font-bold text-[#141B29]"
                  >
                    اسم الشخص
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#4E5B73] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="onboard-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="اكتب اسم الشخص"
                      autoComplete="name"
                      className="w-full bg-[#F8FAFF] border-2 border-[#DCE8F8] focus:border-[#1D4ED8] focus:bg-white rounded-2xl py-3 pr-10 pl-4 text-base font-bold text-[#141B29] outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="onboard-email"
                    className="block text-sm font-bold text-[#141B29]"
                  >
                    الإيميل
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#4E5B73] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="onboard-email"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="example@email.com"
                      autoComplete="email"
                      className="w-full bg-[#F8FAFF] border-2 border-[#DCE8F8] focus:border-[#1D4ED8] focus:bg-white rounded-2xl py-3 pr-10 pl-4 text-left text-base font-bold text-[#141B29] outline-none transition-colors font-en"
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-xs font-bold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
                    {error}
                  </p>
                )}

                <p className="text-[11px] font-semibold text-[#4E5B73] text-center">
                  حسابك وتقدمك محفوظان محلياً على جهازك فقط.
                </p>
              </div>

              <div className="flex items-center gap-3 pt-1">
                {!isCreatingNew ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('tap', soundEnabled);
                      setStep(0);
                    }}
                    className="game-btn-secondary py-3 px-4 rounded-2xl text-sm font-bold flex items-center gap-1 cursor-pointer"
                    aria-label="رجوع"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : onCancel ? (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="game-btn-secondary py-3 px-4 rounded-2xl text-sm font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                ) : null}
                <button
                  type="submit"
                  className="flex-1 game-btn-primary py-3.5 px-6 rounded-2xl text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>متابعة</span>
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Where did you hear about us? (mascot behind choices!) */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="text-center space-y-1">
                <div className="text-xs font-extrabold text-[#1D4ED8] flex items-center justify-center gap-1">
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>سؤال سريع يا {name.trim()}</span>
                </div>
                <h1 className="text-2xl font-black text-[#141B29]">
                  من أين عرفت التطبيق؟
                </h1>
                <p className="text-sm text-[#4E5B73]">
                  اختر الخيار الأقرب لك للمتابعة.
                </p>
              </div>

              <div className="relative py-2 min-h-[210px] flex flex-col justify-center">
                {/* Cute white mascot directly behind the choices */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0 opacity-65 sm:opacity-75"
                >
                  <CuteWhiteMascot mood="thinking" size="lg" variant="backdrop" />
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-3">
                  {DISCOVERY_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = source === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playSfx('tap', soundEnabled);
                          setSource(opt.id);
                        }}
                        className={`rounded-2xl border-2 p-3.5 text-right flex items-center gap-3 transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#1D4ED8]/95 border-[#1D4ED8] text-white shadow-[0_4px_0_#1E3A8A]'
                            : 'bg-white/75 backdrop-blur-[2px] border-[#DCE8F8] text-[#141B29] hover:border-[#60A5FA]'
                        }`}
                      >
                        <span
                          className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${
                            selected
                              ? 'bg-white/20 text-white'
                              : 'bg-[#EFF6FF] text-[#1D4ED8]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-extrabold leading-snug">
                            {opt.label}
                          </span>
                          <span
                            className={`block font-en text-[11px] font-semibold ${
                              selected ? 'text-blue-100' : 'text-[#4E5B73]'
                            }`}
                          >
                            {opt.sub}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', soundEnabled);
                    setStep(1);
                  }}
                  className="game-btn-secondary py-3 px-4 rounded-2xl text-sm font-bold flex items-center gap-1 cursor-pointer"
                  aria-label="رجوع"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={!source}
                  onClick={handleFinishSource}
                  className="flex-1 game-btn-primary py-3.5 px-6 rounded-2xl text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span>التالي</span>
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Ready for Lesson 1! */}
          {step === 3 && (
            <div className="text-center space-y-5">
              <div className="flex justify-center">
                <CuteWhiteMascot
                  mood="celebrate"
                  size="xl"
                  interactive
                  message={`ممتاز يا ${name.trim()}!`}
                />
              </div>

              <div className="space-y-2">
                <div className="font-en text-sm font-extrabold text-[#1D4ED8]">
                  LingoStep
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#141B29]">
                  هيا لنبدأ درسنا الأول!
                </h1>
                <p className="text-sm sm:text-base font-medium text-[#4E5B73] leading-relaxed">
                  جهّزنا لك درساً أول سهلاً وممتعاً جداً (التحيات اليومية) وبدون خسارة قلوب لتنطلق بثقة.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('victory', soundEnabled);
                    onComplete(buildAccount(), true);
                  }}
                  className="w-full game-btn-primary py-4 px-6 rounded-2xl text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>هيا لنبدأ درسنا الأول</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', soundEnabled);
                    onComplete(buildAccount(), false);
                  }}
                  className="w-full game-btn-secondary py-3 px-6 rounded-2xl text-sm font-bold cursor-pointer"
                >
                  استكشف التطبيق أولاً
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
