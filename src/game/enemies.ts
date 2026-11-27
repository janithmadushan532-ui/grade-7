import { roundRectPath } from './characters';
import type {
  BossDef,
  EnemyDef,
  EnemyKind,
  MonsterAnimState,
  MonsterPowerEffect,
  MonsterPowerKind,
} from './types';

export interface RuntimeEnemy extends EnemyDef {
  currX: number;
  currY: number;
  vx: number;
  vy: number;
  alive: boolean;
  dying: boolean;
  defeatTimer: number;
  baseY: number;
  hp: number;
  maxHp: number;
  hurtTimer: number;
  aiState: MonsterAnimState;
  aiTimer: number;
  powerCooldown: number;
  mouthOpen: number;
  opacity: number;
  blinkTargetX?: number;
}

const FLYING_KINDS = new Set<EnemyKind>(['windHunter', 'magicDragon']);
const PLANT_KINDS = new Set<EnemyKind>(['poisonBloom']);
const TITAN_2HP_KINDS = new Set<EnemyKind>([
  'thunderGuardian',
  'crystalTitan',
  'ancientRuneGuardian',
  'magmaTitan',
]);

export function createRuntimeEnemy(e: EnemyDef, idx: number): RuntimeEnemy {
  const defaultHp =
    e.kind === 'miniBoss' ? 4 : TITAN_2HP_KINDS.has(e.kind) ? 2 : 1;
  const hp = e.hp ?? defaultHp;
  return {
    ...e,
    currX: e.x,
    currY: e.y,
    baseY: e.y,
    vx: PLANT_KINDS.has(e.kind) ? 0 : e.speed,
    vy: 0,
    alive: true,
    dying: false,
    defeatTimer: 0,
    hp,
    maxHp: hp,
    hurtTimer: 0,
    aiState: 'move',
    aiTimer: 1.5 + (idx % 4) * 0.45,
    powerCooldown: 2.2 + (idx % 3) * 0.85,
    mouthOpen: 0,
    opacity: 1,
  };
}

export function isEnemyFlying(kind: EnemyKind): boolean {
  return FLYING_KINDS.has(kind);
}

export function isEnemyPlant(kind: EnemyKind): boolean {
  return PLANT_KINDS.has(kind);
}

export function getEnemyHitbox(e: RuntimeEnemy): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  if (e.kind === 'miniBoss') {
    return { x: e.currX - 34, y: e.currY - 76, w: 68, h: 76 };
  }
  if (TITAN_2HP_KINDS.has(e.kind)) {
    return { x: e.currX - 27, y: e.currY - 60, w: 54, h: 60 };
  }
  if (PLANT_KINDS.has(e.kind)) {
    return { x: e.currX - 24, y: e.currY - 54, w: 48, h: 54 };
  }
  if (FLYING_KINDS.has(e.kind)) {
    return { x: e.currX - 24, y: e.currY - 22, w: 48, h: 42 };
  }
  return { x: e.currX - 24, y: e.currY - 46, w: 48, h: 46 };
}

function getMonsterPowerKind(kind: EnemyKind): MonsterPowerKind {
  switch (kind) {
    case 'flameBeast':
      return 'fireWave';
    case 'thunderGuardian':
      return 'electricZone';
    case 'shadowStalker':
      return 'blinkTelegraph';
    case 'crystalTitan':
      return 'crystalSpike';
    case 'poisonBloom':
      return 'poisonCloud';
    case 'frostBeast':
      return 'icePatch';
    case 'windHunter':
      return 'windGust';
    case 'ancientRuneGuardian':
      return 'runeStone';
    case 'magmaTitan':
      return 'lavaZone';
    case 'magicDragon':
      return 'magicOrb';
    case 'miniBoss':
      return 'fireWave';
  }
}

let fxSeq = 0;

