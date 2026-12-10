import React from 'react';
import { BRAND_LOGO_URL } from '../data/catalog';
import { AppTab, OverlayScreen } from '../types/music';
import { ResonanceImage } from './ResonanceImage';

interface BottomNavProps {
  activeTab: AppTab;
  overlayScreen: OverlayScreen;
  onSelectTab: (tab: AppTab) => void;
  onOpenQueue: () => void;
  onOpenEditCurrent: () => void;
  queueCount: number;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'search', label: 'Search', icon: 'search' },
  { id: 'library', label: 'Library', icon: 'library_music' },
  { id: 'playing', label: 'Playing', icon: 'graphic_eq' },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  overlayScreen,
  onSelectTab,
  onOpenQueue,
  onOpenEditCurrent,
  queueCount,
}) => {
  return (
    <>
      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Primary Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-[#1b1b1f]/95 backdrop-blur-xl shadow-[0_-2px_12px_rgba(0,0,0,0.35)] border-t border-white/5"
      >
        <div className="flex items-center justify-around h-16 px-4">
          {NAV_ITEMS.map((item) => {
            const isActive = overlayScreen === 'none' && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center min-w-[56px] h-11 transition-colors cursor-pointer ${
                  isActive ? 'text-[#10e56a]' : 'text-[#c6c6c7] hover:text-[#e4e1e7]'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[24px] ${
                    isActive ? 'icon-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold mt-0.5 whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop Left Navigation Rail (expands gracefully on 1440px viewports) */}
      <aside
        aria-label="Desktop Sidebar Navigation"
        className="hidden lg:flex fixed top-0 left-0 bottom-0 w-64 z-50 bg-[#0e0e12] border-r border-white/5 flex-col justify-between p-5"
      >
        <div className="flex flex-col gap-8">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-3 px-2 text-left cursor-pointer"
          >
            <ResonanceImage
              src={BRAND_LOGO_URL}
              alt="Resonance Audio Logo"
              className="h-9 w-9 rounded-xl object-contain"
            />
            <span className="font-display text-[20px] font-extrabold tracking-tight text-[#e4e1e7]">
              Resonance
            </span>
          </button>

          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = overlayScreen === 'none' && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[14px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#2a292e] text-[#6fff91]'
                      : 'text-[#c6c6c7] hover:bg-[#1b1b1f] hover:text-[#e4e1e7]'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[22px] ${
                      isActive ? 'icon-filled text-[#10e56a]' : ''
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/5 pt-5 flex flex-col gap-1.5">
            <span className="px-3.5 text-[11px] font-bold tracking-[0.06em] uppercase text-[#859583] mb-1">
              Studio Tools
            </span>
            <button
              type="button"
              onClick={onOpenQueue}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[14px] font-medium transition-colors cursor-pointer ${
                overlayScreen === 'queue'
                  ? 'bg-[#2a292e] text-[#6fff91]'
                  : 'text-[#c6c6c7] hover:bg-[#1b1b1f] hover:text-[#e4e1e7]'
              }`}
            >
              <span className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">queue_music</span>
                <span>Queue &amp; Up Next</span>
              </span>
              <span className="text-[12px] font-mono tabular-nums text-[#bacbb8]">
                {queueCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenEditCurrent}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[14px] font-medium transition-colors cursor-pointer ${
                overlayScreen === 'edit'
                  ? 'bg-[#2a292e] text-[#6fff91]'
                  : 'text-[#c6c6c7] hover:bg-[#1b1b1f] hover:text-[#e4e1e7]'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">tune</span>
              <span>Edit Track Info</span>
            </button>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#1b1b1f] border border-white/5">
          <div className="flex items-center gap-2 text-[#10e56a]">
            <span className="material-symbols-outlined text-[16px] icon-filled">graphic_eq</span>
            <span className="text-[11px] font-bold tracking-wider uppercase">Lossless Engine</span>
          </div>
          <p className="text-[12px] text-[#bacbb8] mt-1">
            24-bit · 96 kHz Bit-Perfect Audio
          </p>
        </div>
      </aside>
    </>
  );
};
