import { Check, X } from 'lucide-react';
import { audio } from '../game/audio';
import { CHARACTERS } from '../game/characters';
import type { CharacterId } from '../game/types';
import { HeroAvatarCanvas } from './HeroAvatarCanvas';

interface CharacterSelectModalProps {
  selectedId: CharacterId;
  onSelect: (id: CharacterId) => void;
  onClose: () => void;
}

export function CharacterSelectModal({
  selectedId,
  onSelect,
  onClose,
}: CharacterSelectModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="adventure-panel w-full max-w-4xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden animate-pop-in">
        <div className="adventure-header px-5 py-3.5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-300">
              Choose Your Explorer
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              4 original adventurers with crisp animations and balanced field perks
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            aria-label="Close Character Select"
            className="w-10 h-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-white/15 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto game-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {CHARACTERS.map((char) => {
            const isSelected = char.id === selectedId;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => {
                  audio.playClick();
                  onSelect(char.id);
                }}
                className={`text-left rounded-2xl border-2 p-4 flex flex-col items-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-b from-amber-500/20 to-slate-800 border-amber-400 shadow-lg scale-[1.02]'
                    : 'bg-slate-800/75 border-slate-700 hover:border-slate-500'
                }`}
              >
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-b from-sky-400/20 to-emerald-800/30 border border-white/10 flex items-center justify-center mb-3">
                  <HeroAvatarCanvas
                    charId={char.id}
                    anim={isSelected ? 'run' : 'idle'}
                    size={90}
                    scale={1.15}
                  />
                </div>

                <h3 className="font-display text-lg font-bold text-white">
                  {char.name}
                </h3>
                <p className="text-xs font-semibold text-amber-300">
                  {char.title}
                </p>
                <p className="text-xs text-slate-300 text-center mt-2 leading-relaxed flex-1">
                  {char.tagline}
                </p>

                <div className="w-full mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-emerald-300 font-semibold">
                    {char.traitLabel}
                  </span>
                  {isSelected && (
                    <span className="text-amber-300 font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Active
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