export function updateRuntimeEnemy(
  e: RuntimeEnemy,
  dt: number,
  elapsed: number,
  playerX: number,
  activeEffects: MonsterPowerEffect[],
  canSpawnPower: boolean
) {
  if (!e.alive) return;

  if (e.dying) {
    e.defeatTimer -= dt;
    e.opacity = Math.max(0, e.defeatTimer / 0.42);
    if (e.defeatTimer <= 0) {
      e.alive = false;
    }
    return;
  }

  if (e.hurtTimer > 0) e.hurtTimer -= dt;
  if (e.powerCooldown > 0) e.powerCooldown -= dt;

  const distToPlayer = Math.abs(playerX - e.currX);
  const inEngageRange = distToPlayer < 420;
  const dirToPlayer: 1 | -1 = playerX >= e.currX ? 1 : -1;

  // Trigger monster special ability fairly when in range and off cooldown
  if (
    e.aiState !== 'windup' &&
    e.aiState !== 'power' &&
    e.aiState !== 'recover' &&
    inEngageRange &&
    e.powerCooldown <= 0 &&
    canSpawnPower
  ) {
    e.aiState = 'windup';
    e.aiTimer = 0.85; // Generous visual warning time!
    e.vx = dirToPlayer * 0.01;

    const pKind = getMonsterPowerKind(e.kind);
    const fxId = `mfx_${++fxSeq}`;
    if (pKind === 'fireWave') {
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'fireWave',
        x: e.currX + dirToPlayer * 26,
        y: e.baseY,
        w: 36,
        h: 28,
        vx: dirToPlayer * 165,
        vy: 0,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.85,
        maxTimer: 0.85,
      });
    } else if (pKind === 'electricZone') {
      const zx = Math.max(e.patrolMinX, Math.min(e.patrolMaxX, playerX));
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'electricZone',
        x: zx - 44,
        y: e.baseY - 46,
        w: 88,
        h: 46,
        vx: 0,
        vy: 0,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.9,
        maxTimer: 0.9,
      });
    } else if (pKind === 'blinkTelegraph') {
      const span = Math.max(40, e.patrolMaxX - e.patrolMinX);
      const targetX =
        e.currX - e.patrolMinX > span * 0.5
          ? e.patrolMinX + 26
          : e.patrolMaxX - 26;
      e.blinkTargetX = targetX;
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'blinkTelegraph',
        x: targetX,
        y: e.baseY,
        w: 48,
        h: 54,
        vx: 0,
        vy: 0,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.8,
        maxTimer: 0.8,
        targetX,
      });
    } else if (pKind === 'crystalSpike') {
      const sx = e.currX + dirToPlayer * 68;
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'crystalSpike',
        x: sx - 24,
        y: e.baseY - 42,
        w: 48,
        h: 42,
        vx: 0,
        vy: 0,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.85,
        maxTimer: 0.85,
      });
    } else if (pKind === 'poisonCloud') {
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'poisonCloud',
        x: e.currX + dirToPlayer * 52 - 38,
        y: e.baseY - 74,
        w: 76,
        h: 48,
        vx: 0,
        vy: 0,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.85,
        maxTimer: 0.85,
      });
    } else if (pKind === 'icePatch') {
      const ix = Math.max(e.patrolMinX, Math.min(e.patrolMaxX - 110, e.currX - 55));
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'icePatch',
        x: ix,
        y: e.baseY - 8,
        w: 110,
        h: 12,
        vx: 0,
        vy: 0,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.8,
        maxTimer: 0.8,
      });
    } else if (pKind === 'windGust') {
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'windGust',
        x: e.currX - 140,
        y: e.currY - 70,
        w: 280,
        h: 140,
        vx: dirToPlayer * 145,
        vy: 0,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.8,
        maxTimer: 0.8,
      });
    } else if (pKind === 'runeStone') {
      const rx = Math.max(e.patrolMinX, Math.min(e.patrolMaxX - 74, e.currX + dirToPlayer * 52));
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'runeStone',
        x: rx,
        y: e.baseY - 68,
        w: 76,
        h: 22,
        vx: dirToPlayer * 55,
        vy: 0,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.75,
        maxTimer: 0.75,
      });
    } else if (pKind === 'lavaZone') {
      const lx = Math.max(e.patrolMinX, Math.min(e.patrolMaxX - 96, e.currX + dirToPlayer * 30));
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'lavaZone',
        x: lx,
        y: e.baseY - 12,
        w: 96,
        h: 14,
        vx: 0,
        vy: 0,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.9,
        maxTimer: 0.9,
      });
    } else if (pKind === 'magicOrb') {
      activeEffects.push({
        id: fxId,
        ownerId: e.id,
        kind: 'magicOrb',
        x: e.currX + dirToPlayer * 24,
        y: e.currY - 6,
        w: 24,
        h: 24,
        vx: dirToPlayer * 185,
        vy: 28,
        dir: dirToPlayer,
        phase: 'warn',
        timer: 0.75,
        maxTimer: 0.75,
      });
    }
    return;
  }

  // Handle Power Activation & Recovery Phases
  if (e.aiState === 'windup') {
    e.aiTimer -= dt;
    if (e.aiTimer <= 0) {
      e.aiState = 'power';
      e.aiTimer = 0.55;
      if (e.kind === 'shadowStalker' && e.blinkTargetX !== undefined) {
        e.currX = e.blinkTargetX;
        e.blinkTargetX = undefined;
      }
    }
    return;
  }

  if (e.aiState === 'power') {
    e.aiTimer -= dt;
    e.mouthOpen = 1;
    if (e.aiTimer <= 0) {
      e.aiState = 'recover';
      e.aiTimer = 0.75;
      e.mouthOpen = 0;
    }
    return;
  }

  if (e.aiState === 'recover') {
    e.aiTimer -= dt;
    if (e.aiTimer <= 0) {
      e.aiState = 'move';
      e.powerCooldown = 4.2;
      e.vx = PLANT_KINDS.has(e.kind) ? 0 : (e.vx >= 0 ? 1 : -1) * e.speed;
    }
    return;
  }

  // Idle / Move States
  if (PLANT_KINDS.has(e.kind)) {
    const cycle = (elapsed * 1.4 + e.x * 0.01) % (Math.PI * 2);
    e.mouthOpen = Math.max(0, Math.sin(cycle));
    e.vx = dirToPlayer * 0.01;
    e.aiState = e.mouthOpen > 0.45 ? 'idle' : 'move';
    return;
  }

  if (FLYING_KINDS.has(e.kind)) {
    e.aiState = 'move';
    if (Math.abs(e.vx) < 5) e.vx = dirToPlayer * e.speed;
    e.currX += e.vx * dt;
    if (e.currX <= e.patrolMinX) {
      e.currX = e.patrolMinX;
      e.vx = Math.abs(e.speed);
    } else if (e.currX >= e.patrolMaxX) {
      e.currX = e.patrolMaxX;
      e.vx = -Math.abs(e.speed);
    }
    e.currY =
      e.baseY + Math.sin(elapsed * 3.4 + e.x * 0.02) * (e.amplitude ?? 26);
    return;
  }

  // Ground patrol with brief natural idle pause at bounds
  e.aiTimer -= dt;
  if (e.aiState === 'idle') {
    if (e.aiTimer <= 0) {
      e.aiState = 'move';
      e.aiTimer = 2.4;
      e.vx = (e.currX <= e.patrolMinX + 10 ? 1 : -1) * e.speed;
    }
    return;
  }

  e.aiState = 'move';
  if (Math.abs(e.vx) < 5) e.vx = dirToPlayer * e.speed;
  e.currX += e.vx * dt;
  if (e.currX <= e.patrolMinX) {
    e.currX = e.patrolMinX;
    e.vx = 0.01;
    e.aiState = 'idle';
    e.aiTimer = 0.45;
  } else if (e.currX >= e.patrolMaxX) {
    e.currX = e.patrolMaxX;
    e.vx = -0.01;
    e.aiState = 'idle';
    e.aiTimer = 0.45;
  }
}

