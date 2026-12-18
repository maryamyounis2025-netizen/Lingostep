import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  BookText,
  Camera,
  ChevronDown,
  Gamepad2,
  Map,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { AppView } from '../types';
import { getAccountInitial, readImageAsAvatarDataUrl } from '../utils/avatar';
import { UserAccount } from './OnboardingFlow';

interface TopBarProps {
  activeView: AppView;
  account: UserAccount;
  onNavigate: (view: AppView) => void;
  onStartNextLesson: () => void;
  onCreateNewAccount: () => void;
  onUpdateAvatar: (avatar: string) => void;
  hasStartedAnyLesson: boolean;
}

const NAV_ITEMS: { id: AppView; label: string; mobileLabel: string; icon: typeof Map }[] = [
  { id: 'path', label: 'المسار', mobileLabel: 'المسار', icon: Map },
  { id: 'grammar', label: 'القواعد', mobileLabel: 'القواعد', icon: BookText },
  { id: 'games', label: 'ألعاب سريعة', mobileLabel: 'ألعاب', icon: Gamepad2 },
  { id: 'dictionary', label: 'قاموسي', mobileLabel: 'قاموسي', icon: BookOpen },
  { id: 'achievements', label: 'إنجازاتي', mobileLabel: 'إنجازاتي', icon: Trophy },
];

export default function TopBar({
  activeView,
  account,
  onNavigate,
  onStartNextLesson,
  onCreateNewAccount,
  onUpdateAvatar,
  hasStartedAnyLesson,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const handleAvatarFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsAvatarDataUrl(file);
      onUpdateAvatar(dataUrl);
    } catch {
      // ignore invalid image
    }
    e.target.value = '';
  };

  const renderAvatar = (sizeClass: string, textClass: string) => (
    <span
      className={`${sizeClass} rounded-full shrink-0 overflow-hidden bg-[#EFF6FF] border-2 border-[#BFDBFE] flex items-center justify-center`}
    >
      {account.avatar ? (
        <img
          src={account.avatar}
          alt={account.name}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className={`${textClass} font-black text-[#1D4ED8]`}>
          {getAccountInitial(account.name)}
        </span>
      )}
    </span>
  );

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E0E7F1]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: English wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('path')}
            className="font-en text-xl sm:text-2xl font-extrabold tracking-tight text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
          >
            LingoStep
          </button>

          {/* Zone 2: Concise single-line desktop nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-[15px] font-semibold"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[#1D4ED8]'
                      : 'text-[#4E5B73] hover:text-[#141B29]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[13px] h-[3px] bg-[#1D4ED8] rounded-t-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Account avatar button + primary lesson button */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="الحساب"
                className="flex items-center gap-2 bg-[#F8FAFF] hover:bg-[#EFF6FF] border border-[#DCE8F8] hover:border-[#93C5FD] rounded-full py-1 pl-2.5 pr-1 transition-colors cursor-pointer"
              >
                {renderAvatar('w-8 h-8', 'text-sm')}
                <span className="hidden sm:inline text-xs font-extrabold text-[#141B29] max-w-[96px] truncate whitespace-nowrap">
                  {account.name}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#4E5B73] transition-transform ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-[calc(100%+10px)] w-64 bg-white border border-[#DCE8F8] rounded-2xl shadow-[0_14px_34px_rgba(20,27,41,0.12)] p-4 z-50 space-y-3 animate-pop-in"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      {renderAvatar('w-12 h-12', 'text-lg')}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        aria-label="تغيير صورة الحساب"
                        className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white border-2 border-white flex items-center justify-center absolute -bottom-0.5 -left-0.5 cursor-pointer hover:bg-[#1E40AF]"
                      >
                        <Camera className="w-3 h-3" />
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarFile}
                        className="hidden"
                      />
                    </div>
                    <div className="min-w-0 flex-1 text-right">
                      <div className="text-sm font-black text-[#141B29] truncate">
                        {account.name}
                      </div>
                      <div
                        dir="ltr"
                        className="text-xs font-semibold text-[#4E5B73] truncate text-right font-en"
                      >
                        {account.email}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-[#E8EEF8] pt-3 space-y-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#1E3A8A] bg-[#F8FAFF] hover:bg-[#EFF6FF] border border-[#DCE8F8] cursor-pointer transition-colors"
                    >
                      <Camera className="w-4 h-4 text-[#1D4ED8]" />
                      <span>تغيير صورة الحساب</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onCreateNewAccount();
                      }}
                      className="w-full game-btn-primary py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>إنشاء حساب جديد</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onStartNextLesson}
              className="game-btn-primary px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {hasStartedAnyLesson ? 'واصل التعلّم' : 'ابدأ التعلّم'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar — compact height (60px) to stay well under 15% cap */}
      <nav
        aria-label="التنقل للهاتف"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E0E7F1] grid grid-cols-5 h-[60px]"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                isActive ? 'text-[#1D4ED8]' : 'text-[#4E5B73]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
