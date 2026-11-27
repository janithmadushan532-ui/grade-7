import { useEffect, useRef } from 'react';
import { drawExplorerCharacter } from '../game/characters';
import type { AnimState, CharacterId } from '../game/types';

interface HeroAvatarCanvasProps {
  charId: CharacterId;
  anim?: AnimState;
  size?: number;
  scale?: number;
  className?: string;
}

export function HeroAvatarCanvas({
  charId,
  anim = 'idle',
  size = 64,
  scale = 0.9,
  className = '',
}: HeroAvatarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const target = Math.floor(size * dpr);
      if (canvas.width !== target || canvas.height !== target) {
        canvas.width = target;
        canvas.height = target;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      drawExplorerCharacter(ctx, {
        charId,
        x: size * 0.5,
        y: size * 0.88,
        facing: 1,
        anim,
        time: t,
        scale,
      });
      ctx.restore();
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [charId, anim, size, scale]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={className}
    />
  );
}