export function drawRedesignedEnemy(
  ctx: CanvasRenderingContext2D,
  e: RuntimeEnemy,
  elapsed: number
) {
  if (!e.alive) return;

  ctx.save();
  const dir = e.vx >= 0 ? 1 : -1;
  ctx.translate(e.currX, e.currY);

  if (e.dying) {
    ctx.globalAlpha = e.opacity;
    ctx.translate(0, (1 - e.opacity) * -22);
    ctx.scale(1 + (1 - e.opacity) * 0.3, e.opacity);
  } else if (e.hurtTimer > 0 && Math.floor(elapsed * 20) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  // Windup / Power Warning Telegraph Halo
  if (e.aiState === 'windup') {
    const pulse = 0.55 + 0.45 * Math.sin(elapsed * 18);
    ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -32, 34 + pulse * 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.font = '700 18px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    const warnY = e.kind === 'miniBoss' ? -88 : -64;
    ctx.strokeText('! POWER !', 0, warnY);
    ctx.fillText('! POWER !', 0, warnY);
  }

  // Health Bar for multi-HP Titans & Mini-Boss
  if (e.maxHp > 1 && !e.dying) {
    const barW = e.kind === 'miniBoss' ? 72 : 46;
    const barY = e.kind === 'miniBoss' ? -84 : -68;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    roundRectPath(ctx, -barW / 2 - 1, barY - 1, barW + 2, 8, 4);
    ctx.fill();
    const pct = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = e.kind === 'miniBoss' ? '#F43F5E' : '#38BDF8';
    roundRectPath(ctx, -barW / 2, barY, barW * pct, 6, 3);
    ctx.fill();
  }

  ctx.scale(dir, 1);

  // Subtle shadow on ground
  if (!FLYING_KINDS.has(e.kind)) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 1, e.kind === 'miniBoss' ? 36 : 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  switch (e.kind) {
    case 'flameBeast':
      drawFlameBeast(ctx, elapsed, e.aiState);
      break;
    case 'thunderGuardian':
      drawThunderGuardian(ctx, elapsed, e.aiState);
      break;
    case 'shadowStalker':
      drawShadowStalker(ctx, elapsed, e.aiState);
      break;
    case 'crystalTitan':
      drawCrystalTitan(ctx, elapsed, e.aiState);
      break;
    case 'poisonBloom':
      drawPoisonBloom(ctx, elapsed, e.aiState, e.mouthOpen);
      break;
    case 'frostBeast':
      drawFrostBeast(ctx, elapsed, e.aiState);
      break;
    case 'windHunter':
      drawWindHunter(ctx, elapsed, e.aiState);
      break;
    case 'ancientRuneGuardian':
      drawAncientRuneGuardian(ctx, elapsed, e.aiState);
      break;
    case 'magmaTitan':
      drawMagmaTitan(ctx, elapsed, e.aiState);
      break;
    case 'magicDragon':
      drawMagicDragon(ctx, elapsed, e.aiState);
      break;
    case 'miniBoss':
      drawJungleMiniBoss(ctx, elapsed, e.aiState);
      break;
  }

  ctx.restore();
}

/* ================= 10 PREMIUM FANTASY MONSTERS + MINI-BOSS ================= */

function drawMonsterEyes(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  glowColor: string,
  pupilColor = '#0F172A',
  r = 4.2
) {
  for (const [ex, ey] of [
    [x1, y1],
    [x2, y2],
  ]) {
    ctx.fillStyle = glowColor;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ex, ey, r, r * 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pupilColor;
    ctx.beginPath();
    ctx.ellipse(ex + 1, ey, r * 0.42, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - 1, ey - 1.3, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 1. FLAME BEAST (Crimson & orange fiery horned predator with animated flames)
function drawFlameBeast(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const stride = state === 'move' ? Math.sin(t * 11) * 5 : 0;
  const bob = state === 'windup' ? -4 : state === 'recover' ? 4 : Math.sin(t * 5) * 2;
  const flameFlicker = Math.sin(t * 16) * 4;

  // Ambient Flame Aura
  ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
  ctx.beginPath();
  ctx.arc(0, -28 + bob, 28, 0, Math.PI * 2);
  ctx.fill();

  // Animated Flame Tail
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.moveTo(-16, -20 + bob);
  ctx.quadraticCurveTo(-34, -36 + flameFlicker, -24, -48 - flameFlicker * 0.5);
  ctx.quadraticCurveTo(-18, -32, -12, -24 + bob);
  ctx.closePath();
  ctx.fill();

  // Legs
  ctx.fillStyle = '#7F1D1D';
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 2;
  roundRectPath(ctx, -14 - stride * 0.5, -15, 10, 15, 4);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 5 + stride * 0.5, -15, 10, 15, 4);
  ctx.fill();
  ctx.stroke();

  // Muscular Crimson Body Gradient
  const grad = ctx.createLinearGradient(0, -48 + bob, 0, -10 + bob);
  grad.addColorStop(0, '#EF4444');
  grad.addColorStop(0.6, '#DC2626');
  grad.addColorStop(1, '#7F1D1D');
  ctx.fillStyle = grad;
  roundRectPath(ctx, -20, -44 + bob, 40, 32, 13);
  ctx.fill();
  ctx.stroke();

  // Upper highlight rim
  ctx.fillStyle = 'rgba(254, 215, 170, 0.28)';
  roundRectPath(ctx, -14, -42 + bob, 28, 6, 3);
  ctx.fill();

  // Glowing Flame Patterns on Flanks
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(-12, -24 + bob);
  ctx.lineTo(-4, -34 + bob);
  ctx.lineTo(0, -26 + bob);
  ctx.lineTo(8, -35 + bob);
  ctx.lineTo(12, -23 + bob);
  ctx.closePath();
  ctx.fill();

  // Animated Shoulder Flame Mane
  ctx.fillStyle = '#FB923C';
  for (let i = -2; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 8 - 4, -42 + bob);
    ctx.lineTo(i * 8, -56 + bob + (i % 2 === 0 ? flameFlicker : -flameFlicker) * 0.6);
    ctx.lineTo(i * 8 + 5, -42 + bob);
    ctx.closePath();
    ctx.fill();
  }

  // Fiery Decorative Horns
  ctx.fillStyle = '#FDE047';
  ctx.strokeStyle = '#450A0A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(6, -42 + bob);
  ctx.quadraticCurveTo(18, -58 + bob, 8, -62 + bob);
  ctx.quadraticCurveTo(11, -50 + bob, 2, -43 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fierce Jaw & Glowing Eyes
  drawMonsterEyes(ctx, 4, -33 + bob, 14, -33 + bob, '#FEF08A', '#991B1B', 4.3);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(2, -21 + bob);
  ctx.lineTo(5, -16 + bob);
  ctx.lineTo(8, -21 + bob);
  ctx.lineTo(12, -16 + bob);
  ctx.lineTo(15, -21 + bob);
  ctx.fill();
}

// 2. THUNDER GUARDIAN (Blue & dark-purple armored construct with crackling lightning)
function drawThunderGuardian(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const hover = Math.sin(t * 4.5) * 3 + (state === 'windup' ? -5 : 0);
  const spark = Math.sin(t * 22);

  // Electric Aura
  ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
  ctx.beginPath();
  ctx.arc(0, -34 + hover, 31, 0, Math.PI * 2);
  ctx.fill();

  // Heavy Armored Legs
  ctx.fillStyle = '#312E81';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, -16, -18, 12, 18, 4);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 4, -18, 12, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Main Armored Torso
  const grad = ctx.createLinearGradient(-24, -56 + hover, 24, -14 + hover);
  grad.addColorStop(0, '#3B82F6');
  grad.addColorStop(0.55, '#4338CA');
  grad.addColorStop(1, '#3B0764');
  ctx.fillStyle = grad;
  roundRectPath(ctx, -23, -54 + hover, 46, 40, 11);
  ctx.fill();
  ctx.stroke();

  // Crown Armor Rim Highlight
  ctx.fillStyle = 'rgba(186, 230, 253, 0.3)';
  roundRectPath(ctx, -17, -52 + hover, 34, 6, 3);
  ctx.fill();

  // Floating Electric Shoulder Pauldrons
  for (const sx of [-26, 16]) {
    ctx.fillStyle = '#1D4ED8';
    roundRectPath(ctx, sx, -50 + hover + spark * 1.5, 12, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#67E8F9';
    ctx.fillRect(sx + 4, -46 + hover, 4, 10);
  }

  // Lightning Chest Core
  ctx.fillStyle = '#22D3EE';
  ctx.beginPath();
  ctx.moveTo(2, -39 + hover);
  ctx.lineTo(-5, -29 + hover);
  ctx.lineTo(1, -29 + hover);
  ctx.lineTo(-2, -19 + hover);
  ctx.lineTo(7, -31 + hover);
  ctx.lineTo(1, -31 + hover);
  ctx.closePath();
  ctx.fill();

  // Crackling Antenna Horns
  ctx.strokeStyle = '#67E8F9';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-12, -54 + hover);
  ctx.lineTo(-17, -66 + hover);
  ctx.lineTo(-10, -64 + hover);
  ctx.moveTo(12, -54 + hover);
  ctx.lineTo(17, -66 + hover);
  ctx.lineTo(10, -64 + hover);
  ctx.stroke();

  drawMonsterEyes(ctx, -2, -44 + hover, 10, -44 + hover, '#67E8F9', '#0F172A', 4.5);
}

// 3. SHADOW STALKER (Dark purple phantom panther with violet glowing markings & cloak)
function drawShadowStalker(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const stalk = state === 'move' ? Math.sin(t * 10) * 4 : 0;
  const bob = Math.sin(t * 5) * 2.5;
  if (state === 'windup') {
    ctx.globalAlpha *= 0.45 + 0.35 * Math.sin(t * 24);
  }

  // Wispy Shadow Cloak Tail
  ctx.fillStyle = 'rgba(88, 28, 135, 0.85)';
  ctx.beginPath();
  ctx.moveTo(-10, -24 + bob);
  ctx.quadraticCurveTo(-34, -30 + stalk, -38, -14 - stalk);
  ctx.quadraticCurveTo(-24, -10, -10, -14 + bob);
  ctx.closePath();
  ctx.fill();

  // Sleek Claws / Paws
  ctx.fillStyle = '#1E1B4B';
  ctx.strokeStyle = '#090D16';
  ctx.lineWidth = 2;
  roundRectPath(ctx, -14 - stalk, -14, 9, 14, 4);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 5 + stalk, -14, 9, 14, 4);
  ctx.fill();
  ctx.stroke();

  // Phantom Body
  const grad = ctx.createLinearGradient(0, -44 + bob, 0, -10 + bob);
  grad.addColorStop(0, '#581C87');
  grad.addColorStop(1, '#1E1B4B');
  ctx.fillStyle = grad;
  roundRectPath(ctx, -18, -40 + bob, 36, 28, 13);
  ctx.fill();
  ctx.stroke();

  // Pointed Phantom Ears
  ctx.fillStyle = '#3B0764';
  ctx.beginPath();
  ctx.moveTo(-8, -38 + bob);
  ctx.lineTo(-14, -54 + bob);
  ctx.lineTo(-1, -41 + bob);
  ctx.moveTo(6, -38 + bob);
  ctx.lineTo(14, -55 + bob);
  ctx.lineTo(15, -39 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing Violet Mystic Pattern
  ctx.strokeStyle = '#E879F9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-4, -25 + bob, 6, 0, Math.PI);
  ctx.stroke();

  drawMonsterEyes(ctx, 2, -31 + bob, 12, -31 + bob, '#E879F9', '#3B0764', 4.2);
}

// 4. CRYSTAL TITAN (Large jagged stone & glowing blue/purple crystal armored golem)
function drawCrystalTitan(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const step = state === 'move' ? Math.sin(t * 7) * 4 : 0;
  const bob = state === 'windup' ? -4 : Math.sin(t * 3.5) * 1.8;

  // Granite Legs
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, -18 - step * 0.5, -18, 13, 18, 4);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 5 + step * 0.5, -18, 13, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Back Crystal Spires
  const spires: Array<[number, number, string]> = [
    [-16, -68 + bob, '#A855F7'],
    [-2, -74 + bob, '#38BDF8'],
    [13, -64 + bob, '#818CF8'],
  ];
  for (const [sx, sy, col] of spires) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(sx - 7, -46 + bob);
    ctx.lineTo(sx, sy);
    ctx.lineTo(sx + 8, -46 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Chiseled Stone Body
  const stoneGrad = ctx.createLinearGradient(-24, -54 + bob, 24, -15 + bob);
  stoneGrad.addColorStop(0, '#64748B');
  stoneGrad.addColorStop(1, '#334155');
  ctx.fillStyle = stoneGrad;
  roundRectPath(ctx, -24, -54 + bob, 48, 39, 10);
  ctx.fill();
  ctx.stroke();

  // Stone Shoulder Highlight
  ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
  roundRectPath(ctx, -19, -52 + bob, 38, 6, 3);
  ctx.fill();

  // Glowing Crystal Chest Plate
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(0, -42 + bob);
  ctx.lineTo(12, -30 + bob);
  ctx.lineTo(0, -19 + bob);
  ctx.lineTo(-10, -30 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.moveTo(0, -38 + bob);
  ctx.lineTo(5, -30 + bob);
  ctx.lineTo(0, -24 + bob);
  ctx.lineTo(-4, -30 + bob);
  ctx.closePath();
  ctx.fill();

  drawMonsterEyes(ctx, 0, -45 + bob, 13, -45 + bob, '#BAE6FD', '#1E3A8A', 4);
}

// 5. POISON BLOOM MONSTER (Magical toxic blossom creature with vines & glowing neon green spots)
function drawPoisonBloom(
  ctx: CanvasRenderingContext2D,
  t: number,
  state: MonsterAnimState,
  mouthOpen: number
) {
  const sway = Math.sin(t * 3.4) * 3.5;

  // Tangled Vine Base & Razor Leaves
  ctx.fillStyle = '#15803D';
  ctx.strokeStyle = '#052E16';
  ctx.lineWidth = 2;
  for (const ang of [-0.7, 0.7]) {
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, -10, 7, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Curving Stem
  ctx.strokeStyle = '#16A34A';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.quadraticCurveTo(sway * 0.6, -22, sway, -36);
  ctx.stroke();

  // Glowing Magical Blossom Head
  ctx.save();
  ctx.translate(sway, -42);

  // Outer Toxic Magenta/Violet Petals
  ctx.fillStyle = '#9333EA';
  ctx.strokeStyle = '#3B0764';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + t * 0.4;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 14, Math.sin(a) * 11, 10, 7, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Inner Bulb with Glowing Neon Green Patterns
  ctx.fillStyle = '#4D7C0F';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#A3E635';
  ctx.beginPath();
  ctx.arc(-6, -6, 3.2, 0, Math.PI * 2);
  ctx.arc(7, -5, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Eyes + Opening Toxic Maw
  drawMonsterEyes(ctx, -4, -3, 6, -3, '#BEF264', '#1A2E05', 3.4);

  const openPx = state === 'power' ? 7 : mouthOpen * 6;
  ctx.fillStyle = '#1E1B4B';
  ctx.beginPath();
  ctx.ellipse(2, 7, 9, 2.5 + openPx, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// 6. FROST BEAST (Ice-blue wolf/yeti monster with icy crystalline armor)
function drawFrostBeast(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const stride = state === 'move' ? Math.sin(t * 10) * 5 : 0;
  const bob = state === 'windup' ? -4 : Math.sin(t * 4) * 2;

  // Frost Legs
  ctx.fillStyle = '#0284C7';
  ctx.strokeStyle = '#0C4A6E';
  ctx.lineWidth = 2;
  roundRectPath(ctx, -14 - stride * 0.5, -16, 10, 16, 4);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 4 + stride * 0.5, -16, 10, 16, 4);
  ctx.fill();
  ctx.stroke();

  // Icy Fur & Crystalline Armor Body
  const grad = ctx.createLinearGradient(0, -48 + bob, 0, -10 + bob);
  grad.addColorStop(0, '#E0F2FE');
  grad.addColorStop(0.5, '#38BDF8');
  grad.addColorStop(1, '#0369A1');
  ctx.fillStyle = grad;
  roundRectPath(ctx, -20, -46 + bob, 40, 33, 14);
  ctx.fill();
  ctx.stroke();

  // Jagged Icicle Back Mane
  ctx.fillStyle = '#BAE6FD';
  ctx.beginPath();
  ctx.moveTo(-18, -36 + bob);
  ctx.lineTo(-28, -46 + bob);
  ctx.lineTo(-14, -46 + bob);
  ctx.lineTo(-10, -58 + bob);
  ctx.lineTo(0, -47 + bob);
  ctx.lineTo(8, -57 + bob);
  ctx.lineTo(13, -44 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawMonsterEyes(ctx, 2, -33 + bob, 13, -33 + bob, '#E0F2FE', '#075985', 4.2);
}

// 7. WIND HUNTER (Fast flying feather-plumed griffin-hawk with large colorful wings)
function drawWindHunter(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const flap = Math.sin(t * (state === 'windup' ? 22 : 13)) * 16;

  // Back Wing
  ctx.fillStyle = '#0D9488';
  ctx.strokeStyle = '#042F2E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.quadraticCurveTo(-24, -28 + flap, -34, -8 + flap * 0.7);
  ctx.quadraticCurveTo(-18, 4, -4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleek Feathered Body
  const grad = ctx.createLinearGradient(-16, -12, 16, 12);
  grad.addColorStop(0, '#2DD4BF');
  grad.addColorStop(1, '#0F766E');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 12, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Plumed Crest
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.moveTo(4, -10);
  ctx.lineTo(-6, -22);
  ctx.lineTo(10, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sharp Golden Beak
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(18, -4);
  ctx.lineTo(29, 0);
  ctx.lineTo(18, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front Large Layered Wing
  ctx.fillStyle = '#5EEAD4';
  ctx.beginPath();
  ctx.moveTo(-2, -1);
  ctx.quadraticCurveTo(-14, -30 - flap, -30, -12 - flap * 0.6);
  ctx.quadraticCurveTo(-16, 8, -2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawMonsterEyes(ctx, 10, -3, 10, -3, '#FEF08A', '#0F172A', 3.6);
}

// 8. ANCIENT RUNE GUARDIAN (Massive mossy stone monolith with glowing amber runes)
function drawAncientRuneGuardian(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const step = state === 'move' ? Math.sin(t * 6) * 3 : 0;
  const bob = state === 'windup' ? -4 : Math.sin(t * 3) * 1.5;

  // Monolith Legs
  ctx.fillStyle = '#57534E';
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, -18 - step * 0.5, -18, 13, 18, 3);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 5 + step * 0.5, -18, 13, 18, 3);
  ctx.fill();
  ctx.stroke();

  // Carved Stone Monolith Body
  const stoneGrad = ctx.createLinearGradient(-23, -58 + bob, 23, -14 + bob);
  stoneGrad.addColorStop(0, '#A8A29E');
  stoneGrad.addColorStop(1, '#57534E');
  ctx.fillStyle = stoneGrad;
  roundRectPath(ctx, -23, -58 + bob, 46, 44, 8);
  ctx.fill();
  ctx.stroke();

  // Overgrown Emerald Moss Cap & Vines
  ctx.fillStyle = '#22C55E';
  roundRectPath(ctx, -24, -60 + bob, 48, 11, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#86EFAC';
  roundRectPath(ctx, -18, -58 + bob, 24, 3.5, 2);
  ctx.fill();

  // Glowing Magical Carved Runes
  const glow = 0.65 + 0.35 * Math.sin(t * 5);
  ctx.strokeStyle = `rgba(251, 191, 36, ${glow})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -31 + bob, 9, 0, Math.PI * 2);
  ctx.moveTo(0, -40 + bob);
  ctx.lineTo(0, -22 + bob);
  ctx.stroke();

  drawMonsterEyes(ctx, -4, -46 + bob, 11, -46 + bob, '#FDE047', '#451A03', 4);
}

// 9. MAGMA TITAN (Dark volcanic rocky armor with glowing molten lava cracks)
function drawMagmaTitan(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const step = state === 'move' ? Math.sin(t * 6.5) * 4 : 0;
  const bob = state === 'windup' ? -4 : Math.sin(t * 3.5) * 2;
  const pulse = 0.7 + 0.3 * Math.sin(t * 8);

  // Magma Aura
  ctx.fillStyle = `rgba(234, 88, 12, ${0.14 * pulse})`;
  ctx.beginPath();
  ctx.arc(0, -36 + bob, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#292524';
  ctx.strokeStyle = '#0C0A09';
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, -18 - step * 0.5, -18, 13, 18, 4);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 5 + step * 0.5, -18, 13, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Charred Basalt Torso
  const magmaGrad = ctx.createLinearGradient(-24, -56 + bob, 24, -14 + bob);
  magmaGrad.addColorStop(0, '#57534E');
  magmaGrad.addColorStop(1, '#1C1917');
  ctx.fillStyle = magmaGrad;
  roundRectPath(ctx, -24, -56 + bob, 48, 42, 12);
  ctx.fill();
  ctx.stroke();

  // Glowing Molten Lava Cracks & Core
  ctx.strokeStyle = `rgba(251, 146, 60, ${pulse})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -46 + bob);
  ctx.lineTo(-4, -34 + bob);
  ctx.lineTo(-10, -20 + bob);
  ctx.moveTo(14, -44 + bob);
  ctx.lineTo(5, -31 + bob);
  ctx.lineTo(12, -19 + bob);
  ctx.stroke();

  // Volcanic Crown Rim
  ctx.fillStyle = '#EA580C';
  ctx.beginPath();
  ctx.arc(0, -56 + bob, 11, Math.PI, 0);
  ctx.fill();

  drawMonsterEyes(ctx, -2, -42 + bob, 12, -42 + bob, '#FB923C', '#450A0A', 4.3);
}

// 10. MAGIC DRAGON BEAST (Colorful scaled fantasy dragonet with large wings & glowing eyes)
function drawMagicDragon(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const flap = Math.sin(t * (state === 'windup' ? 20 : 12)) * 15;

  // Tail with Spade Tip
  ctx.strokeStyle = '#7C3AED';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 3);
  ctx.quadraticCurveTo(-28, 10, -34, 0);
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-42, -5);
  ctx.lineTo(-40, 5);
  ctx.closePath();
  ctx.fill();

  // Arcane Dragon Wing
  ctx.fillStyle = '#A855F7';
  ctx.strokeStyle = '#2E1065';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -3);
  ctx.lineTo(-22, -26 - flap);
  ctx.lineTo(-32, -8 - flap * 0.5);
  ctx.lineTo(-16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iridescent Scaled Body
  const grad = ctx.createLinearGradient(-18, -14, 18, 12);
  grad.addColorStop(0, '#10B981');
  grad.addColorStop(0.5, '#06B6D4');
  grad.addColorStop(1, '#7C3AED');
  ctx.fillStyle = grad;
  roundRectPath(ctx, -18, -12, 36, 24, 11);
  ctx.fill();
  ctx.stroke();

  // Golden Dragon Belly Scales & Horns
  ctx.fillStyle = '#FDE047';
  roundRectPath(ctx, -8, 2, 20, 8, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, -12);
  ctx.lineTo(-2, -23);
  ctx.lineTo(10, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawMonsterEyes(ctx, 8, -4, 14, -4, '#FEF08A', '#3B0764', 3.6);
}

// MINI BOSS – Armored Primal Chimera Guardian
function drawJungleMiniBoss(ctx: CanvasRenderingContext2D, t: number, state: MonsterAnimState) {
  const step = state === 'move' ? Math.sin(t * 7) * 5 : 0;
  const bob = state === 'windup' ? -6 : Math.sin(t * 4) * 2.5;

  ctx.fillStyle = '#4C1D95';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.8;
  roundRectPath(ctx, -24 - step * 0.5, -22, 16, 22, 5);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 8 + step * 0.5, -22, 16, 22, 5);
  ctx.fill();
  ctx.stroke();

  const grad = ctx.createLinearGradient(-30, -72 + bob, 30, -18 + bob);
  grad.addColorStop(0, '#9333EA');
  grad.addColorStop(0.55, '#DC2626');
  grad.addColorStop(1, '#4C1D95');
  ctx.fillStyle = grad;
  roundRectPath(ctx, -30, -70 + bob, 60, 52, 18);
  ctx.fill();
  ctx.stroke();

  // Armored Brass Chest Emblem
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(0, -40 + bob);
  ctx.lineTo(12, -30 + bob);
  ctx.lineTo(0, -20 + bob);
  ctx.lineTo(-12, -30 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden Crowned Horns
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(-20, -68 + bob);
  ctx.lineTo(-28, -88 + bob);
  ctx.lineTo(-8, -70 + bob);
  ctx.moveTo(20, -68 + bob);
  ctx.lineTo(28, -88 + bob);
  ctx.lineTo(8, -70 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawMonsterEyes(ctx, -4, -50 + bob, 14, -50 + bob, '#FEF08A', '#7F1D1D', 5.2);
}

/* ================= MONSTER POWER EFFECT RENDERING ================= */

export function drawMonsterPowerEffect(
  ctx: CanvasRenderingContext2D,
  fx: MonsterPowerEffect,
  elapsed: number
) {
  ctx.save();
  const isWarn = fx.phase === 'warn';
  const blink = 0.45 + 0.45 * Math.sin(elapsed * 20);

  if (fx.kind === 'fireWave') {
    if (isWarn) {
      ctx.fillStyle = `rgba(251, 146, 60, ${0.45 * blink})`;
      ctx.fillRect(fx.x - 18, fx.y - 8, 90 * fx.dir, 8);
    } else {
      const flick = Math.sin(elapsed * 22) * 5;
      ctx.fillStyle = '#EA580C';
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx.x - 16, fx.y);
      ctx.quadraticCurveTo(fx.x - 6, fx.y - 32 - flick, fx.x, fx.y - 28 + flick);
      ctx.quadraticCurveTo(fx.x + 10, fx.y - 34, fx.x + 16, fx.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (fx.kind === 'electricZone') {
    ctx.strokeStyle = isWarn ? `rgba(250, 204, 21, ${blink})` : '#22D3EE';
    ctx.fillStyle = isWarn
      ? `rgba(250, 204, 21, ${0.18 * blink})`
      : 'rgba(34, 211, 238, 0.28)';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, fx.x, fx.y, fx.w, fx.h, 10);
    ctx.fill();
    ctx.stroke();

    if (!isWarn) {
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const bx = fx.x + 12 + i * 20;
        ctx.moveTo(bx, fx.y + 4);
        ctx.lineTo(bx + (Math.sin(elapsed * 30 + i) * 7), fx.y + fx.h * 0.5);
        ctx.lineTo(bx - 3, fx.y + fx.h - 4);
      }
      ctx.stroke();
    }
  } else if (fx.kind === 'blinkTelegraph') {
    ctx.strokeStyle = `rgba(232, 121, 249, ${blink})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fx.x, fx.y - 26, 22 + blink * 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(168, 85, 247, ${0.25 * blink})`;
    ctx.fill();
  } else if (fx.kind === 'crystalSpike') {
    if (isWarn) {
      ctx.fillStyle = `rgba(168, 85, 247, ${0.5 * blink})`;
      roundRectPath(ctx, fx.x, fx.y + fx.h - 8, fx.w, 8, 4);
      ctx.fill();
    } else {
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const cx = fx.x + 8 + i * 16;
        ctx.beginPath();
        ctx.moveTo(cx - 8, fx.y + fx.h);
        ctx.lineTo(cx, fx.y + (i === 1 ? 0 : 10));
        ctx.lineTo(cx + 8, fx.y + fx.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (fx.kind === 'poisonCloud') {
    ctx.fillStyle = isWarn
      ? `rgba(163, 230, 53, ${0.25 * blink})`
      : 'rgba(132, 204, 22, 0.58)';
    ctx.strokeStyle = isWarn ? '#BEF264' : '#365314';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(
        fx.x + 18 + i * 20,
        fx.y + fx.h * 0.5 + Math.sin(elapsed * 4 + i) * 4,
        17,
        0,
        Math.PI * 2
      );
      ctx.fill();
      if (!isWarn) ctx.stroke();
    }
  } else if (fx.kind === 'icePatch') {
    ctx.fillStyle = isWarn
      ? `rgba(186, 230, 253, ${0.5 * blink})`
      : 'rgba(125, 211, 252, 0.88)';
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 2;
    roundRectPath(ctx, fx.x, fx.y, fx.w, fx.h, 5);
    ctx.fill();
    ctx.stroke();
  } else if (fx.kind === 'windGust') {
    ctx.strokeStyle = isWarn
      ? `rgba(94, 234, 212, ${0.4 * blink})`
      : 'rgba(153, 246, 228, 0.72)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) {
      const offset = ((elapsed * 180 + i * 55) % fx.w);
      const sx = fx.dir > 0 ? fx.x + offset : fx.x + fx.w - offset;
      const sy = fx.y + 24 + i * 28;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + fx.dir * 32, sy);
      ctx.stroke();
    }
  } else if (fx.kind === 'runeStone') {
    ctx.fillStyle = isWarn ? `rgba(251, 191, 36, ${0.4 * blink})` : '#57534E';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, fx.x, fx.y, fx.w, fx.h, 6);
    ctx.fill();
    ctx.stroke();
    if (!isWarn) {
      ctx.fillStyle = '#FDE047';
      roundRectPath(ctx, fx.x + 10, fx.y + 7, fx.w - 20, 6, 3);
      ctx.fill();
    }
  } else if (fx.kind === 'lavaZone') {
    ctx.fillStyle = isWarn
      ? `rgba(251, 146, 60, ${0.45 * blink})`
      : '#EA580C';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    roundRectPath(ctx, fx.x, fx.y, fx.w, fx.h, 6);
    ctx.fill();
    ctx.stroke();
  } else if (fx.kind === 'magicOrb') {
    ctx.fillStyle = isWarn ? `rgba(232, 121, 249, ${blink})` : '#E879F9';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(fx.x, fx.y, isWarn ? 8 + blink * 4 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/* ================= PREMIUM WORLD BOSSES ARTWORK ================= */

export function drawPremiumWorldBoss(
  ctx: CanvasRenderingContext2D,
  kind: BossDef['kind'],
  x: number,
  y: number,
  facing: 1 | -1,
  state: 'patrol' | 'windup' | 'attack' | 'recover' | 'defeated',
  hurtTimer: number,
  elapsed: number
) {
  ctx.save();
  ctx.translate(x, y);
  if (hurtTimer > 0 && Math.floor(elapsed * 20) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  if (state === 'windup') {
    const ring = 0.6 + 0.4 * Math.sin(elapsed * 18);
    ctx.strokeStyle = `rgba(239, 68, 68, ${ring})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -54, 62 + ring * 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.font = '700 22px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText('! INCOMING ATTACK !', 0, -124);
    ctx.fillText('! INCOMING ATTACK !', 0, -124);
  }

  // Boss ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 54, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(facing, 1);
  const breathe = Math.sin(elapsed * 3.8) * 3.5;
  const stride = state === 'patrol' || state === 'attack' ? Math.sin(elapsed * 8) * 4 : 0;

  const palettes: Record<
    BossDef['kind'],
    { main: string; sec: string; hi: string; glow: string; horn: string }
  > = {
    brambleback: {
      main: '#15803D',
      sec: '#3F6212',
      hi: '#4ADE80',
      glow: '#FEF08A',
      horn: '#D97706',
    },
    obsidianSentinel: {
      main: '#334155',
      sec: '#1E293B',
      hi: '#64748B',
      glow: '#38BDF8',
      horn: '#F59E0B',
    },
    crystalColossus: {
      main: '#4338CA',
      sec: '#581C87',
      hi: '#818CF8',
      glow: '#67E8F9',
      horn: '#E879F9',
    },
    duneScarab: {
      main: '#B45309',
      sec: '#78350F',
      hi: '#FBBF24',
      glow: '#F97316',
      horn: '#FEF08A',
    },
    yetiFrostclaw: {
      main: '#CBD5E1',
      sec: '#0284C7',
      hi: '#F8FAFC',
      glow: '#7DD3FC',
      horn: '#BAE6FD',
    },
    thornveil: {
      main: '#4C1D95',
      sec: '#831843',
      hi: '#A855F7',
      glow: '#FACC15',
      horn: '#F472B6',
    },
  };
  const pal = palettes[kind];

  // Heavy Articulated Legs
  ctx.fillStyle = pal.sec;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3;
  roundRectPath(ctx, -31 - stride * 0.4, -28, 23, 28, 6);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 8 + stride * 0.4, -28, 23, 28, 6);
  ctx.fill();
  ctx.stroke();

  // Boss Silhouette Back Layer (Wings / Spiked Shell / Rune Halo / Ice Crest)
  if (kind === 'duneScarab' || kind === 'thornveil') {
    const flap = Math.sin(elapsed * 8.5) * 11;
    const wGrad = ctx.createLinearGradient(-18, -80, -64, -50);
    wGrad.addColorStop(0, pal.horn);
    wGrad.addColorStop(1, pal.sec);
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.moveTo(-16, -74 + breathe);
    ctx.quadraticCurveTo(-58, -108 + flap, -66, -62 + flap);
    ctx.quadraticCurveTo(-38, -50, -16, -48 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'obsidianSentinel') {
    ctx.save();
    ctx.translate(0, -62 + breathe);
    ctx.rotate(elapsed * 0.8);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (kind === 'brambleback' || kind === 'crystalColossus') {
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = i % 2 === 0 ? pal.horn : pal.hi;
      ctx.beginPath();
      ctx.moveTo(i * 12 - 9, -86 + breathe);
      ctx.lineTo(i * 12, -114 + breathe - (i === 0 ? 10 : 0));
      ctx.lineTo(i * 12 + 9, -86 + breathe);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Towering Sculpted Torso with Rim Highlight
  const bodyGrad = ctx.createLinearGradient(-38, -96 + breathe, 38, -20 + breathe);
  bodyGrad.addColorStop(0, pal.hi);
  bodyGrad.addColorStop(0.35, pal.main);
  bodyGrad.addColorStop(1, pal.sec);
  ctx.fillStyle = bodyGrad;
  roundRectPath(ctx, -39, -94 + breathe, 78, 72, 22);
  ctx.fill();
  ctx.stroke();

  // Layered Chest Plate / Belly Armor
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  roundRectPath(ctx, -28, -86 + breathe, 56, 22, 12);
  ctx.fill();

  // Shoulder Pauldrons
  for (const sx of [-46, 24]) {
    ctx.fillStyle = pal.horn;
    roundRectPath(ctx, sx, -84 + breathe, 22, 28, 9);
    ctx.fill();
    ctx.stroke();
  }

  // Crown / Curved Great Horns
  ctx.fillStyle = pal.horn;
  ctx.beginPath();
  ctx.moveTo(-26, -92 + breathe);
  ctx.quadraticCurveTo(-40, -118 + breathe, -22, -122 + breathe);
  ctx.lineTo(-10, -94 + breathe);
  ctx.lineTo(0, -114 + breathe);
  ctx.lineTo(10, -94 + breathe);
  ctx.lineTo(22, -122 + breathe);
  ctx.quadraticCurveTo(40, -118 + breathe, 26, -92 + breathe);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pulsing Chest Core Emblem
  const pulse = 0.75 + 0.25 * Math.sin(elapsed * 6);
  ctx.fillStyle = pal.glow;
  ctx.globalAlpha *= pulse;
  ctx.beginPath();
  ctx.arc(5, -47 + breathe, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.stroke();

  // Expressive Fierce Eyes + Fangs
  drawMonsterEyes(ctx, -3, -71 + breathe, 17, -71 + breathe, pal.glow, '#0F172A', 6.2);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-2, -55 + breathe);
  ctx.lineTo(3, -48 + breathe);
  ctx.lineTo(8, -55 + breathe);
  ctx.lineTo(14, -48 + breathe);
  ctx.lineTo(19, -55 + breathe);
  ctx.fill();

  ctx.restore();
}
