import type { AnimState, CharacterId, PowerType } from './types';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  title: string;
  tagline: string;
  traitLabel: string;
  speedBonus: number;
  jumpBonus: number;
  magnetBonus: number;
  palette: {
    skin: string;
    skinShadow: string;
    hair: string;
    hairHighlight: string;
    hatMain: string;
    hatDark: string;
    hatTrim: string;
    hatEmblem: string;
    vest: string;
    vestDark: string;
    vestTrim: string;
    shirt: string;
    scarf: string;
    scarfDark: string;
    shorts: string;
    boots: string;
    gloves: string;
    pack: string;
    eyeColor: string;
  };
}

export const CHARACTERS: CharacterProfile[] = [
  {
    id: 'kai',
    name: 'Kai',
    title: 'Trailblazer Hero',
    tagline: 'Brave jungle adventurer with his lucky brass compass and explorer pack.',
    traitLabel: 'Balanced Explorer',
    speedBonus: 1.0,
    jumpBonus: 1.0,
    magnetBonus: 0,
    palette: {
      skin: '#F8CAA0',
      skinShadow: '#D99968',
      hair: '#5A3218',
      hairHighlight: '#8C522B',
      hatMain: '#9A6434',
      hatDark: '#6B421E',
      hatTrim: '#D97706',
      hatEmblem: '#FBBF24',
      vest: '#2F855A',
      vestDark: '#1E5A3C',
      vestTrim: '#68D391',
      shirt: '#FEF3C7',
      scarf: '#F97316',
      scarfDark: '#C2410C',
      shorts: '#78472A',
      boots: '#4A2C18',
      gloves: '#92400E',
      pack: '#9A6B3F',
      eyeColor: '#1E293B',
    },
  },
  {
    id: 'aria',
    name: 'Aria',
    title: 'Dawnwing Scout',
    tagline: 'Nimble canopy tracker who leaps effortlessly across wide chasms.',
    traitLabel: '+6% Jump Lift',
    speedBonus: 1.01,
    jumpBonus: 1.06,
    magnetBonus: 0,
    palette: {
      skin: '#FCE0C6',
      skinShadow: '#DFAA84',
      hair: '#B45309',
      hairHighlight: '#F59E0B',
      hatMain: '#0F766E',
      hatDark: '#115E59',
      hatTrim: '#5EEAD4',
      hatEmblem: '#FDE047',
      vest: '#0D9488',
      vestDark: '#0F5E57',
      vestTrim: '#99F6E4',
      shirt: '#FFFBEB',
      scarf: '#E11D48',
      scarfDark: '#9F1239',
      shorts: '#475569',
      boots: '#334155',
      gloves: '#115E59',
      pack: '#7C2D12',
      eyeColor: '#0F766E',
    },
  },
  {
    id: 'tarek',
    name: 'Tarek',
    title: 'Stoneguard Guide',
    tagline: 'Seasoned ruin pathfinder whose relic pouch draws nearby treasure.',
    traitLabel: '+28px Treasure Reach',
    speedBonus: 0.99,
    jumpBonus: 1.0,
    magnetBonus: 28,
    palette: {
      skin: '#D69E72',
      skinShadow: '#AD6E42',
      hair: '#1E293B',
      hairHighlight: '#475569',
      hatMain: '#D97706',
      hatDark: '#92400E',
      hatTrim: '#FDE68A',
      hatEmblem: '#10B981',
      vest: '#1E40AF',
      vestDark: '#172554',
      vestTrim: '#93C5FD',
      shirt: '#FEF9C3',
      scarf: '#06B6D4',
      scarfDark: '#0E7490',
      shorts: '#57534E',
      boots: '#292524',
      gloves: '#78350F',
      pack: '#B45309',
      eyeColor: '#1E293B',
    },
  },
  {
    id: 'kitsune',
    name: 'Kitsune',
    title: 'Shadowleaf Ranger',
    tagline: 'Swift masked forest ranger famous for quick sprints and sharp reflexes.',
    traitLabel: '+7% Run Speed',
    speedBonus: 1.07,
    jumpBonus: 1.0,
    magnetBonus: 0,
    palette: {
      skin: '#F9D3B4',
      skinShadow: '#D9A077',
      hair: '#312E81',
      hairHighlight: '#6366F1',
      hatMain: '#F8FAFC',
      hatDark: '#CBD5E1',
      hatTrim: '#EF4444',
      hatEmblem: '#EF4444',
      vest: '#312E81',
      vestDark: '#1E1B4B',
      vestTrim: '#818CF8',
      shirt: '#E2E8F0',
      scarf: '#DC2626',
      scarfDark: '#991B1B',
      shorts: '#1E1B4B',
      boots: '#0F172A',
      gloves: '#1E293B',
      pack: '#4338CA',
      eyeColor: '#312E81',
    },
  },
];

