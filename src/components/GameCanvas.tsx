import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpenCheck,
  Coins,
  Feather,
  Flag,
  Gem,
  Heart,
  Magnet,
  Maximize2,
  Minimize2,
  Pause,
  Shield,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { audio } from '../game/audio';
import { JungleGameEngine, powerLabel } from '../game/engine';
import {
  enterLandscapeFullscreen,
  exitAppFullscreen,
  isCurrentlyFullscreen,
} from '../game/fullscreen';
import type { ScienceHudProgress } from '../game/questions';
import type {
  CharacterId,
  HudSnapshot,
  LevelDef,
  LevelResult,
  PowerType,
} from '../game/types';
import { HeroAvatarCanvas } from './HeroAvatarCanvas';

interface GameCanvasProps {
  level: LevelDef;
  charId: CharacterId;
  sensitivity: number;
  paused: boolean;
  quizReward: { key: number; correct: boolean; power: PowerType | null } | null;
  scienceHud?: ScienceHudProgress | null;
  onPause: () => void;
  onMysteryBoxTrigger: (boxId: string) => void;
  onLevelEnd: (result: LevelResult) => void;
}

const INITIAL_HUD: HudSnapshot = {
  hp: 3,
  maxHp: 3,
  lives: 3,
  coins: 0,
  gems: 0,
  starsCollected: 0,
  score: 0,
  progressPct: 0,
  activePower: null,
  powerTimeLeft: 0,
  powerMaxTime: 1,
  bankedPower: null,
  nearVine: false,
  isClimbingOrSwinging: false,
  bossName: null,
  bossHp: 0,
  bossMaxHp: 1,
  checkpointReached: false,
  sectionLabel: null,
  toastText: null,
};

function PowerIcon({ power, className = 'w-5 h-5' }: { power: PowerType; className?: string }) {
  if (power === 'superJump') return <Zap className={className} />;
  if (power === 'flying') return <Feather className={className} />;
  if (power === 'shield') return <Shield className={className} />;
  return <Magnet className={className} />;
}

