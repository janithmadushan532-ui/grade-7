import { Lock, Star, X } from 'lucide-react';
import { audio } from '../game/audio';
import { getCatalogByWorld } from '../game/levels';
import type { SaveData, WorldId } from '../game/types';
import { WORLD_LIST } from '../game/worlds';

interface WorldSelectModalProps {
  saveData: SaveData;
  onSelectWorld: (worldId: WorldId) => void;
  onClose: () => void;
}

export function WorldSelectModal({
  saveData,
  onSelectWorld,
  onClose,
}: WorldSelectModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="adventure-panel w-full max-w-4xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden animate-pop-in">
        <div className="adventure-header px-5 py-3.5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-300">
              World Select
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Explore 6 kingdoms · 30 levels each · Beat each World Boss to unlock the next realm
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            aria-label="Close World Select"
            className="w-10 h-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-white/15 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto game-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {WORLD_LIST.map((world) => {
            const unlocked = world.id <= saveData.unlockedWorld;
            const worldLevels = getCatalogByWorld(world.id);
            const stars = worldLevels.reduce(
              (acc, l) => acc + (saveData.levels[l.globalIndex]?.stars || 0),
              0
            );
            const completedCount = worldLevels.filter(
              (l) => saveData.levels[l.globalIndex]?.completed
            ).length;

            return (
              <button
                key={world.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  audio.playClick();
                  onSelectWorld(world.id);
                }}
                className={`text-left rounded-2xl border-2 p-4 transition-all flex flex-col justify-between min-h-[168px] ${
                  unlocked
                    ? `bg-gradient-to-br ${world.badgeBg} border-white/20 hover:border-amber-300 hover:scale-[1.02] cursor-pointer shadow-lg`
                    : 'bg-slate-800/50 border-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/80">
                      World {world.id}
                    </span>
                    {unlocked ? (
                      <span className="flex items-center gap-1 text-xs font-bold font-mono-num text-amber-300">
                        <Star className="w-3.5 h-3.5 fill-amber-300" />
                        {stars}/90
                      </span>
                    ) : (
                      <Lock className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-white mt-1">
                    {world.name}
                  </h3>
                  <p className="text-xs text-white/85 mt-1 leading-relaxed">
                    {world.description}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs font-semibold">
                  <span className="text-white/90 font-mono-num">
                    {completedCount}/30 Levels Clear
                  </span>
                  <span className="text-amber-200">
                    {unlocked ? 'Enter World →' : 'Locked'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
