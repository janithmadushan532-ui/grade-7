import { useEffect, useRef } from 'react';
import {
  Award,
  BookOpen,
  BookOpenCheck,
  Compass,
  Globe2,
  Map,
  Play,
  Settings,
  Star,
  Users,
} from 'lucide-react';
import { audio } from '../game/audio';
import { drawExplorerCharacter, getCharacterProfile } from '../game/characters';
import { getTotalStars } from '../game/storage';
import type { ModalType, SaveData } from '../game/types';
import { drawForegroundFrame, drawPlatform, drawWorldBackground } from '../game/worlds';

interface MainMenuProps {
  saveData: SaveData;
  onPlayContinue: () => void;
  onOpenModal: (modal: ModalType) => void;
}

export function MainMenu({
  saveData,
  onPlayContinue,
  onOpenModal,
}: MainMenuProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const selectedChar = getCharacterProfile(saveData.selectedCharacter);
  const totalStars = getTotalStars(saveData);
  const selectedUnitCount = saveData.scienceQuiz.selectedUnitIds.length;

  // Live animated jungle background + hero explorer showcasing idle vitality
  useEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();

    const renderMenuScene = (now: number) => {
      const t = (now - start) / 1000;
      const parent = canvas.parentElement;
      const cssW = parent ? parent.clientWidth : window.innerWidth;
      const cssH = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.floor(cssW * dpr) || canvas.height !== Math.floor(cssH * dpr)) {
        canvas.width = Math.floor(cssW * dpr);
        canvas.height = Math.floor(cssH * dpr);
      }

      const viewH = 540;
      const viewW = Math.max(540, Math.round(viewH * (cssW / Math.max(1, cssH))));

      ctx.save();
      ctx.scale(canvas.width / viewW, canvas.height / viewH);

      const camX = t * 28;
      drawWorldBackground(ctx, 1, camX, viewW, viewH, t);

      // Scenic foreground platform & pedestal for hero
      const groundY = 448;
      drawPlatform(
        ctx,
        { id: 'menu_g', x: 0, y: groundY, w: viewW + 40, h: 120, kind: 'solid' },
        1,
        -20,
        groundY
      );

      // Hero standing proudly on the left-center clearing
      const heroX = Math.min(viewW * 0.24, 240);
      drawExplorerCharacter(ctx, {
        charId: saveData.selectedCharacter,
        x: heroX,
        y: groundY,
        facing: 1,
        anim: 'idle',
        time: t,
        scale: 1.85,
      });

      drawForegroundFrame(ctx, 1, camX, viewW, viewH);
      ctx.restore();
      raf = requestAnimationFrame(renderMenuScene);
    };

    raf = requestAnimationFrame(renderMenuScene);
    return () => cancelAnimationFrame(raf);
  }, [saveData.selectedCharacter]);

  const handleClick = (action: () => void) => {
    audio.unlock();
    audio.playClick();
    action();
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      <canvas ref={bgCanvasRef} className="block w-full h-full" />

      {/* Readability gradient scrim on right/center for UI */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/15 via-slate-950/45 to-slate-950/82" />

      {/* Top Quick Bar */}
      <div className="absolute top-3 left-3 right-3 sm:top-5 sm:left-6 sm:right-6 flex items-center justify-between gap-4">
        <div className="hud-chip flex items-center gap-3 rounded-xl px-3.5 py-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
            <Compass className="w-4 h-4 text-amber-300" />
          </div>
          <div className="text-xs sm:text-sm font-semibold text-amber-100">
            <span>{selectedChar.name}</span>
            <span className="text-slate-400 mx-1.5">·</span>
            <span className="font-mono-num text-amber-300 font-bold">
              Level {saveData.unlockedLevel}/180
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hud-chip flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-amber-300 font-mono-num">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>{totalStars} / 540</span>
          </div>

          <button
            type="button"
            onClick={() => handleClick(() => onOpenModal('achievements'))}
            className="hud-chip h-10 px-3 rounded-xl hover:bg-slate-800/95 text-amber-200 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Achievements</span>
            <span className="font-mono-num text-xs text-slate-300">
              ({saveData.achievements.length}/7)
            </span>
          </button>
        </div>
      </div>

      {/* Main Title & Action Panel */}
      <div className="absolute inset-0 flex items-center justify-end px-4 sm:px-10 md:px-14 pt-12 pb-4 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-[500px] flex flex-col items-center md:items-stretch gap-3 sm:gap-3.5">
          {/* Adventure Emblem & Title Lockup */}
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300 mb-1 drop-shadow">
              <span>6 Kingdoms</span>
              <span>·</span>
              <span>180 Levels</span>
              <span>·</span>
              <span>Grade 7 Science</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.75)] leading-none">
              <span className="bg-gradient-to-b from-amber-100 via-amber-400 to-orange-500 bg-clip-text text-transparent">
                JUNGLE QUEST
              </span>
            </h1>
            <p className="font-display text-base sm:text-xl font-semibold text-emerald-300 tracking-wider mt-1 drop-shadow">
              THE LOST KINGDOM
            </p>
          </div>

          {/* Primary Play CTA */}
          <button
            type="button"
            onClick={() => handleClick(onPlayContinue)}
            className="adventure-cta w-full py-3.5 sm:py-4 px-6 rounded-2xl text-slate-950 font-display text-xl sm:text-2xl font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Play className="w-7 h-7 fill-slate-950" />
            <span>PLAY ADVENTURE</span>
          </button>

          {/* Grade 7 Science Units Quick Selector */}
          <button
            type="button"
            onClick={() => handleClick(() => onOpenModal('scienceSelect'))}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-950/92 to-teal-950/92 hover:from-emerald-900/95 hover:to-teal-900/95 border-2 border-emerald-400/50 hover:border-emerald-300 text-white font-semibold text-xs sm:text-sm flex items-center justify-between gap-3 shadow-lg active:scale-[0.99] transition-all cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <BookOpenCheck className="w-5 h-5 text-emerald-300 shrink-0" />
              <span>Science Units (7 ශ්‍රේණිය)</span>
            </span>
            <span className="font-mono-num text-xs font-bold text-amber-300 whitespace-nowrap">
              {selectedUnitCount > 0 ? `${selectedUnitCount}/19 Selected` : 'Select Units'}
            </span>
          </button>

          {/* Secondary Navigation Grid */}
          <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <MenuTileButton
              icon={<Globe2 className="w-5 h-5 text-emerald-400" />}
              label="World Select"
              onClick={() => handleClick(() => onOpenModal('worldSelect'))}
            />
            <MenuTileButton
              icon={<Map className="w-5 h-5 text-amber-400" />}
              label="Level Select"
              onClick={() => handleClick(() => onOpenModal('levelSelect'))}
            />
            <MenuTileButton
              icon={<Users className="w-5 h-5 text-sky-400" />}
              label="Characters"
              onClick={() => handleClick(() => onOpenModal('characterSelect'))}
            />
            <MenuTileButton
              icon={<Settings className="w-5 h-5 text-slate-300" />}
              label="Settings"
              onClick={() => handleClick(() => onOpenModal('settings'))}
            />
            <MenuTileButton
              icon={<BookOpen className="w-5 h-5 text-purple-300" />}
              label="How To Play"
              onClick={() => handleClick(() => onOpenModal('howToPlay'))}
            />
            <MenuTileButton
              icon={<Award className="w-5 h-5 text-yellow-400" />}
              label="Achievements"
              onClick={() => handleClick(() => onOpenModal('achievements'))}
            />
          </div>

          <p className="text-center md:text-left text-xs text-slate-200/85 drop-shadow">
            Desktop: Arrow Keys / WASD to Move · Space to Jump & Double Jump · E for Power
          </p>
        </div>
      </div>
    </div>
  );
}

function MenuTileButton({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[48px] px-3 py-2.5 rounded-xl bg-slate-900/88 hover:bg-slate-800/95 border border-amber-400/25 hover:border-amber-300/70 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_6px_16px_rgba(0,0,0,0.45)] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