export function GameCanvas({
  level,
  charId,
  sensitivity,
  paused,
  quizReward,
  scienceHud,
  onPause,
  onMysteryBoxTrigger,
  onLevelEnd,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<JungleGameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [isFs, setIsFs] = useState(() => isCurrentlyFullscreen());
  const lastRewardKeyRef = useRef<number>(0);

  useEffect(() => {
    const onFsChange = () => setIsFs(isCurrentlyFullscreen());
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = async () => {
    audio.playClick();
    if (!isCurrentlyFullscreen()) {
      const next = await enterLandscapeFullscreen();
      setIsFs(next);
    } else {
      const next = await exitAppFullscreen();
      setIsFs(next);
    }
  };

  const callbacksRef = useRef({
    onMysteryBoxTrigger,
    onLevelEnd,
  });
  callbacksRef.current = { onMysteryBoxTrigger, onLevelEnd };

  // Mount isolated game engine loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setHud(INITIAL_HUD);
    const engine = new JungleGameEngine(canvas, level, charId, sensitivity, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onMysteryBoxTrigger: (boxId) => callbacksRef.current.onMysteryBoxTrigger(boxId),
      onLevelEnd: (res) => callbacksRef.current.onLevelEnd(res),
    });

    engineRef.current = engine;
    engine.start();

    const onResize = () => engine.handleResize();
    const onBlur = () => engine.clearInputs();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        onPause();
        return;
      }
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      engine.onKeyDown(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      engine.onKeyUp(e.code);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('blur', onBlur);
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      engine.destroy();
      engineRef.current = null;
    };
  }, [level, charId]);

  useEffect(() => {
    engineRef.current?.setSensitivity(sensitivity);
  }, [sensitivity]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    if (quizReward && quizReward.key !== lastRewardKeyRef.current) {
      lastRewardKeyRef.current = quizReward.key;
      engineRef.current?.applyQuizReward(quizReward.correct, quizReward.power);
    }
  }, [quizReward]);

  const powerPct =
    hud.activePower && hud.powerMaxTime > 0
      ? Math.max(0, Math.min(100, (hud.powerTimeLeft / hud.powerMaxTime) * 100))
      : 0;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      {/* Isolated Canvas Container */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Top HUD Overlay (pointer-events-none wrapper) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 p-2 sm:p-3.5 flex items-start justify-between gap-2.5">
        {/* Left Cluster: Hero Portrait Medallion, Hearts, Coins, Gems, Power */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Portrait + Stars */}
          <div className="hud-chip relative flex flex-col items-center rounded-2xl p-1">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-b from-sky-400/30 to-emerald-800/50 border border-amber-300/30 overflow-hidden flex items-center justify-center">
              <HeroAvatarCanvas charId={charId} size={46} scale={0.76} />
            </div>
            <div className="flex items-center gap-0.5 -mt-1.5 bg-slate-950/95 px-1.5 py-0.5 rounded-full border border-amber-400/40 shadow">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-3 h-3 ${
                    s <= hud.starsCollected
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Vitals & Treasure Counters */}
          <div className="flex flex-col gap-1.5">
            <div className="hud-chip flex items-center gap-2 rounded-xl px-2.5 py-1">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: hud.maxHp }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < hud.hp
                        ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_4px_rgba(244,63,94,0.65)]'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>
              <span className="text-slate-500 text-xs">·</span>
              <span className="font-mono-num text-xs font-bold text-amber-200">
                x{hud.lives}
              </span>
            </div>

            <div className="hud-chip flex items-center gap-3 rounded-xl px-2.5 py-1 text-xs font-bold">
              <span className="flex items-center gap-1 text-amber-300 font-mono-num">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                {hud.coins}
              </span>
              <span className="flex items-center gap-1 text-sky-300 font-mono-num">
                <Gem className="w-3.5 h-3.5 text-sky-400" />
                {hud.gems}
              </span>
              <span className="hidden sm:inline font-mono-num text-emerald-300">
                {hud.score} pts
              </span>
            </div>
          </div>

          {/* Active Power-Up Indicator */}
          {hud.activePower && (
            <div className="hidden sm:flex items-center gap-2 bg-slate-900/92 border-2 border-cyan-400/60 rounded-xl px-3 py-1.5 shadow-[0_0_18px_rgba(34,211,238,0.28)]">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/25 border border-cyan-300/40 text-cyan-300 flex items-center justify-center">
                <PowerIcon power={hud.activePower} className="w-4 h-4" />
              </div>
              <div className="w-24">
                <div className="flex justify-between text-[11px] font-bold text-cyan-100">
                  <span>{powerLabel(hud.activePower)}</span>
                  <span className="font-mono-num">{Math.ceil(hud.powerTimeLeft)}s</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-100"
                    style={{ width: `${powerPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center Cluster: Level Name + Current Section + Progress Bar or Boss HP */}
        <div className="hidden md:flex flex-col items-center gap-1.5 min-w-[240px]">
          <div className="hud-chip text-xs font-bold tracking-wide text-amber-100 px-3 py-1 rounded-xl">
            W{level.worldId}-{level.levelIndex} · {level.name}
            {hud.sectionLabel ? ` · ${hud.sectionLabel}` : ''}
          </div>

          {hud.bossName ? (
            <div className="w-60 bg-slate-900/92 border-2 border-rose-500/65 rounded-xl px-3 py-1.5 shadow-[0_0_20px_rgba(244,63,94,0.3)]">
              <div className="flex justify-between text-[11px] font-bold text-rose-200 mb-1">
                <span>{hud.bossName}</span>
                <span className="font-mono-num">
                  {hud.bossHp}/{hud.bossMaxHp}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-150"
                  style={{
                    width: `${Math.max(0, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="hud-chip w-56 rounded-full px-2.5 py-1 flex items-center gap-2">
              <div className="relative flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400"
                  style={{ width: `${hud.progressPct}%` }}
                />
              </div>
              <Flag className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            </div>
          )}
        </div>

        {/* Right Cluster: Science Unit Progress + Fullscreen + Pause */}
        <div className="pointer-events-auto flex items-center gap-2">
          {scienceHud && (
            <div
              title={`ඒකකය ${scienceHud.unitId}: ${scienceHud.unitTitle} (Unit ${scienceHud.activeOrdinal}/${scienceHud.totalSelected})`}
              className="hud-chip pointer-events-none flex items-center gap-1.5 sm:gap-2 rounded-xl px-2.5 sm:px-3 py-2"
            >
              <BookOpenCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="leading-none">
                <div className="font-mono-num text-[11px] sm:text-xs font-bold text-amber-200 whitespace-nowrap">
                  UNIT {scienceHud.unitId} – Q {scienceHud.askedInUnit}/{scienceHud.totalInUnit}
                </div>
                <div className="hidden lg:block text-[10px] text-slate-300 truncate max-w-[140px] mt-0.5">
                  {scienceHud.unitTitle}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFs ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            title={isFs ? 'Exit Fullscreen' : 'Fullscreen Landscape'}
            className="hud-chip w-11 h-11 rounded-xl hover:bg-slate-800 text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            {isFs ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause Game"
            className="hud-chip w-11 h-11 rounded-xl hover:bg-slate-800 text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Compact Active Power / Boss Banner */}
      {hud.activePower && (
        <div className="sm:hidden pointer-events-none absolute top-16 left-3 bg-slate-900/90 border border-cyan-400/60 rounded-lg px-2 py-1 flex items-center gap-1.5 text-[11px] font-bold text-cyan-200 shadow-lg">
          <PowerIcon power={hud.activePower} className="w-3.5 h-3.5" />
          <span className="font-mono-num">{Math.ceil(hud.powerTimeLeft)}s</span>
        </div>
      )}
      {hud.bossName && (
        <div className="md:hidden pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-52 bg-slate-900/90 border border-rose-500/60 rounded-lg px-2.5 py-1 shadow-lg">
          <div className="flex justify-between text-[10px] font-bold text-rose-200">
            <span>{hud.bossName}</span>
            <span className="font-mono-num">
              {hud.bossHp}/{hud.bossMaxHp}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5">
            <div
              className="h-full bg-rose-500"
              style={{
                width: `${Math.max(0, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Event Toast Banner */}
      {hud.toastText && (
        <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 bg-gradient-to-r from-slate-900/95 via-amber-950/90 to-slate-900/95 border-2 border-amber-400/65 text-amber-200 font-display text-sm sm:text-base font-bold px-5 py-1.5 rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.65)] animate-pop-in">
          {hud.toastText}
        </div>
      )}

      {/* Bottom Touch & Quick Action Controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-5 flex items-end justify-between">
        {/* Left D-Pad */}
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            aria-label="Move Left"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              engineRef.current?.setTouchDir('left', true);
            }}
            onPointerUp={() => engineRef.current?.setTouchDir('left', false)}
            onPointerCancel={() => engineRef.current?.setTouchDir('left', false)}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-slate-900/72 hover:bg-slate-800/85 active:bg-amber-500/85 border-2 border-amber-200/45 text-white flex items-center justify-center shadow-[inset_0_2px_4px_rgba(255,255,255,0.2),0_8px_20px_rgba(0,0,0,0.55)] active:scale-95 transition-transform cursor-pointer"
          >
            <ArrowLeft className="w-7 h-7" />
          </button>

          <button
            type="button"
            aria-label="Move Right"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              engineRef.current?.setTouchDir('right', true);
            }}
            onPointerUp={() => engineRef.current?.setTouchDir('right', false)}
            onPointerCancel={() => engineRef.current?.setTouchDir('right', false)}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-slate-900/72 hover:bg-slate-800/85 active:bg-amber-500/85 border-2 border-amber-200/45 text-white flex items-center justify-center shadow-[inset_0_2px_4px_rgba(255,255,255,0.2),0_8px_20px_rgba(0,0,0,0.55)] active:scale-95 transition-transform cursor-pointer"
          >
            <ArrowRight className="w-7 h-7" />
          </button>
        </div>

        {/* Center subtle desktop hint */}
        <div className="pointer-events-none hidden lg:block text-[11px] font-medium text-white/75 bg-slate-950/60 border border-white/10 px-3 py-1 rounded-lg">
          A/D or Arrows Move · Space Jump / Double Jump · W/Up Climb · E Power · Esc Pause
        </div>

        {/* Right Action Buttons: Climb/Swing (context), Power, Jump */}
        <div className="pointer-events-auto flex items-end gap-3">
          {(hud.nearVine || hud.isClimbingOrSwinging) && (
            <button
              type="button"
              aria-label="Climb or Swing Vine"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                engineRef.current?.setTouchDir('up', true);
                engineRef.current?.triggerInteract();
              }}
              onPointerUp={() => engineRef.current?.setTouchDir('up', false)}
              onPointerCancel={() => engineRef.current?.setTouchDir('up', false)}
              className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-emerald-500 to-emerald-700 border-2 border-emerald-200 text-white flex flex-col items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer"
            >
              <ArrowUp className="w-5 h-5" />
              <span className="text-[9px] font-bold uppercase">Vine</span>
            </button>
          )}

          {/* Power / Coin Shield Button */}
          <button
            type="button"
            aria-label="Activate Power"
            onClick={() => engineRef.current?.activatePowerAction()}
            disabled={!hud.bankedPower && (Boolean(hud.activePower) || hud.coins < 10)}
            className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full border-2 flex flex-col items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer ${
              hud.bankedPower
                ? 'bg-gradient-to-b from-cyan-400 to-blue-600 border-cyan-100 text-white'
                : !hud.activePower && hud.coins >= 10
                  ? 'bg-gradient-to-b from-amber-400 to-orange-500 border-amber-100 text-slate-950'
                  : 'bg-slate-900/55 border-white/20 text-white/40 cursor-not-allowed'
            }`}
            title={
              hud.bankedPower
                ? `Use ${powerLabel(hud.bankedPower)} (E)`
                : 'Spend 10 Coins for Shield Burst (E)'
            }
          >
            {hud.bankedPower ? (
              <PowerIcon power={hud.bankedPower} className="w-5 h-5" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            <span className="text-[9px] font-bold">
              {hud.bankedPower ? 'USE' : '10c'}
            </span>
          </button>

          {/* Jump / Double Jump Button */}
          <button
            type="button"
            aria-label="Jump"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              engineRef.current?.setTouchJump(true);
            }}
            onPointerUp={() => engineRef.current?.setTouchJump(false)}
            onPointerCancel={() => engineRef.current?.setTouchJump(false)}
            className="adventure-cta w-16 h-16 sm:w-18 sm:h-18 rounded-full text-slate-950 flex flex-col items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <ArrowUp className="w-7 h-7 stroke-[2.8]" />
            <span className="text-[10px] font-extrabold uppercase">Jump</span>
          </button>
        </div>
      </div>
    </div>
  );
}
