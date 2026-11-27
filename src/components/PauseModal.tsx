import { Home, Play, RotateCcw, Settings } from 'lucide-react';
import { audio } from '../game/audio';

interface PauseModalProps {
  levelLabel: string;
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onMainMenu: () => void;
}

export function PauseModal({
  levelLabel,
  onResume,
  onRestart,
  onOpenSettings,
  onMainMenu,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="adventure-panel w-full max-w-sm rounded-2xl p-6 animate-pop-in text-center">
        <h2 className="font-display text-2xl font-bold text-amber-300">
          Game Paused
        </h2>
        <p className="text-xs text-slate-300 mt-1">{levelLabel}</p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onResume();
            }}
            className="adventure-cta w-full py-3 rounded-xl text-slate-950 font-display font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onRestart();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-sky-400" />
            <span>Restart Level</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onOpenSettings();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Settings className="w-4 h-4 text-amber-300" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onMainMenu();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-800/70 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/50 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4 text-rose-400" />
            <span>Return to Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
