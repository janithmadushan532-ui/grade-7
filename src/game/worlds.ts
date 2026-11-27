import type {
  PlatformDef,
  SceneryPropDef,
  SectionTheme,
  WorldId,
} from './types';
import { roundRectPath } from './characters';

export interface WorldTheme {
  id: WorldId;
  name: string;
  subtitle: string;
  description: string;
  accentColor: string;
  badgeBg: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  farLayerColor: string;
  midLayerColor: string;
  nearLayerColor: string;
  groundBody: string;
  groundBodyDark: string;
  groundTop: string;
  groundTopHighlight: string;
  waterColor: string;
  waterSurface: string;
  ambientKind: 'leaves' | 'dust' | 'crystals' | 'sand' | 'snow' | 'fireflies';
}

export const WORLD_THEMES: Record<WorldId, WorldTheme> = {
  1: {
    id: 1,
    name: 'Green Jungle',
    subtitle: 'Emerald Canopy & Waterfalls',
    description:
      'Lush giant trees, swaying vines, misty waterfalls, wooden bridges, and mischievous jungle beasts.',
    accentColor: '#22C55E',
    badgeBg: 'from-emerald-600 to-green-800',
    skyTop: '#0284C7',
    skyMid: '#7DD3FC',
    skyBottom: '#D9F99D',
    farLayerColor: '#286675',
    midLayerColor: '#164E3F',
    nearLayerColor: '#0A281F',
    groundBody: '#7D5134',
    groundBodyDark: '#4D2F1C',
    groundTop: '#22C55E',
    groundTopHighlight: '#86EFAC',
    waterColor: 'rgba(14, 165, 233, 0.78)',
    waterSurface: '#E0F2FE',
    ambientKind: 'leaves',
  },
  2: {
    id: 2,
    name: 'Ancient Temple',
    subtitle: 'Sunlit Ruins & Stone Traps',
    description:
      'Weathered sandstone temples, moss-draped statues, glowing glyphs, torches, and swinging traps.',
    accentColor: '#F59E0B',
    badgeBg: 'from-amber-600 to-stone-800',
    skyTop: '#C2410C',
    skyMid: '#FB923C',
    skyBottom: '#FEF3C7',
    farLayerColor: '#7C533E',
    midLayerColor: '#523B2E',
    nearLayerColor: '#2E2018',
    groundBody: '#78716C',
    groundBodyDark: '#44403C',
    groundTop: '#A8A29E',
    groundTopHighlight: '#E7E5E4',
    waterColor: 'rgba(20, 184, 166, 0.74)',
    waterSurface: '#99F6E4',
    ambientKind: 'dust',
  },
  3: {
    id: 3,
    name: 'Crystal Cave',
    subtitle: 'Glowing Caverns & Underground Rivers',
    description:
      'Deep indigo caverns lit by cyan and amethyst crystal clusters, glowing fungi, and cavern lakes.',
    accentColor: '#38BDF8',
    badgeBg: 'from-cyan-600 to-indigo-900',
    skyTop: '#090D16',
    skyMid: '#17163B',
    skyBottom: '#2E2A6E',
    farLayerColor: '#1B2542',
    midLayerColor: '#14204A',
    nearLayerColor: '#090F24',
    groundBody: '#334155',
    groundBodyDark: '#1E293B',
    groundTop: '#38BDF8',
    groundTopHighlight: '#BAE6FD',
    waterColor: 'rgba(56, 189, 248, 0.68)',
    waterSurface: '#E0F2FE',
    ambientKind: 'crystals',
  },
  4: {
    id: 4,
    name: 'Lost Desert',
    subtitle: 'Golden Dunes & Buried Palaces',
    description:
      'Sweeping golden dunes, ancient pyramids, warm sunset light, swirling sandstorms, and sandstone cliffs.',
    accentColor: '#EAB308',
    badgeBg: 'from-yellow-600 to-orange-900',
    skyTop: '#0369A1',
    skyMid: '#F59E0B',
    skyBottom: '#FDE68A',
    farLayerColor: '#C26D1F',
    midLayerColor: '#9A4811',
    nearLayerColor: '#5E2A0A',
    groundBody: '#B45309',
    groundBodyDark: '#78350F',
    groundTop: '#FBBF24',
    groundTopHighlight: '#FEF3C7',
    waterColor: 'rgba(217, 119, 6, 0.85)',
    waterSurface: '#FCD34D',
    ambientKind: 'sand',
  },
  5: {
    id: 5,
    name: 'Frozen Mountain',
    subtitle: 'Alpine Peaks & Glacial Bridges',
    description:
      'Snow-draped pines, frozen waterfalls, ice caves, slippery ice ledges, and falling icicles.',
    accentColor: '#60A5FA',
    badgeBg: 'from-sky-500 to-slate-800',
    skyTop: '#1E3A8A',
    skyMid: '#60A5FA',
    skyBottom: '#E0F2FE',
    farLayerColor: '#64748B',
    midLayerColor: '#3F4E63',
    nearLayerColor: '#162032',
    groundBody: '#475569',
    groundBodyDark: '#334155',
    groundTop: '#F8FAFC',
    groundTopHighlight: '#FFFFFF',
    waterColor: 'rgba(59, 130, 246, 0.74)',
    waterSurface: '#DBEAFE',
    ambientKind: 'snow',
  },
  6: {
    id: 6,
    name: 'Magic Forest',
    subtitle: 'Aurora Canopy & Lost Kingdom Citadel',
    description:
      'Bioluminescent spirit trees, floating rune stones, enchanted waterfalls, and the Lost Kingdom throne.',
    accentColor: '#C084FC',
    badgeBg: 'from-purple-600 to-fuchsia-950',
    skyTop: '#14113B',
    skyMid: '#4C1D95',
    skyBottom: '#701A75',
    farLayerColor: '#3B0764',
    midLayerColor: '#270D54',
    nearLayerColor: '#12062B',
    groundBody: '#4C1D95',
    groundBodyDark: '#2E1065',
    groundTop: '#E879F9',
    groundTopHighlight: '#FAE8FF',
    waterColor: 'rgba(192, 132, 252, 0.72)',
    waterSurface: '#FAE8FF',
    ambientKind: 'fireflies',
  },
};

