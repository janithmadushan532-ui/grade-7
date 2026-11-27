import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Maximize2,
  Minimize2,
  Music,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { audio } from '../game/audio';
import {
  enterLandscapeFullscreen,
  exitAppFullscreen,
  isCurrentlyFullscreen,
} from '../game/fullscreen';
import type { GameSettings } from '../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdate: (next: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onUpdate,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [isFs, setIsFs] = useState(() => isCurrentlyFullscreen());

  useEffect(() => {
    const syncFs = () => setIsFs(isCurrentlyFullscreen());
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  const toggleFullscreen = async () => {
    audio.playClick();
    if (!isCurrentlyFullscreen()) {
      const active = await enterLandscapeFullscreen();
      setIsFs(active);
      onUpdate({ ...settings, fullscreen: active });
    } else {
      const active = await exitAppFullscreen();
      setIsFs(active);
      onUpdate({ ...settings, fullscreen: active });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="adventure-panel w-full max-w-lg max-h-[92vh] rounded-2xl flex flex-col overflow-hidden animate-pop-in">
        <div className="adventure-header px-5 py-3.5 flex items-center justify-between">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-300">
            Settings
          </h2>
          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            aria-label="Close Settings"
            className="w-10 h-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-white/15 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto game-scroll space-y-4">
          {/* Music Toggle & Volume */}
          <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 font-semibold text-sm text-white">
                <Music className="w-4 h-4 text-emerald-400" />
                <span>Adventure Music</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !settings.musicEnabled;
                  onUpdate({ ...settings, musicEnabled: next });
                  audio.playClick();
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  settings.musicEnabled
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                {settings.musicEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              disabled={!settings.musicEnabled}
              onChange={(e) =>
                onUpdate({ ...settings, musicVolume: Number(e.target.value) })
              }
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* SFX Toggle & Volume */}
          <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 font-semibold text-sm text-white">
                <Volume2 className="w-4 h-4 text-sky-400" />
                <span>Sound Effects</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !settings.sfxEnabled;
                  onUpdate({ ...settings, sfxEnabled: next });
                  if (next) audio.playClick();
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  settings.sfxEnabled
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                {settings.sfxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              disabled={!settings.sfxEnabled}
              onChange={(e) =>
                onUpdate({ ...settings, sfxVolume: Number(e.target.value) })
              }
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Control Sensitivity */}
          <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-sm font-semibold text-white">
              <span>Movement Sensitivity</span>
              <span className="font-mono-num text-amber-300">
                {Math.round(settings.controlSensitivity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.35}
              step={0.05}
              value={settings.controlSensitivity}
              onChange={(e) =>
                onUpdate({
                  ...settings,
                  controlSensitivity: Number(e.target.value),
                })
              }
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* Fullscreen Button */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm flex items-center justify-between cursor-pointer"
          >
            <span>Display Mode</span>
            <span className="flex items-center gap-1.5 text-amber-300 font-bold">
              {isFs ? (
                <>
                  <Minimize2 className="w-4 h-4" /> Exit Fullscreen
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4" /> Enter Fullscreen
                </>
              )}
            </span>
          </button>

          {/* Reset Progress with Confirmation */}
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                audio.playClick();
                setConfirmReset(true);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/40 text-rose-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset All Saved Progress</span>
            </button>
          ) : (
            <div className="rounded-xl bg-rose-950/80 border border-rose-500 p-3.5 space-y-2.5 animate-pop-in">
              <div className="flex items-center gap-2 text-rose-200 text-sm font-bold">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                <span>Erase all unlocked worlds, levels, stars, and achievements?</span>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audio.playClick();
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
