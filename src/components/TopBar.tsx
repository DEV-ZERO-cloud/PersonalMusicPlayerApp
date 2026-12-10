import React from 'react';
import { BRAND_LOGO_URL, PROFILE_AVATAR_URL } from '../data/catalog';
import { ResonanceImage } from './ResonanceImage';

interface TopBarProps {
  title: string;
  onLogoClick: () => void;
  onProfileClick: () => void;
  isAudioMuted: boolean;
  onToggleAudioMute: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  onLogoClick,
  onProfileClick,
  isAudioMuted,
  onToggleAudioMute,
}) => {
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#131317]/85 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.25)] lg:left-64">
      <div className="h-16 px-4 lg:px-8 flex items-center justify-between max-w-6xl mx-auto">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2 lg:hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10e56a] rounded-xl pr-2"
        >
          <ResonanceImage
            src={BRAND_LOGO_URL}
            alt="Resonance Audio Logo"
            className="h-8 w-8 rounded-lg object-contain"
          />
          <span className="font-display text-[18px] leading-[24px] font-bold tracking-[-0.015em] text-[#e4e1e7] whitespace-nowrap">
            Resonance
          </span>
        </button>

        <div className="hidden lg:flex items-center gap-3">
          <h1 className="font-display text-[18px] font-bold tracking-[-0.015em] text-[#e4e1e7] whitespace-nowrap">
            {title}
          </h1>
        </div>

        <h1 className="font-display text-[14px] leading-[18px] font-bold tracking-[0.01em] text-[#bacbb8] truncate max-w-[140px] text-center hidden sm:block lg:hidden">
          {title}
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleAudioMute}
            aria-label={isAudioMuted ? 'Unmute ambient audio' : 'Mute ambient audio'}
            title={isAudioMuted ? 'Sound muted — click to enable' : 'Ambient synth & audio active'}
            className={`h-10 px-3 rounded-full flex items-center gap-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
              isAudioMuted
                ? 'bg-[#1f1f23] text-[#c6c6c7] hover:text-[#e4e1e7]'
                : 'bg-[#1f1f23] text-[#6fff91] hover:bg-[#2a292e]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {isAudioMuted ? 'volume_off' : 'volume_up'}
            </span>
            <span className="hidden sm:inline whitespace-nowrap">
              {isAudioMuted ? 'Muted' : 'Audio On'}
            </span>
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Profile"
            className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-[#1f1f23] transition-colors cursor-pointer"
          >
            <ResonanceImage
              src={PROFILE_AVATAR_URL}
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover"
            />
          </button>
        </div>
      </div>
    </header>
  );
};
