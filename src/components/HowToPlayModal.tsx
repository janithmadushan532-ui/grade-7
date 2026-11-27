import { Feather, HelpCircle, Magnet, Shield, X, Zap } from 'lucide-react';
import { audio } from '../game/audio';

interface HowToPlayModalProps {
  onClose: () => void;
}

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="adventure-panel w-full max-w-2xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden animate-pop-in">
        <div className="adventure-header px-5 py-3.5 flex items-center justify-between">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-300">
            How To Play
          </h2>
          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            aria-label="Close How To Play"
            className="w-10 h-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-white/15 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto game-scroll space-y-4 text-sm text-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-800/75 border border-slate-700 p-3.5">
              <h3 className="font-display font-bold text-amber-300 text-base mb-1.5">
                Desktop Controls
              </h3>
              <ul className="space-y-1 text-xs text-slate-300">
                <li><strong>A / D or Left / Right:</strong> Run & steer</li>
                <li><strong>Space or W / Up:</strong> Jump & Double Jump</li>
                <li><strong>W / Up near Vines:</strong> Climb or Swing</li>
                <li><strong>E or Shift:</strong> Activate Banked Power / Coin Shield</li>
                <li><strong>Escape:</strong> Pause Adventure</li>
              </ul>
            </div>

            <div className="rounded-xl bg-slate-800/75 border border-slate-700 p-3.5">
              <h3 className="font-display font-bold text-emerald-300 text-base mb-1.5">
                Mobile Touch Controls
              </h3>
              <ul className="space-y-1 text-xs text-slate-300">
                <li><strong>Left / Right Buttons:</strong> Move across platforms</li>
                <li><strong>Jump Button:</strong> Tap once to jump, twice to double-jump</li>
                <li><strong>Vine Button:</strong> Appears automatically near vines</li>
                <li><strong>Power Button:</strong> Use banked power or spend 10 coins for Shield</li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl bg-amber-500/10 border border-amber-400/40 p-3.5 flex items-start gap-3">
            <HelpCircle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-amber-200 text-base">
                Grade 7 Science Mystery Question Boxes (?)
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Select your Grade 7 Science textbook units before playing, then jump underneath glowing
                golden <strong>?</strong> boxes during gameplay! Correct answers reward a random
                Power-Up and bonus score, while wrong answers award no power. Questions proceed unit by
                unit (35 per unit) without repeating until all selected units complete. Mobile devices
                automatically enforce Landscape mode.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-2.5 text-center">
              <Zap className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
              <div className="font-bold text-xs text-white">Super Jump</div>
              <div className="text-[11px] text-slate-400">High leap boost</div>
            </div>
            <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-2.5 text-center">
              <Feather className="w-5 h-5 text-sky-400 mx-auto mb-1" />
              <div className="font-bold text-xs text-white">Flying Wings</div>
              <div className="text-[11px] text-slate-400">Hold Jump to soar</div>
            </div>
            <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-2.5 text-center">
              <Shield className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
              <div className="font-bold text-xs text-white">Energy Shield</div>
              <div className="text-[11px] text-slate-400">Blocks 1 hit</div>
            </div>
            <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-2.5 text-center">
              <Magnet className="w-5 h-5 text-fuchsia-400 mx-auto mb-1" />
              <div className="font-bold text-xs text-white">Gem Magnet</div>
              <div className="text-[11px] text-slate-400">Attracts treasure</div>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            <strong>Defeating Enemies & Bosses:</strong> Leap cleanly onto the heads of jungle creatures
            and World Bosses after they finish an attack! Collect all 3 Stars in each level for maximum mastery.
          </p>
        </div>
      </div>
    </div>
  );
}
