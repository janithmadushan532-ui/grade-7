import {
  Award,
  Box,
  Compass,
  Crown,
  Gem,
  Lock,
  Map,
  Star,
  Sword,
  X,
} from 'lucide-react';
import { audio } from '../game/audio';
import { ACHIEVEMENTS, getTotalStars } from '../game/storage';
import type { AchievementDef, SaveData } from '../game/types';

interface AchievementsModalProps {
  saveData: SaveData;
  onClose: () => void;
}

function AchIcon({ icon, unlocked }: { icon: AchievementDef['icon']; unlocked: boolean }) {
  const cls = `w-6 h-6 ${unlocked ? 'text-amber-300' : 'text-slate-500'}`;
  switch (icon) {
    case 'compass':
      return <Compass className={cls} />;
    case 'gem':
      return <Gem className={cls} />;
    case 'box':
      return <Box className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'star':
      return <Star className={cls} />;
    case 'sword':
      return <Sword className={cls} />;
    case 'map':
      return <Map className={cls} />;
  }
}

export function AchievementsModal({ saveData, onClose }: AchievementsModalProps) {
  const totalStars = getTotalStars(saveData);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="adventure-panel w-full max-w-3xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden animate-pop-in">
        <div className="adventure-header px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Award className="w-6 h-6 text-amber-400" />
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-300">
                Explorer Achievements
              </h2>
              <p className="text-xs text-slate-300 font-mono-num">
                {saveData.achievements.length}/{ACHIEVEMENTS.length} Unlocked · {totalStars} Stars ·{' '}
                {saveData.totalCoinsCollected} Coins · {saveData.totalCorrectQuizzes} Quiz Wins
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            aria-label="Close Achievements"
            className="w-10 h-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-white/15 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto game-scroll grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = saveData.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border-2 p-3.5 flex items-start gap-3 ${
                  unlocked
                    ? 'bg-gradient-to-br from-amber-500/15 to-slate-800 border-amber-400/60'
                    : 'bg-slate-800/45 border-slate-800 opacity-70'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    unlocked ? 'bg-amber-500/20' : 'bg-slate-900'
                  }`}
                >
                  {unlocked ? (
                    <AchIcon icon={ach.icon} unlocked={true} />
                  ) : (
                    <Lock className="w-5 h-5 text-slate-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-white truncate">
                      {ach.title}
                    </h3>
                    <span
                      className={`text-[11px] font-bold ${
                        unlocked ? 'text-emerald-300' : 'text-slate-500'
                      }`}
                    >
                      {unlocked ? 'Earned' : 'Locked'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">{ach.description}</p>
                  <p className="text-[11px] text-amber-300 font-semibold mt-1">
                    Reward: {ach.rewardText}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
