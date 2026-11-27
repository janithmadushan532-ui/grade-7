import { Maximize2, RotateCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  enterLandscapeFullscreen,
  isMobileOrTouchViewport,
  isPortraitOrientation,
} from '../game/fullscreen';

interface RotateNoticeProps {
  onPortraitBlockChange?: (blocked: boolean) => void;
}

export function RotateNotice({ onPortraitBlockChange }: RotateNoticeProps) {
  const [showPortraitNotice, setShowPortraitNotice] = useState(false);

  useEffect(() => {
    const check = () => {
      const blocked = isMobileOrTouchViewport() && isPortraitOrientation();
      setShowPortraitNotice(blocked);
      onPortraitBlockChange?.(blocked);
    };

    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    const orientation = screen.orientation;
    orientation?.addEventListener?.('change', check);

    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
      orientation?.removeEventListener?.('change', check);
    };
  }, [onPortraitBlockChange]);

  if (!showPortraitNotice) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/96 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/50 text-amber-300 flex items-center justify-center mb-5 animate-float-slow">
        <RotateCw className="w-8 h-8" />
      </div>

      <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-300 max-w-sm leading-snug">
        Landscape Mode Required
      </h2>

      <p className="text-base sm:text-lg font-semibold text-white mt-3 max-w-md leading-relaxed">
        කරුණාකර Game එක ක්‍රීඩා කිරීම සඳහා ඔබගේ දුරකථනය හරස් අතට (Landscape Mode) හරවන්න.
      </p>

      <button
        type="button"
        onClick={() => {
          void enterLandscapeFullscreen();
        }}
        className="mt-6 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg active:scale-95 transition-transform cursor-pointer"
      >
        <Maximize2 className="w-4 h-4" />
        <span>Fullscreen Landscape</span>
      </button>
    </div>
  );
}
