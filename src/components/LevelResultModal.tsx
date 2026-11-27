import {
  ArrowRight,
  Award,
  Coins,
  Gem,
  Home,
  RotateCcw,
  Star,
  Trophy,
} from 'lucide-react';
import { audio } from '../game/audio';
import { ACHIEVEMENTS } from '../game/storage';
import type { LevelResult } from '../game/types';

interface LevelResultModalProps {
  result: LevelResult;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onMainMenu: () => void;
}

export function LevelResultModal({
  result,
  hasNextLevel,
  onNextLevel,
  onReplay,
  onMainMenu,
}: LevelResultModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="adventure-panel w-full max-w-md rounded-2xl p-6 animate-pop-in text-center">
        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-3 ${
            result.victory
              ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950'
              : 'bg-rose-950 text-rose-400 border border-rose-500/40'
          }`}
        >
          <Trophy className="w-9 h-9" />
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
          {result.victory ? 'Level Complete!' : 'Out of Hearts'}
        </h2>
        <p className="text-xs sm:text-sm text-amber-300 font-semibold mt-0.5">
          World {result.worldId}-{result.levelIndex} · {result.levelName}
        </p>

        {/* Stars */}
        {result.victory && (
          <div className="flex items-center justify-center gap-2.5 my-4">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-10 h-10 transition-transform ${
                  s <= result.stars
                    ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow-[0_0_10px_rgba(251,191,36,0.6)]'
                    : 'text-slate-700'
                }`}
              />
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 my-4">
          <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-2.5">
            <Coins className="w-4 h-4 text-amber-400 mx-auto mb-1" />
            <div className="font-mono-num font-bold text-base text-white">
              {result.coins}
            </div>
            <div className="text-[10px] text-slate-400">Coins</div>
          </div>
          <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-2.5">
            <Gem className="w-4 h-4 text-sky-400 mx-auto mb-1" />
            <div className="font-mono-num font-bold text-base text-white">
              {result.gems}
            </div>
            <div className="text-[10px] text-slate-400">Gems</div>
          </div>
          <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-2.5">
            <Award className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
            <div className="font-mono-num font-bold text-base text-white">
              {result.score}
            </div>
            <div className="text-[10px] text-slate-400">Score</div>
          </div>
        </div>

        {/* New Achievements Banner */}
        {result.newAchievements.length > 0 && (
          <div className="rounded-xl bg-emerald-950/60 border border-emerald-500/40 p-2.5 mb-4 text-left">
            <div className="text-xs font-bold text-emerald-300 mb-1">
              New Achievements Unlocked!
            </div>
            {result.newAchievements.map((id) => {
              const def = ACHIEVEMENTS.find((a) => a.id === id);
              return (
                <div key={id} className="text-xs text-white font-semibold">
                  ★ {def?.title || id}
                </div>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2.5">
          {result.victory && hasNextLevel && (
            <button
              type="button"
              onClick={() => {
                audio.playClick();
                onNextLevel();
              }}
              className="adventure-cta w-full py-3 rounded-xl text-slate-950 font-display font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Next Level</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onReplay();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-sky-400" />
            <span>{result.victory ? 'Replay Level' : 'Try Again'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onMainMenu();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
