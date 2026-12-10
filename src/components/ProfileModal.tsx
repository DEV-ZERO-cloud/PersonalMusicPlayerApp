import React from 'react';
import { PROFILE_AVATAR_URL } from '../data/catalog';
import { AudioDevice } from '../types/music';
import { ResonanceImage } from './ResonanceImage';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDevice: AudioDevice;
  totalTracks: number;
  favoriteCount: number;
  isAudioMuted: boolean;
  onToggleAudioMute: () => void;
  onResetLibrary: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  activeDevice,
  totalTracks,
  favoriteCount,
  isAudioMuted,
  onToggleAudioMute,
  onResetLibrary,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#1b1b1f] border border-white/10 p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3.5">
            <ResonanceImage
              src={PROFILE_AVATAR_URL}
              alt="Listener profile"
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <h3 className="font-display text-[18px] font-bold text-[#e4e1e7]">
                Studio Listener
              </h3>
              <p className="text-[12px] text-[#6fff91] font-medium">
                Resonance Hi-Res Lossless Tier
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close profile dialog"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#2a292e] flex items-center justify-center text-[#c6c6c7] hover:text-[#e4e1e7] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="p-3.5 rounded-2xl bg-[#1f1f23]">
            <span className="text-[11px] text-[#bacbb8] block">Library Tracks</span>
            <span className="font-display text-[22px] font-bold text-[#e4e1e7] tabular-nums">
              {totalTracks}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#1f1f23]">
            <span className="text-[11px] text-[#bacbb8] block">Favorited</span>
            <span className="font-display text-[22px] font-bold text-[#6fff91] tabular-nums">
              {favoriteCount}
            </span>
          </div>
        </div>

        <div className="space-y-2.5 mb-5">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-[#1f1f23]">
            <div>
              <span className="text-[13px] font-semibold text-[#e4e1e7] block">
                Output Device
              </span>
              <span className="text-[12px] text-[#bacbb8]">{activeDevice.name}</span>
            </div>
            <span className="text-[11px] font-mono text-[#6fff91]">{activeDevice.spec}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-[#1f1f23]">
            <div>
              <span className="text-[13px] font-semibold text-[#e4e1e7] block">
                In-Browser Synth Audio
              </span>
              <span className="text-[12px] text-[#bacbb8]">
                Play ambient synth harmonics for catalog tracks
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!isAudioMuted}
              onClick={onToggleAudioMute}
              className={`w-12 h-6 rounded-full p-0.5 transition-colors flex items-center cursor-pointer ${
                !isAudioMuted ? 'bg-[#10e56a] justify-end' : 'bg-[#353439] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-[#e4e1e7]" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetLibrary();
            onClose();
          }}
          className="w-full h-11 rounded-full bg-[#2a292e] hover:bg-[#353439] text-[#c6c6c7] hover:text-[#e4e1e7] text-[13px] font-semibold transition-colors cursor-pointer"
        >
          Reset Catalog Edits &amp; Queue
        </button>
      </div>
    </div>
  );
};