export function getCharacterProfile(id: CharacterId): CharacterProfile {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

export interface CharacterRenderParams {
  charId: CharacterId;
  x: number;
  y: number;
  facing: 1 | -1;
  anim: AnimState;
  time: number;
  scale?: number;
  activePower?: PowerType | null;
  invulnerable?: boolean;
  swingAngle?: number;
  powerFlash?: number;
}

/**
 * Draws our high-craft, expressive 2D illustrated adventure hero across all 14 animation states.
 */
export function drawExplorerCharacter(
  ctx: CanvasRenderingContext2D,
  params: CharacterRenderParams
) {
  const {
    charId,
    x,
    y,
    facing,
    anim,
    time,
    scale = 1,
    activePower = null,
    invulnerable = false,
    swingAngle = 0,
    powerFlash = 0,
  } = params;

  if (invulnerable && Math.floor(time * 18) % 2 === 0 && anim !== 'hurt') {
    ctx.save();
    ctx.globalAlpha = 0.45;
    renderCharacterBody(ctx, charId, x, y, facing, anim, time, scale, activePower, swingAngle, powerFlash);
    ctx.restore();
    return;
  }

  renderCharacterBody(ctx, charId, x, y, facing, anim, time, scale, activePower, swingAngle, powerFlash);
}

function renderCharacterBody(
  ctx: CanvasRenderingContext2D,
  charId: CharacterId,
  x: number,
  y: number,
  facing: 1 | -1,
  anim: AnimState,
  time: number,
  scale: number,
  activePower: PowerType | null,
  swingAngle: number,
  powerFlash: number
) {
  const profile = getCharacterProfile(charId);
  const p = profile.palette;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Power Activation Shockwave Ring
  if (powerFlash > 0) {
    const progress = 1 - Math.min(1, powerFlash / 0.45);
    const radius = 16 + progress * 44;
    ctx.save();
    ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - progress) * 0.9})`;
    ctx.lineWidth = 4 * (1 - progress) + 1;
    ctx.beginPath();
    ctx.arc(0, -28, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Active Power Aura & Wings Behind Hero
  if (activePower === 'superJump') {
    const pulse = 0.72 + 0.28 * Math.sin(time * 10);
    const grad = ctx.createRadialGradient(0, -26, 6, 0, -26, 38);
    grad.addColorStop(0, `rgba(16, 185, 129, ${0.46 * pulse})`);
    grad.addColorStop(0.65, `rgba(110, 231, 183, ${0.18 * pulse})`);
    grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -26, 38, 0, Math.PI * 2);
    ctx.fill();
  } else if (activePower === 'flying') {
    const flap = Math.sin(time * 15) * 9;
    ctx.save();
    for (const dir of [-1, 1]) {
      const wGrad = ctx.createLinearGradient(0, -34, dir * 34, -18);
      wGrad.addColorStop(0, 'rgba(224, 242, 254, 0.96)');
      wGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.92)');
      wGrad.addColorStop(1, 'rgba(14, 165, 233, 0.85)');
      ctx.fillStyle = wGrad;
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -31);
      ctx.quadraticCurveTo(dir * 26, -45 + flap, dir * 35, -24 + flap * 0.6);
      ctx.quadraticCurveTo(dir * 24, -17 + flap * 0.3, dir * 16, -21);
      ctx.quadraticCurveTo(dir * 10, -16, 0, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Feather vane detail
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(dir * 6, -28);
      ctx.lineTo(dir * 24, -27 + flap * 0.45);
      ctx.stroke();
    }
    ctx.restore();
  } else if (activePower === 'magnet') {
    const ring = (time * 2.1) % 1;
    ctx.strokeStyle = `rgba(232, 121, 249, ${0.65 * (1 - ring)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -26, 18 + ring * 28, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Flip horizontally according to facing
  ctx.scale(facing, 1);

  // Motion swoosh arc on Jump / DoubleJump / Fly
  if (anim === 'jump' || anim === 'doubleJump') {
    ctx.save();
    ctx.strokeStyle =
      anim === 'doubleJump'
        ? 'rgba(253, 224, 71, 0.65)'
        : 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -26, 24, Math.PI * 0.25, Math.PI * 0.85);
    ctx.stroke();
    ctx.restore();
  }

  // Compute animation kinematics
  let bodyBobY = 0;
  let leanAngle = 0;
  let scaleX = 1;
  let scaleY = 1;
  let leftLegAngle = 0;
  let rightLegAngle = 0;
  let leftArmAngle = 0;
  let rightArmAngle = 0;
  let scarfWave = Math.sin(time * 6) * 4;
  let eyesClosed = false;
  let expression: 'brave' | 'happy' | 'hurt' | 'dizzy' = 'brave';

  switch (anim) {
    case 'idle': {
      bodyBobY = Math.sin(time * 3.1) * 1.5;
      scarfWave = Math.sin(time * 4.2) * 3.8;
      leftArmAngle = Math.sin(time * 3.1) * 0.09;
      rightArmAngle = -Math.sin(time * 3.1) * 0.09;
      if (time % 3.8 > 3.65) eyesClosed = true;
      break;
    }
    case 'walk': {
      const c = time * 8.2;
      bodyBobY = -Math.abs(Math.sin(c)) * 2.6;
      leanAngle = 0.065;
      leftLegAngle = Math.sin(c) * 0.56;
      rightLegAngle = -Math.sin(c) * 0.56;
      leftArmAngle = -Math.sin(c) * 0.48;
      rightArmAngle = Math.sin(c) * 0.48;
      scarfWave = Math.sin(time * 9.5) * 5.2;
      break;
    }
    case 'run': {
      const c = time * 14.5;
      bodyBobY = -Math.abs(Math.sin(c)) * 4.4;
      leanAngle = 0.18;
      scaleX = 1.05;
      scaleY = 0.95;
      leftLegAngle = Math.sin(c) * 0.88;
      rightLegAngle = -Math.sin(c) * 0.88;
      leftArmAngle = -Math.sin(c) * 0.84;
      rightArmAngle = Math.sin(c) * 0.84;
      scarfWave = Math.sin(time * 17) * 7.5 - 6;
      break;
    }
    case 'jump': {
      bodyBobY = -2;
      leanAngle = -0.07;
      scaleX = 0.91;
      scaleY = 1.1;
      leftLegAngle = -0.38;
      rightLegAngle = 0.48;
      leftArmAngle = -1.15;
      rightArmAngle = -0.82;
      scarfWave = 9;
      break;
    }
    case 'doubleJump': {
      const spin = (time * 16) % (Math.PI * 2);
      ctx.translate(0, -26);
      ctx.rotate(spin);
      ctx.translate(0, 26);
      scaleX = 0.95;
      scaleY = 1.05;
      leftLegAngle = 0.55;
      rightLegAngle = -0.55;
      leftArmAngle = -1.35;
      rightArmAngle = -1.35;
      expression = 'happy';
      break;
    }
    case 'fall': {
      leanAngle = 0.09;
      scaleX = 0.93;
      scaleY = 1.07;
      leftLegAngle = 0.3 + Math.sin(time * 13) * 0.12;
      rightLegAngle = -0.24;
      leftArmAngle = -2.15 + Math.sin(time * 15) * 0.25;
      rightArmAngle = -1.8 - Math.sin(time * 15) * 0.25;
      scarfWave = -11 + Math.sin(time * 17) * 4.5;
      break;
    }
    case 'land': {
      bodyBobY = 4.2;
      scaleX = 1.19;
      scaleY = 0.81;
      leftLegAngle = -0.24;
      rightLegAngle = 0.24;
      leftArmAngle = 0.48;
      rightArmAngle = -0.48;
      break;
    }
    case 'climb': {
      const c = time * 9.5;
      bodyBobY = Math.sin(c) * 2.2;
      leftLegAngle = Math.sin(c) * 0.48;
      rightLegAngle = -Math.sin(c) * 0.48;
      leftArmAngle = -2.32 + Math.sin(c) * 0.58;
      rightArmAngle = -2.32 - Math.sin(c) * 0.58;
      break;
    }
    case 'swing': {
      leanAngle = swingAngle * 0.82;
      leftLegAngle = 0.48;
      rightLegAngle = 0.68;
      leftArmAngle = -2.52;
      rightArmAngle = -2.42;
      scarfWave = -swingAngle * 15;
      expression = 'happy';
      break;
    }
    case 'fly': {
      bodyBobY = Math.sin(time * 7.5) * 3.2;
      leanAngle = 0.36;
      leftLegAngle = 0.46;
      rightLegAngle = 0.26;
      leftArmAngle = -0.65 + Math.sin(time * 12) * 0.35;
      rightArmAngle = -0.45 - Math.sin(time * 12) * 0.35;
      scarfWave = Math.sin(time * 18) * 6.5;
      expression = 'happy';
      break;
    }
    case 'hurt': {
      leanAngle = -0.34;
      bodyBobY = -2;
      leftArmAngle = -1.25;
      rightArmAngle = 0.92;
      expression = 'hurt';
      break;
    }
    case 'collect': {
      bodyBobY = -5 + Math.abs(Math.sin(time * 10)) * -3;
      leftArmAngle = -2.25;
      rightArmAngle = -2.0;
      expression = 'happy';
      break;
    }
    case 'victory': {
      bodyBobY = -Math.abs(Math.sin(time * 6.8)) * 10;
      leftArmAngle = -2.52;
      rightArmAngle = -2.52;
      leftLegAngle = Math.sin(time * 6.8) * 0.26;
      rightLegAngle = -Math.sin(time * 6.8) * 0.26;
      expression = 'happy';
      break;
    }
    case 'defeat': {
      bodyBobY = 11;
      leanAngle = -0.26;
      scaleY = 0.88;
      leftLegAngle = 1.1;
      rightLegAngle = 0.8;
      leftArmAngle = 0.6;
      rightArmAngle = 0.8;
      expression = 'dizzy';
      break;
    }
  }

  // Soft Ground Shadow
  if (anim !== 'doubleJump' && anim !== 'swing') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 0.5, 15 * scaleX, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(0, bodyBobY);
  ctx.scale(scaleX, scaleY);
  ctx.rotate(leanAngle);

  const outline = '#1C1917';

  // 1. Dynamic Flowing Scarf Tail behind torso
  ctx.save();
  const tailGrad = ctx.createLinearGradient(-26, -34, -5, -24);
  tailGrad.addColorStop(0, p.scarf);
  tailGrad.addColorStop(1, p.scarfDark);
  ctx.fillStyle = tailGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.quadraticCurveTo(-20, -35 + scarfWave * 0.6, -28, -24 + scarfWave);
  ctx.quadraticCurveTo(-18, -20 + scarfWave * 0.45, -5, -27.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Sculpted Explorer Backpack (bedroll + leather flap + brass buckle)
  ctx.save();
  ctx.fillStyle = p.pack;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  roundRectPath(ctx, -17, -36, 12, 19, 4);
  ctx.fill();
  ctx.stroke();
  // Rolled sleeping mat on top of pack
  ctx.fillStyle = p.hatTrim;
  roundRectPath(ctx, -17, -40, 11, 6, 3);
  ctx.fill();
  ctx.stroke();
  // Flap & golden buckle
  ctx.fillStyle = p.scarfDark;
  roundRectPath(ctx, -16, -33, 10, 6, 2);
  ctx.fill();
  ctx.fillStyle = p.hatEmblem;
  ctx.fillRect(-12.5, -28, 3.2, 3.2);
  ctx.restore();

  // 3. Back Arm & Back Leg
  drawArm(ctx, -3, -31, leftArmAngle, p.shirt, p.gloves, outline);
  drawLeg(ctx, -4, -17, leftLegAngle, p.shorts, p.boots, outline);

  // 4. Front Leg & Boot
  drawLeg(ctx, 4, -17, rightLegAngle, p.shorts, p.boots, outline);

  // 5. Torso (Layered Shirt + Shaded Adventure Vest + Cross-body Satchel Strap + Brass Compass)
  ctx.save();
  ctx.fillStyle = p.shirt;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, -9.5, -35, 19, 20, 5);
  ctx.fill();
  ctx.stroke();

  const vestGrad = ctx.createLinearGradient(-10, -35, 10, -17);
  vestGrad.addColorStop(0, p.vestTrim);
  vestGrad.addColorStop(0.32, p.vest);
  vestGrad.addColorStop(1, p.vestDark);
  ctx.fillStyle = vestGrad;
  roundRectPath(ctx, -10, -35, 20, 17, 5);
  ctx.fill();
  ctx.stroke();

  // Shirt V-front
  ctx.fillStyle = p.shirt;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(5.5, -34);
  ctx.lineTo(4.2, -19.5);
  ctx.lineTo(0, -19.5);
  ctx.closePath();
  ctx.fill();

  // Cross-body leather strap
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-7, -34);
  ctx.lineTo(7, -21);
  ctx.stroke();

  // Pocket & lapel highlight
  ctx.fillStyle = p.vestTrim;
  roundRectPath(ctx, -7.5, -26.5, 5.5, 4.5, 1.5);
  ctx.fill();

  // Utility Belt & Detailed Brass Compass on Hip
  ctx.fillStyle = '#4A2C18';
  ctx.fillRect(-9.5, -20.5, 19, 4.2);
  ctx.fillStyle = '#FBBF24';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(6.5, -18, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.arc(6.5, -18, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(5.8, -20.2, 1.5, 2.4);
  ctx.restore();

  // 6. Layered Scarf Collar
  ctx.save();
  const scarfGrad = ctx.createLinearGradient(-10.5, -37, 10.5, -31);
  scarfGrad.addColorStop(0, p.scarf);
  scarfGrad.addColorStop(1, p.scarfDark);
  ctx.fillStyle = scarfGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  roundRectPath(ctx, -10.5, -37, 21, 6.2, 3);
  ctx.fill();
  ctx.stroke();
  // Scarf knot
  ctx.fillStyle = p.scarf;
  roundRectPath(ctx, 2, -35.5, 5, 5, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 7. Front Arm
  drawArm(ctx, 5, -31, rightArmAngle, p.shirt, p.gloves, outline);

  // 8. Head & Expressive Illustrated Face
  ctx.save();
  ctx.translate(1, -46.5);

  // Ear with inner shade
  ctx.fillStyle = p.skinShadow;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-11.2, 1, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm sculpted head shape
  const faceGrad = ctx.createRadialGradient(-3.5, -4.5, 2.5, 0, 0, 14);
  faceGrad.addColorStop(0, p.skin);
  faceGrad.addColorStop(0.75, p.skin);
  faceGrad.addColorStop(1, p.skinShadow);
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 12.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft cheek blush & forehead specular
  ctx.fillStyle = 'rgba(244, 114, 182, 0.34)';
  ctx.beginPath();
  ctx.ellipse(6.5, 4.2, 3.2, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-3.5, -4.5, 4.2, 2.5, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Side Hair Locks
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(-7.5, -5.5, 5.2, 0, Math.PI * 2);
  ctx.arc(7.2, -6, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Eyes
  if (eyesClosed) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(4.2, -1);
    ctx.moveTo(6.2, -1);
    ctx.lineTo(10.2, -1);
    ctx.stroke();
  } else if (expression === 'dizzy') {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(4, 1);
    ctx.moveTo(4, -3);
    ctx.lineTo(0, 1);
    ctx.moveTo(6, -3);
    ctx.lineTo(10, 1);
    ctx.moveTo(10, -3);
    ctx.lineTo(6, 1);
    ctx.stroke();
  } else {
    for (const ex of [2.1, 8.3]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(ex, -1, 2.9, 3.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = p.eyeColor;
      ctx.beginPath();
      ctx.arc(ex + 0.7, -0.7, 1.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + 1.2, -1.9, 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Little Cartoon Nose
  ctx.fillStyle = p.skinShadow;
  ctx.beginPath();
  ctx.arc(6.2, 1.5, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Eyebrows
  ctx.strokeStyle = p.hair;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (expression === 'hurt') {
    ctx.moveTo(-1, -4.5);
    ctx.lineTo(4, -6.2);
    ctx.moveTo(6.2, -6.2);
    ctx.lineTo(11, -4.5);
  } else {
    ctx.moveTo(0, -5.8);
    ctx.lineTo(4.3, -5);
    ctx.moveTo(6.4, -5);
    ctx.lineTo(10.5, -5.8);
  }
  ctx.stroke();

  // Expressive Mouth
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (expression === 'happy') {
    ctx.fillStyle = '#EF4444';
    ctx.arc(5.4, 4.6, 3.4, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'hurt' || expression === 'dizzy') {
    ctx.ellipse(5.5, 5.5, 2.4, 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.arc(5, 4.4, 3.2, 0.15, Math.PI - 0.3);
    ctx.stroke();
  }

  // 9. Signature Headgear per Character
  if (charId === 'kitsune') {
    ctx.fillStyle = p.hatTrim;
    ctx.fillRect(-12, -9, 24, 4.2);
    ctx.save();
    ctx.translate(1, -12.5);
    const maskGrad = ctx.createLinearGradient(-10, -7, 10, 6);
    maskGrad.addColorStop(0, '#FFFFFF');
    maskGrad.addColorStop(1, p.hatDark);
    ctx.fillStyle = maskGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10.5, 4.5);
    ctx.lineTo(-11.5, -8);
    ctx.lineTo(-4, -2);
    ctx.lineTo(4, -2);
    ctx.lineTo(11.5, -8);
    ctx.lineTo(10.5, 4.5);
    ctx.quadraticCurveTo(0, 8.5, -10.5, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Kitsune cheek & forehead sigils
    ctx.fillStyle = p.hatEmblem;
    ctx.beginPath();
    ctx.arc(-5, 1.2, 2.1, 0, Math.PI * 2);
    ctx.arc(5, 1.2, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(-2, -1);
    ctx.lineTo(2, -1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (charId === 'aria') {
    const hairGrad = ctx.createLinearGradient(-12, -14, 10, 0);
    hairGrad.addColorStop(0, p.hairHighlight);
    hairGrad.addColorStop(1, p.hair);
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-2, -3, 12.8, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Flowing Ponytail
    ctx.beginPath();
    ctx.ellipse(-13.5, -3 + scarfWave * 0.15, 5.2, 8.5, 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Headband + Golden Feather Crest
    ctx.fillStyle = p.hatMain;
    roundRectPath(ctx, -12.5, -10, 25, 4.6, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.hatEmblem;
    ctx.beginPath();
    ctx.moveTo(-3, -10);
    ctx.lineTo(-11, -18.5);
    ctx.lineTo(1, -13.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Kai & Tarek: Sculpted Adventure Hat with Band, Goggle Rim & Golden Crest
    const hatGrad = ctx.createLinearGradient(-11, -20, 11, -7);
    hatGrad.addColorStop(0, p.hatMain);
    hatGrad.addColorStop(1, p.hatDark);
    ctx.fillStyle = hatGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-11.5, -7);
    ctx.quadraticCurveTo(-9.5, -21, 0, -21);
    ctx.quadraticCurveTo(10.5, -21, 11.5, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Hat ribbon band
    ctx.fillStyle = p.hatTrim;
    ctx.fillRect(-11.5, -10.5, 23, 3.8);
    // Hat brim
    ctx.fillStyle = p.hatMain;
    ctx.beginPath();
    ctx.ellipse(1.5, -7, 16.5, 4, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Golden Explorer Emblem
    ctx.fillStyle = p.hatEmblem;
    ctx.beginPath();
    ctx.arc(3.5, -14, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(4.3, -14.9, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // end head

  // Energy Shield Bubble Overlay
  if (activePower === 'shield') {
    const pulse = 0.8 + 0.2 * Math.sin(time * 8);
    ctx.save();
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.92 * pulse})`;
    ctx.fillStyle = `rgba(56, 189, 248, ${0.18 * pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -28, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -28, 26, -Math.PI * 0.78, -Math.PI * 0.4);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  angle: number,
  shortsColor: string,
  bootColor: string,
  outline: string
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(angle);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;

  ctx.fillStyle = shortsColor;
  roundRectPath(ctx, -4.2, 0, 8.4, 9.5, 3);
  ctx.fill();
  ctx.stroke();

  // Boot cuff & boot body
  ctx.fillStyle = bootColor;
  roundRectPath(ctx, -4.8, 8, 11.5, 8.2, 3.2);
  ctx.fill();
  ctx.stroke();

  // Boot sole tread
  ctx.fillStyle = '#92400E';
  ctx.fillRect(-3.8, 13.8, 9.5, 2.2);
  ctx.restore();
}

function drawArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  angle: number,
  sleeveColor: string,
  gloveColor: string,
  outline: string
) {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(angle);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;

  ctx.fillStyle = sleeveColor;
  roundRectPath(ctx, -3.2, 0, 6.4, 10, 3);
  ctx.fill();
  ctx.stroke();

  // Glove cuff + fist
  ctx.fillStyle = gloveColor;
  ctx.beginPath();
  ctx.arc(0, 11.8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
