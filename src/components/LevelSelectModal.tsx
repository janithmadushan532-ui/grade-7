import { useState } from 'react';
import { CheckCircle2, Crown, Lock, Play, RotateCcw, Star, X } from 'lucide-react';
import { audio } from '../game/audio';
import { getCatalogByWorld } from '../game/levels';
import type { SaveData, WorldId } from '../game/types';
import { WORLD_LIST, WORLD_THEMES } from '../game/worlds';

interface LevelSelectModalProps {
  saveData: SaveData;
  selectedWorld: WorldId;
  onChangeWorld: (worldId: WorldId) => void;
  onPlayLevel: (globalIndex: number) => void;
  onClose: () => void;
}

type RangeTab = 'all' | '1-10' | '11-20' | '21-30';

export function LevelSelectModal({
  saveData,
  selectedWorld,
  onChangeWorld,
  onPlayLevel,
  onClose,
}: LevelSelectModalProps) {
  const [rangeTab, setRangeTab] = useState<RangeTab>('all');
  const theme = WORLD_THEMES[selectedWorld];
  const allWorldLevels = getCatalogByWorld(selectedWorld);

  const visibleLevels = allWorldLevels.filter((lvl) => {
    if (rangeTab === '1-10') return lvl.levelIndex <= 10;
    if (rangeTab === '11-20') return lvl.levelIndex >= 11 && lvl.levelIndex <= 20;
    if (rangeTab === '21-30') return lvl.levelIndex >= 21;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5">
      <div className="adventure-panel w-full max-w-5xl max-h-[94dvh] rounded-2xl flex flex-col overflow-hidden animate-pop-in">
        {/* Header */}
        <div className="adventure-header px-4 sm:px-5 py-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-amber-300">
              World {selectedWorld} · {theme.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {theme.subtitle} · 30 Levels
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            aria-label="Close Level Select"
            className="w-10 h-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-white/15 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* World Switcher Tabs */}
        <div className="px-4 py-2 bg-slate-950/40 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto game-scroll">
          {WORLD_LIST.map((w) => {
            const wUnlocked = w.id <= saveData.unlockedWorld;
            const active = w.id === selectedWorld;
            return (
              <button
                key={w.id}
                type="button"
                disabled={!wUnlocked}
                onClick={() => {
                  audio.playClick();
                  onChangeWorld(w.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                  active
                    ? 'bg-amber-400 text-slate-950'
                    : wUnlocked
                      ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      : 'bg-slate-900 text-slate-600'
                }`}
              >
                {!wUnlocked && <Lock className="w-3 h-3" />}
                <span>
                  W{w.id}: {w.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Stage Tier Filter Tabs (1-10, 11-20, 21-30) */}
        <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto">
          {(
            [
              ['all', 'All (1–30)'],
              ['1-10', 'Stages 1–10'],
              ['11-20', 'Stages 11–20'],
              ['21-30', 'Stages 21–30 & Boss'],
            ] as Array<[RangeTab, string]>
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                audio.playClick();
                setRangeTab(tab);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                rangeTab === tab
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 30 Levels Grid */}
        <div className="p-3.5 sm:p-5 overflow-y-auto game-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleLevels.map((lvl) => {
            const unlocked = lvl.globalIndex <= saveData.unlockedLevel;
            const prog = saveData.levels[lvl.globalIndex];
            const stars = prog?.stars || 0;
            const completed = Boolean(prog?.completed);

            return (
              <div
                key={lvl.globalIndex}
                className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between transition-all ${
                  unlocked
                    ? lvl.isBossLevel
                      ? 'bg-gradient-to-br from-rose-950/90 to-slate-900 border-rose-500/50 shadow-lg'
                      : 'bg-slate-800/80 border-slate-700 shadow-lg'
                    : 'bg-slate-900/60 border-slate-800 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-300 font-mono-num">
                      Level {lvl.worldId}-{lvl.levelIndex}
                    </span>
                    {lvl.isBossLevel ? (
                      <span className="flex items-center gap-1 text-xs font-bold text-rose-300">
                        <Crown className="w-3.5 h-3.5" />
                        Boss
                      </span>
                    ) : completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : !unlocked ? (
                      <Lock className="w-4 h-4 text-slate-500" />
                    ) : null}
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-white mt-1">
                    {lvl.name}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed line-clamp-2">
                    {lvl.subtitle}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= stars
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      audio.playClick();
                      onPlayLevel(lvl.globalIndex);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-transform active:scale-95 ${
                      unlocked
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {completed ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Replay</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{unlocked ? 'Play' : 'Locked'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