export const WORLD_LIST: WorldTheme[] = [
  WORLD_THEMES[1],
  WORLD_THEMES[2],
  WORLD_THEMES[3],
  WORLD_THEMES[4],
  WORLD_THEMES[5],
  WORLD_THEMES[6],
];

/**
 * Draws rich multi-layer 2D parallax scenery tailored uniquely to each of the 6 worlds.
 */
export function drawWorldBackground(
  ctx: CanvasRenderingContext2D,
  worldId: WorldId,
  camX: number,
  viewW: number,
  viewH: number,
  time: number,
  sectionTheme: SectionTheme = 'entry'
) {
  const theme = WORLD_THEMES[worldId];

  // 1. Dynamic Atmospheric Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  if (worldId === 1 && sectionTheme === 'deepForest') {
    skyGrad.addColorStop(0, '#0C2923');
    skyGrad.addColorStop(0.55, '#194A3D');
    skyGrad.addColorStop(1, '#2D6A4F');
  } else if (worldId === 1 && sectionTheme === 'ruins') {
    skyGrad.addColorStop(0, '#0284C7');
    skyGrad.addColorStop(0.55, '#67E8F9');
    skyGrad.addColorStop(1, '#FDE68A');
  } else if (worldId === 1 && sectionTheme === 'final') {
    skyGrad.addColorStop(0, '#1E1B4B');
    skyGrad.addColorStop(0.5, '#D97706');
    skyGrad.addColorStop(1, '#FDE047');
  } else {
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(0.58, theme.skyMid);
    skyGrad.addColorStop(1, theme.skyBottom);
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // 2. Celestial Layer (Sun / Crescent Moon / Aurora / Cavern Roof) + Clouds + Birds
  ctx.save();
  if (worldId === 1 || worldId === 2 || worldId === 4 || worldId === 5) {
    const sunX = viewW * 0.77;
    const sunY = worldId === 4 || worldId === 2 ? viewH * 0.25 : viewH * 0.19;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 135);
    sunGlow.addColorStop(0, 'rgba(255, 251, 224, 0.98)');
    sunGlow.addColorStop(0.35, 'rgba(254, 240, 138, 0.45)');
    sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 135, 0, Math.PI * 2);
    ctx.fill();

    drawClouds(ctx, camX * 0.05 + time * 7, viewW, viewH, worldId === 4 ? 0.35 : 0.85);
    if (worldId === 1 || worldId === 2) {
      drawSkyBirds(ctx, camX * 0.09, viewW, viewH, time);
    }
  } else if (worldId === 3) {
    // Deep Cavern Stalactite Vault & Distant Crystal Glow
    ctx.fillStyle = '#070B14';
    const step = 110;
    const offset = -(camX * 0.1) % step;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = offset - step; x <= viewW + step; x += step) {
      ctx.lineTo(x + step * 0.22, 54);
      ctx.lineTo(x + step * 0.46, 18);
      ctx.lineTo(x + step * 0.72, 68);
      ctx.lineTo(x + step, 22);
    }
    ctx.lineTo(viewW, 0);
    ctx.closePath();
    ctx.fill();
  } else if (worldId === 6) {
    // Twinkling stars + shimmering Aurora Ribbons + Enchanted Moon
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 137 - camX * 0.03) % viewW + viewW) % viewW;
      const sy = 22 + ((i * 53) % (viewH * 0.36));
      const r = 1 + (i % 2) * 0.8 + Math.sin(time * 3 + i) * 0.4;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.5, r), 0, Math.PI * 2);
      ctx.fill();
    }

    const auroraGrad = ctx.createLinearGradient(0, 15, viewW, viewH * 0.48);
    auroraGrad.addColorStop(0, 'rgba(45, 212, 191, 0.26)');
    auroraGrad.addColorStop(0.5, 'rgba(192, 132, 252, 0.34)');
    auroraGrad.addColorStop(1, 'rgba(244, 114, 182, 0.22)');
    ctx.fillStyle = auroraGrad;
    ctx.beginPath();
    ctx.moveTo(0, viewH * 0.2);
    for (let x = 0; x <= viewW; x += 50) {
      ctx.lineTo(x, viewH * 0.24 + Math.sin(x * 0.012 + time * 1.1) * 26);
    }
    ctx.lineTo(viewW, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    const moonX = viewW * 0.8;
    const moonY = viewH * 0.18;
    const moonHalo = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 84);
    moonHalo.addColorStop(0, 'rgba(250, 232, 255, 0.92)');
    moonHalo.addColorStop(0.45, 'rgba(232, 121, 249, 0.3)');
    moonHalo.addColorStop(1, 'rgba(232, 121, 249, 0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 84, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Distant Mountain / Pyramid / Cavern Ridge Layer (0.12x)
  drawDistantMountains(ctx, worldId, camX * 0.12, viewW, viewH, sectionTheme);

  // 4. Far Parallax Cliffs, Waterfalls, Ziggurats, Glacial Caves (0.23x)
  drawFarSilhouette(ctx, worldId, camX * 0.23, viewW, viewH, theme, time, sectionTheme);

  // 5. Atmospheric Horizon Mist / Subterranean Lake Shimmer
  if (worldId === 3) {
    // Subterranean Glowing Crystal Lake Horizon Reflection
    const lakeGrad = ctx.createLinearGradient(0, viewH * 0.74, 0, viewH);
    lakeGrad.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    lakeGrad.addColorStop(1, 'rgba(15, 23, 42, 0.5)');
    ctx.fillStyle = lakeGrad;
    ctx.fillRect(0, viewH * 0.74, viewW, viewH * 0.26);
  } else {
    const fogGrad = ctx.createLinearGradient(0, viewH * 0.42, 0, viewH * 0.84);
    const fogAlpha = sectionTheme === 'deepForest' ? 0.35 : worldId === 5 ? 0.3 : 0.22;
    const fogColor =
      worldId === 4
        ? '254, 240, 138'
        : worldId === 6
          ? '233, 213, 255'
          : '226, 252, 239';
    fogGrad.addColorStop(0, `rgba(${fogColor}, 0)`);
    fogGrad.addColorStop(0.55, `rgba(${fogColor}, ${fogAlpha})`);
    fogGrad.addColorStop(1, `rgba(${fogColor}, 0)`);
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, viewH * 0.42, viewW, viewH * 0.42);
  }

  // 6. Mid Parallax Forest Trees, Carved Pillars, Crystal Spires, Dunes, Pines (0.44x)
  drawMidDetails(ctx, worldId, camX * 0.44, viewW, viewH, theme, time, sectionTheme);

  // 7. Sunbeams / Temple Torches Light Shafts
  if (worldId === 1 || worldId === 2 || worldId === 6) {
    ctx.save();
    ctx.fillStyle =
      worldId === 6
        ? 'rgba(232, 121, 249, 0.08)'
        : worldId === 2
          ? 'rgba(251, 191, 36, 0.09)'
          : sectionTheme === 'deepForest'
            ? 'rgba(167, 243, 208, 0.07)'
            : 'rgba(254, 249, 195, 0.12)';
    const beamStep = 310;
    const beamOff = -((camX * 0.3) % beamStep);
    for (let bx = beamOff - beamStep; bx < viewW + beamStep; bx += beamStep) {
      ctx.beginPath();
      ctx.moveTo(bx + 40, 0);
      ctx.lineTo(bx + 115, 0);
      ctx.lineTo(bx + 20, viewH);
      ctx.lineTo(bx - 80, viewH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 8. World 1 Butterflies fluttering gently in near-background
  if (worldId === 1 || worldId === 6) {
    drawButterflies(ctx, camX * 0.52, viewW, viewH, time, worldId === 6);
  }
}

function drawClouds(
  ctx: CanvasRenderingContext2D,
  scrollX: number,
  viewW: number,
  viewH: number,
  alpha: number
) {
  ctx.save();
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  const span = 340;
  const start = -(scrollX % span);
  for (let x = start - span; x < viewW + span; x += span) {
    const cy = viewH * 0.14 + (Math.abs(Math.floor((x + scrollX) / span)) % 2) * 34;
    ctx.beginPath();
    ctx.arc(x, cy, 22, 0, Math.PI * 2);
    ctx.arc(x + 25, cy - 10, 30, 0, Math.PI * 2);
    ctx.arc(x + 56, cy - 2, 24, 0, Math.PI * 2);
    ctx.arc(x + 78, cy + 4, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSkyBirds(
  ctx: CanvasRenderingContext2D,
  scrollX: number,
  viewW: number,
  viewH: number,
  time: number
) {
  ctx.save();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  const span = 460;
  const start = -((scrollX - time * 26) % span);
  for (let x = start - span; x < viewW + span; x += span) {
    for (let b = 0; b < 3; b++) {
      const bx = x + b * 24;
      const by = viewH * 0.17 + b * 11 + Math.sin(time * 2.5 + b) * 5;
      const flap = Math.sin(time * 8 + b * 1.3) * 4;
      ctx.beginPath();
      ctx.moveTo(bx - 7, by + flap);
      ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + flap);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawButterflies(
  ctx: CanvasRenderingContext2D,
  scrollX: number,
  viewW: number,
  viewH: number,
  time: number,
  magic: boolean
) {
  ctx.save();
  const span = 380;
  const start = -(scrollX % span);
  for (let x = start - span; x < viewW + span; x += span) {
    const bx = x + 120 + Math.sin(time * 1.7 + x) * 18;
    const by = viewH * 0.56 + Math.cos(time * 2.3 + x * 0.01) * 24;
    const flap = Math.abs(Math.sin(time * 11 + x)) * 5.5 + 1.5;
    ctx.fillStyle = magic ? '#E879F9' : '#FACC15';
    ctx.beginPath();
    ctx.ellipse(bx - 3, by, flap, 3.2, -0.3, 0, Math.PI * 2);
    ctx.ellipse(bx + 3, by, flap, 3.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDistantMountains(
  ctx: CanvasRenderingContext2D,
  worldId: WorldId,
  scrollX: number,
  viewW: number,
  viewH: number,
  sectionTheme: SectionTheme
) {
  ctx.save();
  const color =
    worldId === 1
      ? sectionTheme === 'deepForest'
        ? '#143832'
        : '#4A8E9E'
      : WORLD_THEMES[worldId].farLayerColor;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.62;
  const seg = 380;
  const off = -(scrollX % seg);
  ctx.beginPath();
  ctx.moveTo(0, viewH);
  for (let x = off - seg; x <= viewW + seg; x += seg) {
    if (worldId === 4) {
      // Sweeping dunes + distant pyramids
      ctx.lineTo(x, viewH * 0.65);
      ctx.lineTo(x + seg * 0.32, viewH * 0.36);
      ctx.lineTo(x + seg * 0.64, viewH * 0.65);
      ctx.quadraticCurveTo(x + seg * 0.85, viewH * 0.54, x + seg, viewH * 0.62);
    } else {
      ctx.lineTo(x, viewH * 0.62);
      ctx.lineTo(x + seg * 0.38, viewH * 0.29);
      ctx.lineTo(x + seg * 0.7, viewH * 0.52);
      ctx.lineTo(x + seg, viewH * 0.36);
    }
  }
  ctx.lineTo(viewW, viewH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFarSilhouette(
  ctx: CanvasRenderingContext2D,
  worldId: WorldId,
  scrollX: number,
  viewW: number,
  viewH: number,
  theme: WorldTheme,
  time: number,
  sectionTheme: SectionTheme
) {
  ctx.save();
  const baseY = viewH * 0.72;
  ctx.fillStyle =
    worldId === 1 && sectionTheme === 'deepForest' ? '#123D33' : theme.farLayerColor;

  if (worldId === 1) {
    const seg = 320;
    const offset = -(scrollX % seg);
    const showHeavyWaterfalls = sectionTheme === 'waterfall' || sectionTheme === 'bridge';
    for (let x = offset - seg; x < viewW + seg; x += seg) {
      roundRectPath(ctx, x, viewH * 0.38, seg - 36, viewH * 0.65, 24);
      ctx.fill();

      ctx.fillStyle = sectionTheme === 'deepForest' ? '#166534' : '#34D399';
      roundRectPath(ctx, x + 6, viewH * 0.38, seg - 48, 12, 6);
      ctx.fill();

      // Animated Cascading Waterfall
      const wfW = showHeavyWaterfalls ? 46 : 24;
      const wfX = x + seg * 0.42;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.66)';
      ctx.fillRect(wfX, viewH * 0.4, wfW, viewH * 0.56);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      const shY = (time * 120) % 54;
      for (let y = viewH * 0.41 + shY; y < viewH * 0.92; y += 54) {
        ctx.fillRect(wfX + 5, y, 5, 20);
        ctx.fillRect(wfX + wfW * 0.56, y + 16, 4, 15);
      }

      ctx.fillStyle = 'rgba(224, 242, 254, 0.48)';
      ctx.beginPath();
      ctx.ellipse(wfX + wfW / 2, viewH * 0.87, wfW * 0.9, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      if (sectionTheme === 'ruins' || sectionTheme === 'final') {
        ctx.fillStyle = '#57534E';
        ctx.fillRect(x + 30, viewH * 0.25, 36, 90);
        ctx.fillRect(x + 22, viewH * 0.23, 52, 12);
      }

      ctx.fillStyle =
        sectionTheme === 'deepForest' ? '#123D33' : theme.farLayerColor;
    }
  } else if (worldId === 2) {
    // Ancient Temple Ziggurats, Carved Arches & Flickering Torches
    const seg = 380;
    const offset = -(scrollX % seg);
    for (let x = offset - seg; x < viewW + seg; x += seg) {
      ctx.fillStyle = theme.farLayerColor;
      ctx.fillRect(x + 40, baseY - 125, 145, 265);
      ctx.fillRect(x + 65, baseY - 170, 95, 50);
      ctx.fillRect(x + 92, baseY - 205, 42, 40);
      ctx.fillRect(x + 230, baseY - 95, 24, 200);
      ctx.fillRect(x + 300, baseY - 95, 24, 200);
      ctx.fillRect(x + 225, baseY - 115, 105, 24);

      // Glowing ancient symbol on temple wall
      ctx.fillStyle = `rgba(251, 191, 36, ${0.45 + 0.3 * Math.sin(time * 3 + x)})`;
      ctx.beginPath();
      ctx.arc(x + 112, baseY - 144, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (worldId === 3) {
    const seg = 280;
    const offset = -(scrollX % seg);
    for (let x = offset - seg; x < viewW + seg; x += seg) {
      ctx.fillStyle = theme.farLayerColor;
      ctx.fillRect(x + 20, 0, 44, viewH);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
      ctx.beginPath();
      ctx.moveTo(x + 140, baseY + 120);
      ctx.lineTo(x + 160, baseY - 135);
      ctx.lineTo(x + 195, baseY - 92);
      ctx.lineTo(x + 205, baseY + 120);
      ctx.closePath();
      ctx.fill();
    }
  } else if (worldId === 4) {
    // Pyramids & Sweeping Sunlit Dunes
    const seg = 420;
    const offset = -(scrollX % seg);
    for (let x = offset - seg; x < viewW + seg; x += seg) {
      ctx.fillStyle = 'rgba(180, 83, 9, 0.5)';
      ctx.beginPath();
      ctx.moveTo(x + 85, baseY + 40);
      ctx.lineTo(x + 195, baseY - 148);
      ctx.lineTo(x + 305, baseY + 40);
      ctx.closePath();
      ctx.fill();

      // Sunlit pyramid face
      ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.beginPath();
      ctx.moveTo(x + 195, baseY - 148);
      ctx.lineTo(x + 305, baseY + 40);
      ctx.lineTo(x + 195, baseY + 40);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.farLayerColor;
      ctx.beginPath();
      ctx.moveTo(x, viewH);
      ctx.quadraticCurveTo(x + seg * 0.5, baseY - 70, x + seg, baseY + 20);
      ctx.lineTo(x + seg, viewH);
      ctx.closePath();
      ctx.fill();
    }
  } else if (worldId === 5) {
    // Frozen Peaks + Glacial Waterfalls
    const seg = 340;
    const offset = -(scrollX % seg);
    for (let x = offset - seg; x < viewW + seg; x += seg) {
      ctx.fillStyle = theme.farLayerColor;
      ctx.beginPath();
      ctx.moveTo(x - 20, viewH);
      ctx.lineTo(x + seg * 0.5, viewH * 0.26);
      ctx.lineTo(x + seg + 20, viewH);
      ctx.closePath();
      ctx.fill();

      // Snow Cap
      ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
      ctx.beginPath();
      ctx.moveTo(x + seg * 0.5, viewH * 0.26);
      ctx.lineTo(x + seg * 0.5 - 54, viewH * 0.44);
      ctx.lineTo(x + seg * 0.5 - 15, viewH * 0.4);
      ctx.lineTo(x + seg * 0.5 + 15, viewH * 0.45);
      ctx.lineTo(x + seg * 0.5 + 56, viewH * 0.43);
      ctx.closePath();
      ctx.fill();

      // Frozen Waterfall Streak
      ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.fillRect(x + seg * 0.5 - 8, viewH * 0.45, 16, viewH * 0.4);
    }
  } else if (worldId === 6) {
    // Floating Enchanted Crystals + Magic Waterfalls
    const seg = 360;
    const offset = -(scrollX % seg);
    for (let x = offset - seg; x < viewW + seg; x += seg) {
      const bob = Math.sin(time * 1.3 + x * 0.01) * 10;
      ctx.fillStyle = theme.farLayerColor;
      ctx.beginPath();
      ctx.moveTo(x + 80, viewH * 0.45 + bob);
      ctx.lineTo(x + 120, viewH * 0.18 + bob);
      ctx.lineTo(x + 160, viewH * 0.45 + bob);
      ctx.lineTo(x + 120, viewH * 0.64 + bob);
      ctx.closePath();
      ctx.fill();

      // Magic waterfall ribbon
      ctx.fillStyle = 'rgba(232, 121, 249, 0.3)';
      ctx.fillRect(x + 256, viewH * 0.46, 22, viewH * 0.45);

      ctx.strokeStyle = 'rgba(232, 121, 249, 0.42)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 267, viewH * 0.42 - bob * 0.5, 42, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawMidDetails(
  ctx: CanvasRenderingContext2D,
  worldId: WorldId,
  scrollX: number,
  viewW: number,
  viewH: number,
  theme: WorldTheme,
  time: number,
  sectionTheme: SectionTheme
) {
  ctx.save();
  const seg = 250;
  const offset = -(scrollX % seg);

  for (let x = offset - seg; x < viewW + seg; x += seg) {
    if (worldId === 1) {
      ctx.fillStyle = sectionTheme === 'deepForest' ? '#0F382C' : theme.midLayerColor;
      ctx.fillRect(x + 56, viewH * 0.46, 28, viewH * 0.56);
      ctx.beginPath();
      ctx.arc(x + 70, viewH * 0.44, 54, 0, Math.PI * 2);
      ctx.arc(x + 34, viewH * 0.49, 36, 0, Math.PI * 2);
      ctx.arc(x + 106, viewH * 0.5, 38, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = sectionTheme === 'deepForest' ? '#166534' : '#228B56';
      ctx.beginPath();
      ctx.arc(x + 64, viewH * 0.41, 35, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 185, 0);
      ctx.quadraticCurveTo(
        x + 195 + Math.sin(time * 2 + x * 0.02) * 10,
        viewH * 0.22,
        x + 188,
        viewH * 0.39
      );
      ctx.stroke();
    } else if (worldId === 2) {
      // Carved Temple Pillars + Wall Torch Glow
      ctx.fillStyle = theme.midLayerColor;
      ctx.fillRect(x + 50, viewH * 0.48, 34, viewH * 0.55);
      ctx.fillRect(x + 42, viewH * 0.46, 50, 16);
      ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
      ctx.fillRect(x + 54, viewH * 0.48, 8, 42);

      // Flickering Torch Flame on pillar
      const flick = Math.sin(time * 16 + x) * 2.5;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.3)';
      ctx.beginPath();
      ctx.arc(x + 67, viewH * 0.56, 20 + flick, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(x + 67, viewH * 0.56, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (worldId === 3) {
      const glow = 0.58 + 0.25 * Math.sin(time * 3 + x);
      ctx.fillStyle = `rgba(167, 139, 250, ${glow})`;
      ctx.beginPath();
      ctx.moveTo(x + 90, viewH * 0.85);
      ctx.lineTo(x + 102, viewH * 0.6);
      ctx.lineTo(x + 118, viewH * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = `rgba(56, 189, 248, ${glow})`;
      ctx.beginPath();
      ctx.moveTo(x + 112, viewH * 0.85);
      ctx.lineTo(x + 128, viewH * 0.66);
      ctx.lineTo(x + 140, viewH * 0.85);
      ctx.closePath();
      ctx.fill();
    } else if (worldId === 4) {
      ctx.fillStyle = theme.midLayerColor;
      ctx.beginPath();
      ctx.moveTo(x - 20, viewH);
      ctx.quadraticCurveTo(x + seg * 0.5, viewH * 0.66, x + seg + 20, viewH);
      ctx.fill();
      // Sandstone obelisk
      ctx.fillRect(x + 188, viewH * 0.56, 20, 125);
      ctx.beginPath();
      ctx.moveTo(x + 188, viewH * 0.56);
      ctx.lineTo(x + 198, viewH * 0.51);
      ctx.lineTo(x + 208, viewH * 0.56);
      ctx.closePath();
      ctx.fill();
    } else if (worldId === 5) {
      ctx.fillStyle = theme.midLayerColor;
      const py = viewH * 0.62;
      for (let tier = 0; tier < 3; tier++) {
        ctx.beginPath();
        ctx.moveTo(x + 110, py - tier * 34);
        ctx.lineTo(x + 65 + tier * 8, py + 45 - tier * 30);
        ctx.lineTo(x + 155 - tier * 8, py + 45 - tier * 30);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.moveTo(x + 110, py - 68);
      ctx.lineTo(x + 92, py - 44);
      ctx.lineTo(x + 128, py - 44);
      ctx.closePath();
      ctx.fill();
    } else if (worldId === 6) {
      ctx.fillStyle = theme.midLayerColor;
      ctx.fillRect(x + 85, viewH * 0.5, 24, viewH * 0.55);
      ctx.fillStyle = 'rgba(192, 132, 252, 0.36)';
      ctx.beginPath();
      ctx.arc(x + 97, viewH * 0.48, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.38)';
      ctx.beginPath();
      ctx.arc(x + 122, viewH * 0.52, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draws foreground framing silhouettes for true 2.5D depth without blocking gameplay.
 */
export function drawForegroundFrame(
  ctx: CanvasRenderingContext2D,
  worldId: WorldId,
  camX: number,
  viewW: number,
  viewH: number
) {
  const theme = WORLD_THEMES[worldId];
  ctx.save();
  ctx.fillStyle = theme.nearLayerColor;
  ctx.globalAlpha = worldId === 3 ? 0.66 : 0.78;

  const span = 240;
  const start = -((camX * 1.28) % span);
  for (let x = start - span; x < viewW + span; x += span) {
    if (worldId === 3) {
      ctx.beginPath();
      ctx.moveTo(x + 20, 0);
      ctx.lineTo(x + 42, 24);
      ctx.lineTo(x + 68, 0);
      ctx.moveTo(x + 130, 0);
      ctx.lineTo(x + 158, 30);
      ctx.lineTo(x + 190, 0);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x + 45, viewH);
      ctx.lineTo(x + 70, viewH - 22);
      ctx.lineTo(x + 98, viewH);
      ctx.moveTo(x + 150, viewH);
      ctx.lineTo(x + 178, viewH - 26);
      ctx.lineTo(x + 210, viewH);
      ctx.fill();
    } else if (worldId === 4) {
      ctx.beginPath();
      ctx.ellipse(x + 70, viewH + 5, 76, 17, -0.08, 0, Math.PI * 2);
      ctx.ellipse(x + 190, viewH + 7, 84, 19, 0.06, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(x + 40, -4, 58, 22, 0.12, 0, Math.PI * 2);
      ctx.ellipse(x + 145, -8, 68, 24, -0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(x + 55, viewH + 4, 54, 18, -0.18, 0, Math.PI * 2);
      ctx.ellipse(x + 165, viewH + 6, 62, 20, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draws rich, hand-crafted in-world scenery props on platforms.
 */
export function drawSceneryProp(
  ctx: CanvasRenderingContext2D,
  prop: SceneryPropDef,
  time: number
) {
  const sc = prop.scale ?? 1;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.scale(sc, sc);

  if (prop.kind === 'tree') {
    const trunkGrad = ctx.createLinearGradient(-12, -112, 12, 0);
    trunkGrad.addColorStop(0, '#855332');
    trunkGrad.addColorStop(1, '#4A2B16');
    ctx.fillStyle = trunkGrad;
    ctx.strokeStyle = '#2A180D';
    ctx.lineWidth = 2;
    roundRectPath(ctx, -11, -112, 22, 112, 5);
    ctx.fill();
    ctx.stroke();

    // Flared tree roots
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.quadraticCurveTo(-11, -10, -10, -22);
    ctx.lineTo(10, -22);
    ctx.quadraticCurveTo(11, -10, 18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bark streaks
    ctx.strokeStyle = '#3B2110';
    ctx.beginPath();
    ctx.moveTo(-4, -90);
    ctx.lineTo(-4, -30);
    ctx.moveTo(4, -70);
    ctx.lineTo(4, -18);
    ctx.stroke();

    const sway = Math.sin(time * 1.8 + prop.x * 0.01) * 2;
    ctx.fillStyle = '#15803D';
    ctx.strokeStyle = '#052E16';
    ctx.beginPath();
    ctx.arc(-24 + sway, -112, 26, 0, Math.PI * 2);
    ctx.arc(24 + sway, -112, 26, 0, Math.PI * 2);
    ctx.arc(0 + sway, -132, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(-14 + sway, -118, 18, 0, Math.PI * 2);
    ctx.arc(14 + sway, -118, 17, 0, Math.PI * 2);
    ctx.arc(0 + sway, -136, 22, 0, Math.PI * 2);
    ctx.fill();

    // Sunlit upper canopy highlight
    ctx.fillStyle = '#86EFAC';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(-5 + sway, -142, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (prop.kind === 'fern') {
    const sway = Math.sin(time * 3 + prop.x * 0.05) * 0.08;
    ctx.fillStyle = '#16A34A';
    ctx.strokeStyle = '#052E16';
    ctx.lineWidth = 1.6;
    for (const [ang, len] of [
      [-0.65, 22],
      [-0.25, 27],
      [0.25, 27],
      [0.65, 22],
    ]) {
      ctx.save();
      ctx.rotate(ang + sway);
      ctx.beginPath();
      ctx.ellipse(0, -len * 0.5, 5.2, len * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (prop.kind === 'flower') {
    const sway = Math.sin(time * 3.2 + prop.x) * 2;
    ctx.strokeStyle = '#16A34A';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway, -8, sway, -16);
    ctx.stroke();

    ctx.fillStyle = prop.x % 2 === 0 ? '#F43F5E' : '#FACC15';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(sway + Math.cos(a) * 5, -17 + Math.sin(a) * 5, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(sway, -17, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'rock') {
    const rGrad = ctx.createLinearGradient(0, -24, 0, 0);
    rGrad.addColorStop(0, '#94A3B8');
    rGrad.addColorStop(1, '#475569');
    ctx.fillStyle = rGrad;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-14, -18);
    ctx.lineTo(-2, -24);
    ctx.lineTo(14, -15);
    ctx.lineTo(19, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.ellipse(-2, -21, 8, 3, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'ruinPillar') {
    const pGrad = ctx.createLinearGradient(-16, 0, 16, 0);
    pGrad.addColorStop(0, '#A8A29E');
    pGrad.addColorStop(1, '#57534E');
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, -16, -92, 32, 92, 4);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -22, -98, 44, 14, 4);
    ctx.fill();
    ctx.stroke();

    // Glowing carved rune glyph
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.65 + 0.3 * Math.sin(time * 4)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -48, 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.ellipse(-6, -84, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'caveArch') {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, -46, -110, 92, 110, 42);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0B1120';
    roundRectPath(ctx, -30, -90, 60, 90, 28);
    ctx.fill();
  } else if (prop.kind === 'signpost') {
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#291509';
    ctx.lineWidth = 2;
    ctx.fillRect(-3, -36, 6, 36);
    roundRectPath(ctx, -18, -44, 38, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-8, -38);
    ctx.lineTo(6, -38);
    ctx.lineTo(6, -42);
    ctx.lineTo(14, -35);
    ctx.lineTo(6, -28);
    ctx.lineTo(6, -32);
    ctx.lineTo(-8, -32);
    ctx.closePath();
    ctx.fill();
  } else if (prop.kind === 'crystalCluster') {
    const pulse = 0.7 + 0.3 * Math.sin(time * 3 + prop.x * 0.03);
    ctx.fillStyle = `rgba(56, 189, 248, ${0.25 * pulse})`;
    ctx.beginPath();
    ctx.arc(0, -24, 36, 0, Math.PI * 2);
    ctx.fill();

    const shards: Array<[number, number, number, string]> = [
      [-14, -30, -0.25, '#A855F7'],
      [14, -26, 0.28, '#38BDF8'],
      [0, -44, 0.02, '#67E8F9'],
    ];
    for (const [sx, sy, rot, col] of shards) {
      ctx.save();
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 8, 0);
      ctx.lineTo(sx - 5, sy * 0.7);
      ctx.lineTo(sx, sy);
      ctx.lineTo(sx + 6, sy * 0.65);
      ctx.lineTo(sx + 8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (prop.kind === 'cactus') {
    ctx.fillStyle = '#15803D';
    ctx.strokeStyle = '#052E16';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, -9, -68, 18, 68, 8);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -26, -48, 18, 12, 6);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -26, -60, 11, 20, 5);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 8, -40, 18, 12, 6);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 15, -54, 11, 22, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(0, -71, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'snowPine') {
    ctx.fillStyle = '#5C3A21';
    ctx.fillRect(-7, -24, 14, 24);
    for (let tier = 0; tier < 3; tier++) {
      const ty = -24 - tier * 24;
      const hw = 34 - tier * 7;
      ctx.fillStyle = '#1E4D40';
      ctx.strokeStyle = '#0F2922';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, ty - 34);
      ctx.lineTo(-hw, ty);
      ctx.lineTo(hw, ty);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(0, ty - 34);
      ctx.lineTo(-hw * 0.55, ty - 16);
      ctx.lineTo(-hw * 0.15, ty - 20);
      ctx.lineTo(hw * 0.18, ty - 14);
      ctx.lineTo(hw * 0.55, ty - 17);
      ctx.closePath();
      ctx.fill();
    }
  } else if (prop.kind === 'magicTree') {
    const sway = Math.sin(time * 2 + prop.x * 0.02) * 2.5;
    ctx.fillStyle = '#3B0764';
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, -11, -108, 22, 108, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7E22CE';
    ctx.beginPath();
    ctx.arc(-22 + sway, -108, 25, 0, Math.PI * 2);
    ctx.arc(22 + sway, -108, 25, 0, Math.PI * 2);
    ctx.arc(0 + sway, -128, 30, 0, Math.PI * 2);
    ctx.fill();

    const pulse = 0.65 + 0.35 * Math.sin(time * 3.5 + prop.x);
    ctx.fillStyle = `rgba(232, 121, 249, ${0.78 * pulse})`;
    ctx.beginPath();
    ctx.arc(-10 + sway, -118, 12, 0, Math.PI * 2);
    ctx.arc(14 + sway, -112, 10, 0, Math.PI * 2);
    ctx.arc(0 + sway, -135, 16, 0, Math.PI * 2);
    ctx.fill();

    // Glowing mushrooms at roots
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(-16, -6, 6, Math.PI, 0);
    ctx.arc(15, -5, 5, Math.PI, 0);
    ctx.fill();
  } else if (prop.kind === 'statue') {
    ctx.fillStyle = '#57534E';
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, -22, -16, 44, 16, 4);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -16, -68, 32, 52, 6);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -20, -90, 40, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(-7, -77, 3.2, 0, Math.PI * 2);
    ctx.arc(7, -77, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Renders every platform with hand-painted depth, material trim, overhangs, and world character.
 */
export function drawPlatform(
  ctx: CanvasRenderingContext2D,
  plat: PlatformDef,
  worldId: WorldId,
  drawX: number,
  drawY: number,
  shakeOffset = 0,
  time = 0
) {
  const theme = WORLD_THEMES[worldId];
  const x = drawX + shakeOffset;
  const y = drawY;
  const w = plat.w;
  const h = plat.h;
  const style = plat.style ?? (worldId === 2 ? 'stone' : 'grass');

  ctx.save();

  if (plat.kind === 'bridge') {
    const plankW = 22;
    // Rope railings & wooden end posts
    ctx.fillStyle = '#5C3A21';
    ctx.strokeStyle = '#291509';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y - 16, 7, 18);
    ctx.strokeRect(x, y - 16, 7, 18);
    ctx.fillRect(x + w - 7, y - 16, 7, 18);
    ctx.strokeRect(x + w - 7, y - 16, 7, 18);

    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + 3, y - 13);
    ctx.quadraticCurveTo(x + w * 0.5, y - 3, x + w - 3, y - 13);
    ctx.stroke();

    ctx.fillStyle = '#92400E';
    ctx.strokeStyle = '#291509';
    ctx.lineWidth = 2;
    for (let px = x; px < x + w; px += plankW) {
      const pw = Math.min(plankW - 2, x + w - px);
      roundRectPath(ctx, px, y, pw, Math.min(h, 16), 3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x + w, y + 6);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (plat.kind === 'moving') {
    const movGrad = ctx.createLinearGradient(x, y, x, y + h);
    movGrad.addColorStop(0, '#475569');
    movGrad.addColorStop(1, '#1E293B');
    ctx.fillStyle = movGrad;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.accentColor;
    roundRectPath(ctx, x + 3, y + 2, w - 6, 8, 4);
    ctx.fill();

    // Glowing thruster nodes underneath
    const glow = 0.55 + 0.45 * Math.sin(time * 8);
    ctx.fillStyle = `rgba(56, 189, 248, ${glow})`;
    ctx.beginPath();
    ctx.arc(x + 14, y + h + 2, 4, 0, Math.PI);
    ctx.arc(x + w - 14, y + h + 2, 4, 0, Math.PI);
    ctx.fill();

    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(x + 12, y + h / 2 + 2, 3, 0, Math.PI * 2);
    ctx.arc(x + w - 12, y + h / 2 + 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (plat.kind === 'falling') {
    ctx.fillStyle = '#92400E';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3, y);
    ctx.lineTo(x + w * 0.36, y + h * 0.55);
    ctx.lineTo(x + w * 0.28, y + h);
    ctx.moveTo(x + w * 0.7, y);
    ctx.lineTo(x + w * 0.64, y + h * 0.6);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (plat.kind === 'ice') {
    const iceGrad = ctx.createLinearGradient(x, y, x, y + h);
    iceGrad.addColorStop(0, '#F0F9FF');
    iceGrad.addColorStop(0.32, '#7DD3FC');
    iceGrad.addColorStop(1, '#0284C7');
    ctx.fillStyle = iceGrad;
    ctx.strokeStyle = '#0369A1';
    ctx.lineWidth = 2;
    roundRectPath(ctx, x, y, w, h, 7);
    ctx.fill();
    ctx.stroke();

    // Specular shine & little hanging icicles
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 6);
    ctx.lineTo(x + Math.min(w - 10, 44), y + 6);
    ctx.stroke();

    ctx.fillStyle = '#BAE6FD';
    for (let ix = x + 16; ix < x + w - 16; ix += 34) {
      ctx.beginPath();
      ctx.moveTo(ix - 4, y + h);
      ctx.lineTo(ix, y + h + 8);
      ctx.lineTo(ix + 4, y + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (style === 'hanging') {
    ctx.strokeStyle = '#65A30D';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 14, 0);
    ctx.lineTo(x + 14, y + 4);
    ctx.moveTo(x + w - 14, 0);
    ctx.lineTo(x + w - 14, y + 4);
    ctx.stroke();

    ctx.fillStyle = '#92400E';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, x, y, w, h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4ADE80';
    roundRectPath(ctx, x + 2, y, w - 4, 7, 4);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (style === 'wood') {
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#291509';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, x, y, w, h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#B45309';
    roundRectPath(ctx, x + 3, y + 2, w - 6, Math.min(10, h - 4), 4);
    ctx.fill();

    ctx.fillStyle = '#FDE047';
    for (let rx = x + 16; rx < x + w - 12; rx += 42) {
      ctx.beginPath();
      ctx.arc(rx, y + Math.min(12, h / 2), 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (style === 'floating') {
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, x, y, w, h, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38BDF8';
    roundRectPath(ctx, x + 8, y + h - 7, w - 16, 4, 2);
    ctx.fill();

    ctx.fillStyle = theme.groundTop;
    roundRectPath(ctx, x, y, w, 9, 5);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (style === 'stone') {
    const stoneGrad = ctx.createLinearGradient(x, y, x, y + h);
    stoneGrad.addColorStop(0, '#828E9E');
    stoneGrad.addColorStop(1, '#475569');
    ctx.fillStyle = stoneGrad;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, x, y, w, h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    for (let bx = x + 36; bx < x + w - 10; bx += 36) {
      ctx.beginPath();
      ctx.moveTo(bx, y + 2);
      ctx.lineTo(bx, y + Math.min(h, 46));
      ctx.stroke();
    }
    ctx.fillStyle = '#22C55E';
    roundRectPath(ctx, x - 1, y - 1, w + 2, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#86EFAC';
    roundRectPath(ctx, x + 4, y + 1, w - 8, 3, 2);
    ctx.fill();
    ctx.fillStyle = '#16A34A';
    for (let mx = x + 14; mx < x + w - 14; mx += 26) {
      ctx.beginPath();
      ctx.arc(mx, y + 9, 4.5, 0, Math.PI);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (style === 'crystal') {
    const cryGrad = ctx.createLinearGradient(x, y, x, y + h);
    cryGrad.addColorStop(0, '#312E81');
    cryGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = cryGrad;
    ctx.strokeStyle = '#090D16';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(168, 85, 247, 0.44)';
    for (let cx = x + 16; cx < x + w - 24; cx += 48) {
      ctx.beginPath();
      ctx.moveTo(cx, y + 26);
      ctx.lineTo(cx + 10, y + 16);
      ctx.lineTo(cx + 22, y + 28);
      ctx.lineTo(cx + 12, y + 36);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#38BDF8';
    roundRectPath(ctx, x - 1, y - 1, w + 2, 11, 5);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    roundRectPath(ctx, x + 4, y + 1, w - 8, 4, 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (style === 'sand') {
    const sandGrad = ctx.createLinearGradient(x, y, x, y + h);
    sandGrad.addColorStop(0, '#D97706');
    sandGrad.addColorStop(1, '#92400E');
    ctx.fillStyle = sandGrad;
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.6;
    for (let sx = x + 38; sx < x + w - 12; sx += 38) {
      ctx.beginPath();
      ctx.moveTo(sx, y + 12);
      ctx.lineTo(sx, y + Math.min(h, 48));
      ctx.stroke();
    }

    ctx.fillStyle = '#FBBF24';
    roundRectPath(ctx, x - 1, y - 1, w + 2, 12, 5);
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    roundRectPath(ctx, x + 4, y + 1, w - 8, 4, 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (style === 'snow') {
    const snowBodyGrad = ctx.createLinearGradient(x, y, x, y + h);
    snowBodyGrad.addColorStop(0, '#64748B');
    snowBodyGrad.addColorStop(1, '#334155');
    ctx.fillStyle = snowBodyGrad;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    roundRectPath(ctx, x - 1, y - 1, w + 2, 13, 6);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    roundRectPath(ctx, x + 4, y + 8, w - 8, 4, 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    for (let tx = x + 12; tx < x + w - 12; tx += 22) {
      ctx.beginPath();
      ctx.arc(tx, y + 12, 6, 0, Math.PI);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (style === 'magic') {
    const magGrad = ctx.createLinearGradient(x, y, x, y + h);
    magGrad.addColorStop(0, '#581C87');
    magGrad.addColorStop(1, '#2E1065');
    ctx.fillStyle = magGrad;
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    const glow = 0.55 + 0.35 * Math.sin(time * 3 + x * 0.02);
    ctx.fillStyle = `rgba(56, 189, 248, ${glow})`;
    for (let rx = x + 20; rx < x + w - 16; rx += 42) {
      ctx.beginPath();
      ctx.arc(rx, y + 24, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#D946EF';
    roundRectPath(ctx, x - 1, y - 1, w + 2, 11, 5);
    ctx.fill();
    ctx.fillStyle = '#FAE8FF';
    roundRectPath(ctx, x + 4, y + 1, w - 8, 4, 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Sculpted 2.5D Terrain Ground Platform
  const bodyGrad = ctx.createLinearGradient(x, y, x, y + Math.min(h, 140));
  bodyGrad.addColorStop(0, theme.groundBody);
  bodyGrad.addColorStop(1, theme.groundBodyDark);
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Natural Embedded Stones & Roots
  ctx.fillStyle = theme.groundBodyDark;
  for (let bx = x + 12; bx < x + w - 20; bx += 46) {
    roundRectPath(ctx, bx, y + 20, 24, Math.min(14, Math.max(6, h - 26)), 4);
    ctx.fill();
  }

  const capH = Math.min(14, h * 0.45);
  ctx.fillStyle = theme.groundTop;
  roundRectPath(ctx, x - 1, y - 1, w + 2, capH, 6);
  ctx.fill();

  ctx.fillStyle = theme.groundTopHighlight;
  roundRectPath(ctx, x + 4, y + 1, w - 8, 4, 2);
  ctx.fill();

  ctx.fillStyle = theme.groundTop;
  for (let tx = x + 10; tx < x + w - 12; tx += 20) {
    ctx.beginPath();
    ctx.arc(tx, y + Math.min(13, h * 0.45), 5, 0, Math.PI);
    ctx.fill();
  }

  if (worldId === 1 || worldId === 2) {
    const sway = Math.sin(time * 3.4 + x * 0.02) * 2.5;
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 2;
    for (let gx = x + 14; gx < x + w - 14; gx += 32) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + sway, y - 7);
      ctx.moveTo(gx + 5, y);
      ctx.lineTo(gx + 6 + sway * 0.8, y - 5);
      ctx.stroke();
      if ((Math.floor(gx) + Math.floor(plat.x)) % 3 === 0) {
        ctx.fillStyle = Math.floor(gx) % 2 === 0 ? '#FACC15' : '#F43F5E';
        ctx.beginPath();
        ctx.arc(gx + sway, y - 8, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}
