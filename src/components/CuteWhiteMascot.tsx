import { useState } from 'react';

export type MascotMood = 'idle' | 'happy' | 'thinking' | 'oops' | 'celebrate' | 'wave';

interface CuteWhiteMascotProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'backdrop';
  message?: string;
  interactive?: boolean;
  still?: boolean;
}

const CHEER_MESSAGES = [
  'أنت مبدع! واصل التحدّي',
  'كل خطأ يقرّبك من الإتقان',
  'اضغط على البطاقة لتسمع النطق',
  'مستعد للمرحلة الأصعب؟',
  'هيا نتعلّم كلمة جديدة الآن!',
];

export default function CuteWhiteMascot({
  mood = 'idle',
  size = 'lg',
  variant = 'default',
  message,
  interactive = false,
  still = false,
}: CuteWhiteMascotProps) {
  const [tapHop, setTapHop] = useState(false);
  const [customMsg, setCustomMsg] = useState<string | null>(null);

  const isBackdrop = variant === 'backdrop';

  const dimClass =
    size === 'sm'
      ? 'w-16 h-16'
      : size === 'md'
        ? 'w-28 h-28'
        : size === 'xl'
          ? 'w-60 h-60 sm:w-72 sm:h-72 lg:w-80 lg:h-80'
          : 'w-44 h-44 sm:w-52 sm:h-52';

  const effectiveMood: MascotMood = tapHop ? 'happy' : mood;
  const shownMessage = isBackdrop ? null : customMsg || message;

  const handleTap = () => {
    if (!interactive || isBackdrop) return;
    setTapHop(true);
    const next =
      CHEER_MESSAGES[Math.floor(Math.random() * CHEER_MESSAGES.length)];
    setCustomMsg(next);
    window.setTimeout(() => setTapHop(false), 750);
  };

  const isStill = still || effectiveMood === 'wave';

  const bodyAnimClass = isStill
    ? ''
    : effectiveMood === 'happy' || effectiveMood === 'celebrate'
      ? 'mascot-cheer'
      : effectiveMood === 'oops'
        ? 'mascot-oops'
        : effectiveMood === 'thinking'
          ? 'mascot-think'
          : isBackdrop
            ? 'mascot-backdrop-cute'
            : 'mascot-float';

  return (
    <div className="flex flex-col items-center justify-center gap-2 select-none">
      {shownMessage && (
        <div
          className={`relative bg-white border border-[#BFDBFE] text-[#141B29] text-xs sm:text-sm font-bold px-4 py-2 rounded-2xl shadow-sm text-center max-w-[230px] leading-snug transition-colors ${
            effectiveMood === 'oops'
              ? 'border-[#FCA5A5] text-[#7F1D1D] bg-[#FEF2F2]'
              : effectiveMood === 'happy' || effectiveMood === 'celebrate' || effectiveMood === 'wave'
                ? 'border-[#86EFAC] text-[#14532D] bg-[#F0FDF4]'
                : ''
          }`}
        >
          <span>{shownMessage}</span>
          <span
            aria-hidden="true"
            className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 border-b border-r ${
              effectiveMood === 'oops'
                ? 'bg-[#FEF2F2] border-[#FCA5A5]'
                : effectiveMood === 'happy' || effectiveMood === 'celebrate' || effectiveMood === 'wave'
                  ? 'bg-[#F0FDF4] border-[#86EFAC]'
                  : 'bg-white border-[#BFDBFE]'
            }`}
          />
        </div>
      )}

      <div
        onClick={handleTap}
        role={interactive && !isBackdrop ? 'button' : undefined}
        tabIndex={interactive && !isBackdrop ? 0 : undefined}
        onKeyDown={(e) => {
          if (interactive && !isBackdrop && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            handleTap();
          }
        }}
        aria-label={isBackdrop ? undefined : 'الشخصية الكرتونية البيضاء'}
        aria-hidden={isBackdrop ? true : undefined}
        className={`${dimClass} relative flex items-center justify-center focus-visible:outline-[#1D4ED8] rounded-full ${
          interactive && !isBackdrop ? 'cursor-pointer' : 'pointer-events-none'
        }`}
      >
        <svg
          viewBox="0 0 200 200"
          className={`w-full h-full overflow-visible ${bodyAnimClass}`}
          role={isBackdrop ? undefined : 'img'}
          aria-label={isBackdrop ? undefined : 'شخصية بيضاء لطيفة متحركة'}
        >
          {/* Ground soft shadow */}
          <ellipse
            cx="100"
            cy="182"
            rx="46"
            ry="8"
            fill="#1D4ED8"
            opacity="0.12"
          />

          {/* Cute sparkles (static when still) */}
          {(effectiveMood === 'happy' ||
            effectiveMood === 'celebrate' ||
            isBackdrop) && (
            <g className={isStill ? '' : 'mascot-sparkle'}>
              <path
                d="M34 62 L38 70 L46 74 L38 78 L34 86 L30 78 L22 74 L30 70 Z"
                fill="#1D4ED8"
                opacity={isBackdrop ? '0.65' : '1'}
              />
              <path
                d="M166 56 L169 62 L175 65 L169 68 L166 74 L163 68 L157 65 L163 62 Z"
                fill="#60A5FA"
              />
              <circle cx="152" cy="40" r="4" fill="#93C5FD" />
              <circle cx="50" cy="44" r="3.5" fill="#F59E0B" />
            </g>
          )}

          {/* Cute bunny-cloud white ears */}
          <g
            className={
              isStill
                ? ''
                : effectiveMood === 'happy' || effectiveMood === 'celebrate'
                  ? 'mascot-ear-left-joy'
                  : 'mascot-ear-left'
            }
          >
            <ellipse
              cx="70"
              cy="44"
              rx="14"
              ry="28"
              transform="rotate(-14 70 44)"
              fill="#FFFFFF"
              stroke="#B8CBE6"
              strokeWidth="3.5"
            />
            <ellipse
              cx="71"
              cy="46"
              rx="6.5"
              ry="17"
              transform="rotate(-14 71 46)"
              fill="#DBEAFE"
            />
          </g>

          <g
            className={
              isStill
                ? ''
                : effectiveMood === 'happy' || effectiveMood === 'celebrate'
                  ? 'mascot-ear-right-joy'
                  : 'mascot-ear-right'
            }
          >
            <ellipse
              cx="130"
              cy="44"
              rx="14"
              ry="28"
              transform="rotate(14 130 44)"
              fill="#FFFFFF"
              stroke="#B8CBE6"
              strokeWidth="3.5"
            />
            <ellipse
              cx="129"
              cy="46"
              rx="6.5"
              ry="17"
              transform="rotate(14 129 46)"
              fill="#DBEAFE"
            />
          </g>

          {/* Fluffy little left white arm */}
          <ellipse
            cx="40"
            cy="128"
            rx="13"
            ry="20"
            transform="rotate(28 40 128)"
            fill="#FFFFFF"
            stroke="#B8CBE6"
            strokeWidth="3"
            className={isStill ? '' : 'mascot-wave-left'}
          />
          {/* Right arm: open waving hand 👋🏻 in 'wave' mood, thumbs-up when happy/celebrating, gentle wave otherwise */}
          {effectiveMood === 'wave' ? (
            <g>
              {/* Raised white arm */}
              <ellipse
                cx="162"
                cy="118"
                rx="13"
                ry="21"
                transform="rotate(18 162 118)"
                fill="#FFFFFF"
                stroke="#B8CBE6"
                strokeWidth="3"
              />
              {/* Cute static waving open hand 👋🏻 */}
              <g transform="translate(150, 60) rotate(12 24 30)">
                {/* Little wave accent lines (like 👋🏻) */}
                <path
                  d="M4 18 Q0 10 5 4"
                  fill="none"
                  stroke="#93C5FD"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M44 16 Q49 9 44 3"
                  fill="none"
                  stroke="#93C5FD"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* 4 raised open fingers + thumb */}
                <rect x="8" y="20" width="8" height="22" rx="4" transform="rotate(-24 12 31)" fill="#FFFFFF" stroke="#94B1D6" strokeWidth="2.8" />
                <rect x="14" y="8" width="7.5" height="23" rx="3.8" fill="#FFFFFF" stroke="#94B1D6" strokeWidth="2.8" />
                <rect x="21.5" y="5" width="7.5" height="25" rx="3.8" fill="#FFFFFF" stroke="#94B1D6" strokeWidth="2.8" />
                <rect x="29" y="8" width="7" height="23" rx="3.5" fill="#FFFFFF" stroke="#94B1D6" strokeWidth="2.8" />
                <rect x="35.5" y="14" width="6.5" height="19" rx="3.2" transform="rotate(12 38 23)" fill="#FFFFFF" stroke="#94B1D6" strokeWidth="2.8" />
                {/* Soft round palm */}
                <rect
                  x="12"
                  y="24"
                  width="28"
                  height="22"
                  rx="10"
                  fill="#FFFFFF"
                  stroke="#94B1D6"
                  strokeWidth="2.8"
                />
                {/* Subtle palm smile crease */}
                <path
                  d="M19 35 Q26 40 33 35"
                  fill="none"
                  stroke="#CBD5E4"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* Cute tiny royal-blue wristband */}
                <rect
                  x="13"
                  y="44"
                  width="25"
                  height="7"
                  rx="3.5"
                  fill="#1D4ED8"
                />
              </g>
            </g>
          ) : effectiveMood === 'happy' || effectiveMood === 'celebrate' ? (
            <g className={isStill ? '' : 'mascot-thumb-up'}>
              {/* Raised white arm */}
              <ellipse
                cx="162"
                cy="118"
                rx="13"
                ry="20"
                transform="rotate(18 162 118)"
                fill="#FFFFFF"
                stroke="#B8CBE6"
                strokeWidth="3"
              />
              {/* Cute thumbs-up cartoon hand */}
              <g transform="translate(154, 70)">
                {/* Thumb pointing up */}
                <path
                  d="M11 22 C11 10 13 3 18 3 C23 3 24 10 23 20"
                  fill="#FFFFFF"
                  stroke="#94B1D6"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* Hand palm & curled fingers */}
                <rect
                  x="6"
                  y="19"
                  width="24"
                  height="21"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#94B1D6"
                  strokeWidth="3"
                />
                <line x1="16" y1="25" x2="29" y2="25" stroke="#CBD5E4" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="16" y1="31" x2="29" y2="31" stroke="#CBD5E4" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="16" y1="36" x2="27" y2="36" stroke="#CBD5E4" strokeWidth="2.4" strokeLinecap="round" />
                {/* Cute tiny royal-blue wristband */}
                <rect
                  x="5"
                  y="37"
                  width="22"
                  height="7"
                  rx="3.5"
                  fill="#1D4ED8"
                />
              </g>
            </g>
          ) : (
            <ellipse
              cx="160"
              cy="128"
              rx="13"
              ry="20"
              transform="rotate(-28 160 128)"
              fill="#FFFFFF"
              stroke="#B8CBE6"
              strokeWidth="3"
              className={isStill ? '' : 'mascot-wave-right'}
            />
          )}

          {/* Little white feet */}
          <ellipse
            cx="78"
            cy="172"
            rx="15"
            ry="9"
            fill="#FFFFFF"
            stroke="#D5DEEC"
            strokeWidth="3"
          />
          <ellipse
            cx="122"
            cy="172"
            rx="15"
            ry="9"
            fill="#FFFFFF"
            stroke="#D5DEEC"
            strokeWidth="3"
          />

          {/* Plump cute pure-white body */}
          <path
            d="M100 58 C138 58 162 84 162 122 C162 156 138 172 100 172 C62 172 38 156 38 122 C38 84 62 58 100 58 Z"
            fill="#FFFFFF"
            stroke="#CBD5E4"
            strokeWidth="3.5"
          />

          {/* Soft inner shading on bottom belly */}
          <ellipse cx="100" cy="148" rx="34" ry="18" fill="#F1F6FE" />

          {/* Tiny royal-blue tuft on head */}
          <path
            d="M94 59 Q100 47 107 59"
            fill="#FFFFFF"
            stroke="#CBD5E4"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Soft cobalt-blue scarf */}
          <path
            d="M54 128 Q100 144 146 128 Q148 139 144 142 Q100 156 56 142 Q52 139 54 128 Z"
            fill="#1D4ED8"
          />
          <rect
            x="116"
            y="136"
            width="16"
            height="25"
            rx="6"
            transform="rotate(-8 124 148)"
            fill="#2563EB"
          />
          <line
            x1="120"
            y1="156"
            x2="132"
            y2="154"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Rosy-soft cheeks */}
          <ellipse
            cx="65"
            cy="112"
            rx="10.5"
            ry="6.5"
            fill={
              effectiveMood === 'oops'
                ? '#FECACA'
                : effectiveMood === 'happy' || effectiveMood === 'celebrate' || effectiveMood === 'wave'
                  ? '#FBCFE8'
                  : '#DBEAFE'
            }
            opacity="0.9"
          />
          <ellipse
            cx="135"
            cy="112"
            rx="10.5"
            ry="6.5"
            fill={
              effectiveMood === 'oops'
                ? '#FECACA'
                : effectiveMood === 'happy' || effectiveMood === 'celebrate' || effectiveMood === 'wave'
                  ? '#FBCFE8'
                  : '#DBEAFE'
            }
            opacity="0.9"
          />

          {/* Expressive Eyes based on mood */}
          {effectiveMood === 'happy' || effectiveMood === 'celebrate' ? (
            <g stroke="#141B29" strokeWidth="4.5" strokeLinecap="round" fill="none">
              <path d="M68 100 Q77 88 86 100" />
              <path d="M114 100 Q123 88 132 100" />
            </g>
          ) : effectiveMood === 'oops' ? (
            <g>
              <circle cx="77" cy="99" r="8" fill="#141B29" />
              <circle cx="123" cy="99" r="8" fill="#141B29" />
              <circle cx="79" cy="96" r="2.8" fill="#FFFFFF" />
              <circle cx="125" cy="96" r="2.8" fill="#FFFFFF" />
              {/* Little blue sweat drop */}
              <path
                d="M148 82 Q154 92 148 97 Q142 92 148 82 Z"
                fill="#60A5FA"
              />
            </g>
          ) : (
            <g className={isStill ? '' : 'mascot-eyes'}>
              <circle
                cx={effectiveMood === 'thinking' ? 80 : 77}
                cy="98"
                r="8.5"
                fill="#141B29"
              />
              <circle
                cx={effectiveMood === 'thinking' ? 126 : 123}
                cy="98"
                r="8.5"
                fill="#141B29"
              />
              <circle
                cx={effectiveMood === 'thinking' ? 82 : 79.5}
                cy="94.5"
                r="3.2"
                fill="#FFFFFF"
              />
              <circle
                cx={effectiveMood === 'thinking' ? 128 : 125.5}
                cy="94.5"
                r="3.2"
                fill="#FFFFFF"
              />
              <circle
                cx={effectiveMood === 'thinking' ? 77 : 74.5}
                cy="101.5"
                r="1.4"
                fill="#FFFFFF"
              />
              <circle
                cx={effectiveMood === 'thinking' ? 123 : 120.5}
                cy="101.5"
                r="1.4"
                fill="#FFFFFF"
              />
            </g>
          )}

          {/* Expressive Mouth */}
          {effectiveMood === 'happy' || effectiveMood === 'celebrate' || effectiveMood === 'wave' ? (
            <g>
              <path
                d="M87 110 Q100 128 113 110 Q100 115 87 110 Z"
                fill="#FFFFFF"
                stroke="#141B29"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M93 116 Q100 123 107 116 Q100 118 93 116 Z"
                fill="#F472B6"
              />
            </g>
          ) : effectiveMood === 'oops' ? (
            <path
              d="M92 120 Q100 112 108 120"
              fill="none"
              stroke="#141B29"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ) : effectiveMood === 'thinking' ? (
            <circle cx="101" cy="116" r="3.5" fill="#141B29" />
          ) : (
            <path
              d="M92 114 Q100 122 108 114"
              fill="none"
              stroke="#141B29"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>
    </div>
  );
}
