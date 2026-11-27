import { isEnemyFlying, isEnemyPlant } from './enemies';
import type {
  BossDef,
  BreakableObjDef,
  CheckpointDef,
  CollectibleDef,
  EnemyDef,
  EnemyKind,
  HazardDef,
  LevelCatalogEntry,
  LevelDef,
  LevelSectionDef,
  MysteryBoxDef,
  PlatformDef,
  PlatformStyle,
  SceneryPropDef,
  SectionTheme,
  VineDef,
  WorldId,
} from './types';

interface WorldConfig {
  defaultStyle: PlatformStyle;
  ruinStyle: PlatformStyle;
  bridgeStyle: PlatformStyle;
  breakableKind: BreakableObjDef['kind'];
  sceneryMain: SceneryPropDef['kind'];
  sceneryAlt: SceneryPropDef['kind'];
  sceneryAccent: SceneryPropDef['kind'];
  sceneryRuin: SceneryPropDef['kind'];
  bossKind: BossDef['kind'];
  bossName: string;
  bossSubtitle: string;
  bossArenaTitle: string;
  earlyEnemies: EnemyKind[];
  midEnemies: EnemyKind[];
  lateEnemies: EnemyKind[];
  flyer: EnemyKind;
  guardian: EnemyKind;
  prefixes: string[];
  nouns: string[];
}

const WORLD_CONFIGS: Record<WorldId, WorldConfig> = {
  1: {
    defaultStyle: 'grass',
    ruinStyle: 'stone',
    bridgeStyle: 'wood',
    breakableKind: 'crate',
    sceneryMain: 'tree',
    sceneryAlt: 'fern',
    sceneryAccent: 'flower',
    sceneryRuin: 'ruinPillar',
    bossKind: 'brambleback',
    bossName: 'Chief Brambleback',
    bossSubtitle: 'Mossy Jungle Titan',
    bossArenaTitle: 'Brambleback Citadel',
    earlyEnemies: ['poisonBloom', 'windHunter', 'flameBeast'],
    midEnemies: ['flameBeast', 'poisonBloom', 'windHunter', 'shadowStalker'],
    lateEnemies: ['flameBeast', 'poisonBloom', 'windHunter', 'shadowStalker', 'ancientRuneGuardian'],
    flyer: 'windHunter',
    guardian: 'flameBeast',
    prefixes: ['Emerald', 'Sunlit', 'Misty', 'Fern', 'Canopy', 'Wild', 'Mossy', 'River', 'Ancient', 'Hidden'],
    nouns: ['Trail', 'Clearing', 'Bridge', 'Waterfall', 'Thicket', 'Ravine', 'Sanctuary', 'Hollow', 'Path', 'Ridge'],
  },
  2: {
    defaultStyle: 'stone',
    ruinStyle: 'stone',
    bridgeStyle: 'wood',
    breakableKind: 'urn',
    sceneryMain: 'ruinPillar',
    sceneryAlt: 'statue',
    sceneryAccent: 'fern',
    sceneryRuin: 'caveArch',
    bossKind: 'obsidianSentinel',
    bossName: 'Obsidian Sentinel',
    bossSubtitle: 'Ancient Temple Guardian',
    bossArenaTitle: 'Sanctum of the Idol',
    earlyEnemies: ['ancientRuneGuardian', 'shadowStalker', 'windHunter'],
    midEnemies: ['ancientRuneGuardian', 'shadowStalker', 'flameBeast', 'windHunter'],
    lateEnemies: ['ancientRuneGuardian', 'shadowStalker', 'flameBeast', 'thunderGuardian'],
    flyer: 'windHunter',
    guardian: 'ancientRuneGuardian',
    prefixes: ['Sunken', 'Carved', 'Golden', 'Overgrown', 'Shadow', 'Silent', 'Sacred', 'Gilded', 'Crumbling', 'Royal'],
    nouns: ['Courtyard', 'Hallway', 'Altar', 'Passage', 'Vault', 'Chamber', 'Pillars', 'Causeway', 'Steps', 'Sanctum'],
  },
  3: {
    defaultStyle: 'crystal',
    ruinStyle: 'stone',
    bridgeStyle: 'floating',
    breakableKind: 'crystalBlock',
    sceneryMain: 'crystalCluster',
    sceneryAlt: 'caveArch',
    sceneryAccent: 'rock',
    sceneryRuin: 'crystalCluster',
    bossKind: 'crystalColossus',
    bossName: 'Crystal Colossus',
    bossSubtitle: 'Living Amethyst Golem',
    bossArenaTitle: 'Geode Heart',
    earlyEnemies: ['crystalTitan', 'shadowStalker', 'windHunter'],
    midEnemies: ['crystalTitan', 'thunderGuardian', 'shadowStalker', 'windHunter'],
    lateEnemies: ['crystalTitan', 'thunderGuardian', 'shadowStalker', 'magicDragon'],
    flyer: 'windHunter',
    guardian: 'crystalTitan',
    prefixes: ['Azure', 'Amethyst', 'Luminous', 'Prism', 'Echoing', 'Shimmering', 'Deep', 'Sapphire', 'Glowing', 'Radiant'],
    nouns: ['Cavern', 'Grotto', 'Tunnel', 'Chasm', 'Vault', 'Rift', 'Stream', 'Hollow', 'Bridge', 'Geode'],
  },
  4: {
    defaultStyle: 'sand',
    ruinStyle: 'stone',
    bridgeStyle: 'wood',
    breakableKind: 'urn',
    sceneryMain: 'cactus',
    sceneryAlt: 'statue',
    sceneryAccent: 'rock',
    sceneryRuin: 'ruinPillar',
    bossKind: 'duneScarab',
    bossName: 'Dune Pharaoh Scarab',
    bossSubtitle: 'Solar Winged Monarch',
    bossArenaTitle: 'Scarab Pyramid',
    earlyEnemies: ['flameBeast', 'windHunter', 'ancientRuneGuardian'],
    midEnemies: ['magmaTitan', 'flameBeast', 'windHunter', 'ancientRuneGuardian'],
    lateEnemies: ['magmaTitan', 'flameBeast', 'shadowStalker', 'ancientRuneGuardian'],
    flyer: 'windHunter',
    guardian: 'magmaTitan',
    prefixes: ['Golden', 'Sunbaked', 'Mirage', 'Oasis', 'Dune', 'Sandstorm', 'Solar', 'Crimson', 'Pharaoh', 'Forgotten'],
    nouns: ['Dunes', 'Crossing', 'Ruins', 'Obelisk', 'Canyon', 'Terrace', 'Spire', 'Wadi', 'Temple', 'Pyramid'],
  },
  5: {
    defaultStyle: 'snow',
    ruinStyle: 'stone',
    bridgeStyle: 'wood',
    breakableKind: 'crate',
    sceneryMain: 'snowPine',
    sceneryAlt: 'rock',
    sceneryAccent: 'crystalCluster',
    sceneryRuin: 'statue',
    bossKind: 'yetiFrostclaw',
    bossName: 'Yeti Frostclaw',
    bossSubtitle: 'Glacial Mountain Titan',
    bossArenaTitle: 'Frostclaw Peak',
    earlyEnemies: ['frostBeast', 'windHunter', 'crystalTitan'],
    midEnemies: ['frostBeast', 'crystalTitan', 'thunderGuardian', 'windHunter'],
    lateEnemies: ['frostBeast', 'crystalTitan', 'thunderGuardian', 'shadowStalker'],
    flyer: 'windHunter',
    guardian: 'frostBeast',
    prefixes: ['Frost', 'Glacial', 'Alpine', 'Snowbound', 'Crystal', 'Icicle', 'Blizzard', 'Arctic', 'Winter', 'Summit'],
    nouns: ['Ridge', 'Pass', 'Gorge', 'Bridge', 'Glacier', 'Cliff', 'Tundra', 'Crest', 'Ascent', 'Peak'],
  },
  6: {
    defaultStyle: 'magic',
    ruinStyle: 'floating',
    bridgeStyle: 'hanging',
    breakableKind: 'crystalBlock',
    sceneryMain: 'magicTree',
    sceneryAlt: 'crystalCluster',
    sceneryAccent: 'flower',
    sceneryRuin: 'statue',
    bossKind: 'thornveil',
    bossName: 'Sovereign Thornveil',
    bossSubtitle: 'Archmage of the Lost Kingdom',
    bossArenaTitle: 'Throne of the Lost Kingdom',
    earlyEnemies: ['poisonBloom', 'shadowStalker', 'magicDragon'],
    midEnemies: ['magicDragon', 'shadowStalker', 'poisonBloom', 'thunderGuardian'],
    lateEnemies: ['magicDragon', 'shadowStalker', 'crystalTitan', 'thunderGuardian', 'magmaTitan'],
    flyer: 'magicDragon',
    guardian: 'crystalTitan',
    prefixes: ['Aurora', 'Starlight', 'Enchanted', 'Spirit', 'Moonlit', 'Astral', 'Arcane', 'Mystic', 'Royal', 'Eternal'],
    nouns: ['Clearing', 'Canopy', 'Glade', 'Bridge', 'Sanctum', 'Gauntlet', 'Shrine', 'Garden', 'Causeway', 'Citadel'],
  },
};

function createCatalog(): LevelCatalogEntry[] {
  const entries: LevelCatalogEntry[] = [];
  for (let w = 1; w <= 6; w++) {
    const worldId = w as WorldId;
    const cfg = WORLD_CONFIGS[worldId];
    for (let levelIndex = 1; levelIndex <= 30; levelIndex++) {
      const globalIndex = (worldId - 1) * 30 + levelIndex;
      const isBossLevel = levelIndex === 30;
      const tier: LevelCatalogEntry['tier'] = isBossLevel
        ? 'boss'
        : levelIndex <= 10
          ? 'early'
          : levelIndex <= 20
            ? 'mid'
            : 'late';

      let name: string;
      let subtitle: string;
      if (isBossLevel) {
        name = cfg.bossArenaTitle;
        subtitle = `World ${worldId} Boss: Defeat ${cfg.bossName} (${cfg.bossSubtitle})!`;
      } else {
        const p = cfg.prefixes[(levelIndex - 1) % cfg.prefixes.length];
        const n = cfg.nouns[(Math.floor((levelIndex - 1) / 3) + levelIndex) % cfg.nouns.length];
        name = `${p} ${n}`;
        subtitle =
          tier === 'early'
            ? `Stage ${worldId}-${levelIndex} · Explore trails, break crates, and unlock Mystery Boxes.`
            : tier === 'mid'
              ? `Stage ${worldId}-${levelIndex} · Vine swings, moving lifts, secret rooms & armored guardians.`
              : `Stage ${worldId}-${levelIndex} · High-stakes traps, boulders, and Mini-Boss encounter!`;
      }

      entries.push({
        worldId,
        levelIndex,
        globalIndex,
        name,
        subtitle,
        isBossLevel,
        tier,
      });
    }
  }
  return entries;
}

export const LEVEL_CATALOG: LevelCatalogEntry[] = createCatalog();

export function getCatalogByWorld(worldId: WorldId): LevelCatalogEntry[] {
  return LEVEL_CATALOG.filter((c) => c.worldId === worldId);
}

export function getLevelCatalogEntry(globalIndex: number): LevelCatalogEntry {
  return (
    LEVEL_CATALOG.find((c) => c.globalIndex === globalIndex) ?? LEVEL_CATALOG[0]
  );
}

// Deterministic seeded PRNG so every level 1..180 is consistent across restarts
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type SegmentSpec =
  | {
      type: 'flat';
      w: number;
      y?: number;
      enemy?: EnemyKind;
      enemy2?: EnemyKind;
      box?: boolean;
      breakable?: boolean;
      star?: boolean;
      chest?: boolean;
      spikes?: boolean;
      checkpoint?: boolean;
      style?: PlatformStyle;
      sceneryMode?: 'world' | 'ruins' | 'none';
    }
  | {
      type: 'gap';
      w: number;
      water?: boolean;
      bridge?: boolean;
      swingVine?: boolean;
      hangingPlat?: boolean;
    }
  | {
      type: 'steps';
      count: number;
      stepW?: number;
      rise?: number;
      enemy?: EnemyKind;
      box?: boolean;
      breakable?: boolean;
      star?: boolean;
      style?: PlatformStyle;
    }
  | {
      type: 'moving';
      gapW: number;
      platW?: number;
      axis: 'x' | 'y';
      range: number;
      speed: number;
      star?: boolean;
    }
  | {
      type: 'fallingBridge';
      count: number;
      w?: number;
      gap?: number;
      star?: boolean;
    }
  | {
      type: 'vineClimb';
      w: number;
      highY: number;
      star?: boolean;
      box?: boolean;
      chest?: boolean;
      style?: PlatformStyle;
    }
  | {
      type: 'iceRun';
      w: number;
      y?: number;
      enemy?: EnemyKind;
      spikes?: boolean;
      box?: boolean;
    }
  | {
      type: 'pendulumRun';
      w: number;
      y?: number;
      count: number;
      star?: boolean;
      style?: PlatformStyle;
    }
  | {
      type: 'boulderChase';
      w: number;
      y?: number;
      box?: boolean;
      style?: PlatformStyle;
    }
  | {
      type: 'rockDrop';
      w: number;
      y?: number;
      count: number;
      box?: boolean;
      star?: boolean;
      style?: PlatformStyle;
    }
  | {
      type: 'secretUpper';
      w: number;
      baseY?: number;
      star?: boolean;
      box?: boolean;
      chest?: boolean;
      style?: PlatformStyle;
    }
  | {
      type: 'miniBossArena';
      w: number;
      y?: number;
      style?: PlatformStyle;
    };

const SECTION_META: Array<{
  theme: SectionTheme;
  title: string;
  subtitle: string;
}> = [
  { theme: 'entry', title: 'Section A · Entry Trail', subtitle: 'Expedition Base' },
  { theme: 'bridge', title: 'Section B · Ravine Crossing', subtitle: 'Bridges & Hanging Vines' },
  { theme: 'waterfall', title: 'Section C · Cascade Overlook', subtitle: 'Cascades & Hidden Alcoves' },
  { theme: 'deepForest', title: 'Section D · Deep Heartlands', subtitle: 'Dense Wilds & Relics' },
  { theme: 'ruins', title: 'Section E · Ancient Ruins', subtitle: 'Temple Pillars & Guardians' },
  { theme: 'challenge', title: 'Section F · Trial Gauntlet', subtitle: 'Moving Lifts & Traps' },
  { theme: 'final', title: 'Section G · Final Sanctum', subtitle: 'Sanctum Gate Approach' },
];

function pickEnemy(pool: EnemyKind[], rng: () => number): EnemyKind {
  return pool[Math.floor(rng() * pool.length)];
}

function buildSectionSegments(
  entry: LevelCatalogEntry,
  cfg: WorldConfig,
  rng: () => number
): Array<{ sectionIdx: number; seg: SegmentSpec }> {
  const { worldId, levelIndex, tier } = entry;
  const isIceWorld = worldId === 5;
  // Gradually introduce stronger monsters across each world's 30 levels (don't flood Level 1)
  const rawPool =
    tier === 'early'
      ? cfg.earlyEnemies
      : tier === 'mid'
        ? cfg.midEnemies
        : cfg.lateEnemies;
  const pool =
    levelIndex <= 3 ? rawPool.slice(0, Math.min(2, rawPool.length)) : rawPool;

  const out: Array<{ sectionIdx: number; seg: SegmentSpec }> = [];
  const push = (sectionIdx: number, seg: SegmentSpec) => out.push({ sectionIdx, seg });

  const wScale = tier === 'early' ? 0.92 : tier === 'mid' ? 1.08 : 1.24;
  const jitterW = (base: number) => Math.round(base * wScale + (rng() - 0.5) * 60);

  // SECTION A – ENTRY
  push(0, {
    type: 'flat',
    w: jitterW(430),
    y: 430,
    box: true,
    breakable: true,
    style: cfg.defaultStyle,
    sceneryMode: 'world',
  });
  push(0, {
    type: 'steps',
    count: tier === 'early' ? 2 : 3,
    stepW: 165,
    rise: -36,
    enemy: pickEnemy(pool, rng),
    breakable: rng() > 0.4,
    style: cfg.defaultStyle,
  });
  push(0, {
    type: 'flat',
    w: jitterW(440),
    y: 412,
    enemy: pickEnemy(pool, rng),
    star: true,
    style: cfg.defaultStyle,
    sceneryMode: 'world',
  });
  push(0, { type: 'gap', w: 130, water: true, bridge: true });

  // SECTION B – BRIDGES & VINES
  push(1, {
    type: 'flat',
    w: 310,
    y: 420,
    style: cfg.bridgeStyle,
    checkpoint: true,
    sceneryMode: 'world',
  });
  push(1, {
    type: 'gap',
    w: 155,
    water: true,
    bridge: tier === 'early' && levelIndex <= 4,
    swingVine: !(tier === 'early' && levelIndex <= 4),
  });
  push(1, {
    type: 'flat',
    w: 330,
    y: 405,
    enemy: cfg.flyer,
    breakable: true,
    style: cfg.bridgeStyle,
    sceneryMode: 'world',
  });
  if (tier !== 'early' || levelIndex >= 5) {
    push(1, { type: 'gap', w: 155, water: true, hangingPlat: true });
    push(1, {
      type: 'flat',
      w: 320,
      y: 415,
      enemy: pickEnemy(pool, rng),
      box: true,
      style: cfg.defaultStyle,
      sceneryMode: 'world',
    });
  }

  // SECTION C – WATERFALL / CASCADE & SECRET ROOM
  push(2, {
    type: 'flat',
    w: jitterW(420),
    y: 430,
    enemy: pickEnemy(pool, rng),
    breakable: true,
    style: cfg.defaultStyle,
    sceneryMode: 'world',
  });
  push(2, {
    type: 'secretUpper',
    w: 480,
    baseY: 420,
    star: true,
    box: true,
    chest: true,
    style: cfg.defaultStyle,
  });
  if (tier !== 'early') {
    push(2, {
      type: 'moving',
      gapW: 260,
      platW: 110,
      axis: levelIndex % 2 === 0 ? 'x' : 'y',
      range: 64,
      speed: 1.75 + worldId * 0.1,
    });
  } else {
    push(2, { type: 'gap', w: 145, water: true, bridge: true });
  }

  // SECTION D – DEEP HEARTLANDS
  push(3, {
    type: 'flat',
    w: jitterW(380),
    y: 425,
    checkpoint: true,
    enemy: pickEnemy(pool, rng),
    style: cfg.defaultStyle,
    sceneryMode: 'world',
  });
  if (isIceWorld || (tier === 'mid' && levelIndex % 5 === 0)) {
    push(3, {
      type: 'iceRun',
      w: jitterW(490),
      y: 420,
      enemy: pickEnemy(pool, rng),
      spikes: tier !== 'early',
      box: true,
    });
  } else {
    push(3, {
      type: 'flat',
      w: jitterW(460),
      y: 420,
      enemy: pickEnemy(pool, rng),
      enemy2: tier === 'late' ? cfg.flyer : undefined,
      spikes: levelIndex >= 4,
      breakable: true,
      style: cfg.defaultStyle,
      sceneryMode: 'world',
    });
  }
  push(3, {
    type: 'vineClimb',
    w: 440,
    highY: 230,
    star: true,
    box: tier !== 'early',
    chest: tier === 'late',
    style: cfg.bridgeStyle,
  });

  // SECTION E – ANCIENT RUINS
  push(4, {
    type: 'flat',
    w: jitterW(430),
    y: 420,
    checkpoint: true,
    enemy: cfg.guardian,
    style: cfg.ruinStyle,
    sceneryMode: 'ruins',
  });
  push(4, {
    type: 'steps',
    count: 3,
    stepW: 165,
    rise: -42,
    enemy: pickEnemy(pool, rng),
    box: true,
    style: cfg.ruinStyle,
  });
  if (tier === 'mid' || tier === 'late') {
    push(4, {
      type: 'pendulumRun',
      w: jitterW(480),
      y: 410,
      count: tier === 'late' ? 3 : 2,
      star: true,
      style: cfg.ruinStyle,
    });
  } else {
    push(4, {
      type: 'flat',
      w: 410,
      y: 415,
      enemy: pickEnemy(pool, rng),
      breakable: true,
      style: cfg.ruinStyle,
      sceneryMode: 'ruins',
    });
  }

  // SECTION F – TRIAL GAUNTLET (grows across tiers!)
  if (tier !== 'early') {
    push(5, {
      type: 'moving',
      gapW: 270,
      platW: 108,
      axis: 'x',
      range: 76,
      speed: 1.85 + worldId * 0.1 + levelIndex * 0.015,
      star: true,
    });
    push(5, {
      type: 'fallingBridge',
      count: tier === 'late' ? 4 : 3,
      w: 98,
      gap: 60,
    });
    push(5, {
      type: 'flat',
      w: 350,
      y: 415,
      checkpoint: true,
      enemy: pickEnemy(pool, rng),
      breakable: true,
      style: cfg.ruinStyle,
      sceneryMode: 'ruins',
    });
  }

  if (tier === 'late' || (tier === 'mid' && levelIndex >= 16)) {
    if (levelIndex % 2 === 0) {
      push(5, {
        type: 'boulderChase',
        w: 580,
        y: 420,
        box: true,
        style: cfg.ruinStyle,
      });
    } else {
      push(5, {
        type: 'rockDrop',
        w: 520,
        y: 415,
        count: tier === 'late' ? 4 : 3,
        box: true,
        star: true,
        style: cfg.ruinStyle,
      });
    }
  }

  // SECTION G – FINAL SANCTUM (Mini-Boss on mid/late milestone & late levels!)
  push(6, {
    type: 'flat',
    w: 380,
    y: 420,
    enemy: pickEnemy(pool, rng),
    breakable: true,
    chest: tier !== 'early',
    style: cfg.defaultStyle,
    sceneryMode: 'ruins',
  });

  if (tier === 'late' || levelIndex === 10 || levelIndex === 20) {
    push(6, { type: 'miniBossArena', w: 720, y: 430, style: cfg.ruinStyle });
  } else {
    push(6, {
      type: 'flat',
      w: 440,
      y: 420,
      enemy: cfg.guardian,
      box: true,
      style: cfg.ruinStyle,
      sceneryMode: 'ruins',
    });
  }

  return out;
}

function buildStandardLevel(entry: LevelCatalogEntry): LevelDef {
  const { worldId, levelIndex, globalIndex, name, subtitle, tier } = entry;
  const cfg = WORLD_CONFIGS[worldId];
  const rng = mulberry32(globalIndex * 7919 + worldId * 131);

  const platforms: PlatformDef[] = [];
  const breakables: BreakableObjDef[] = [];
  const vines: VineDef[] = [];
  const collectibles: CollectibleDef[] = [];
  const mysteryBoxes: MysteryBoxDef[] = [];
  const enemies: EnemyDef[] = [];
  const hazards: HazardDef[] = [];
  const checkpoints: CheckpointDef[] = [];
  const scenery: SceneryPropDef[] = [];
  const sections: LevelSectionDef[] = [];

  let cursorX = 0;
  let currentY = 430;
  let idSeq = 0;
  const uid = (prefix: string) => `${prefix}_${globalIndex}_${++idSeq}`;
  const gemColors: Array<'ruby' | 'sapphire' | 'emerald'> = ['ruby', 'sapphire', 'emerald'];
  const speedScale = 1 + (worldId - 1) * 0.08 + (levelIndex - 1) * 0.014;
  const rewards: BreakableObjDef['reward'][] = ['coins', 'gem', 'heart'];

  // Starting Camp Platform
  platforms.push({
    id: uid('plat'),
    x: 0,
    y: 430,
    w: 250,
    h: 130,
    kind: 'solid',
    style: cfg.defaultStyle,
  });
  scenery.push({ x: 52, y: 430, kind: cfg.sceneryMain, scale: 1.05 });
  scenery.push({ x: 185, y: 430, kind: 'signpost' });
  for (let i = 0; i < 3; i++) {
    collectibles.push({
      id: uid('coin'),
      x: 120 + i * 36,
      y: 388 - (i === 1 ? 16 : 0),
      kind: 'coin',
    });
  }
  cursorX = 250;

  let starCount = 0;
  const addStar = (x: number, y: number) => {
    if (starCount < 3) {
      collectibles.push({ id: uid('star'), x, y, kind: 'star' });
      starCount++;
    } else {
      collectibles.push({ id: uid('relic'), x, y, kind: 'relic' });
    }
  };

  const sectionBounds = new Map<number, { startX: number; endX: number }>();
  const taggedSegments = buildSectionSegments(entry, cfg, rng);

  for (const { sectionIdx, seg } of taggedSegments) {
    const segStartX = cursorX;

    if (seg.type === 'flat') {
      const y = seg.y ?? currentY;
      platforms.push({
        id: uid('plat'),
        x: cursorX,
        y,
        w: seg.w,
        h: 560 - y,
        kind: 'solid',
        style: seg.style ?? cfg.defaultStyle,
      });

      if (seg.sceneryMode === 'world') {
        scenery.push({ x: cursorX + 44, y, kind: cfg.sceneryAlt });
        if (seg.w >= 330) scenery.push({ x: cursorX + seg.w * 0.28, y, kind: cfg.sceneryMain });
        scenery.push({ x: cursorX + seg.w * 0.72, y, kind: cfg.sceneryAccent });
        scenery.push({ x: cursorX + seg.w - 42, y, kind: 'rock' });
      } else if (seg.sceneryMode === 'ruins') {
        scenery.push({ x: cursorX + 48, y, kind: cfg.sceneryRuin });
        if (seg.w >= 340) scenery.push({ x: cursorX + seg.w - 52, y, kind: cfg.sceneryRuin });
      }

      const coinCount = Math.max(2, Math.floor(seg.w / 115));
      for (let i = 0; i < coinCount; i++) {
        const cx = cursorX + 60 + i * 98;
        if (cx < cursorX + seg.w - 45) {
          collectibles.push({
            id: uid('c'),
            x: cx,
            y: y - 34,
            kind: i % 3 === 2 ? 'gem' : 'coin',
            gemColor: gemColors[(i + worldId) % 3],
          });
        }
      }

      if (seg.box) {
        mysteryBoxes.push({
          id: uid('box'),
          x: cursorX + seg.w * 0.5 - 19,
          y: y - 114,
        });
      }

      if (seg.breakable) {
        breakables.push({
          id: uid('brk'),
          x: cursorX + seg.w * 0.3,
          y,
          kind: cfg.breakableKind,
          reward: rewards[idSeq % rewards.length],
        });
      }

      if (seg.chest) {
        collectibles.push({
          id: uid('chest'),
          x: cursorX + seg.w - 75,
          y: y - 20,
          kind: 'chest',
        });
      }

      if (seg.checkpoint) {
        checkpoints.push({
          id: uid('cp'),
          x: cursorX + 75,
          y,
        });
      }

      if (seg.spikes && seg.w >= 280) {
        hazards.push({
          id: uid('spk'),
          x: cursorX + seg.w * 0.52,
          y: y - 18,
          w: 44,
          h: 18,
          kind: 'spikes',
        });
      }

      if (seg.enemy) {
        const fly = isEnemyFlying(seg.enemy);
        const isPlant = isEnemyPlant(seg.enemy);
        enemies.push({
          id: uid('en'),
          x: cursorX + seg.w * 0.62,
          y: fly ? y - 102 : y,
          kind: seg.enemy,
          patrolMinX: cursorX + 48,
          patrolMaxX: cursorX + seg.w - 48,
          speed: isPlant ? 0 : (seg.enemy === cfg.guardian ? 46 : 68) * speedScale,
          amplitude: fly ? 26 : undefined,
        });
      }

      if (seg.enemy2) {
        const fly2 = isEnemyFlying(seg.enemy2);
        enemies.push({
          id: uid('en2'),
          x: cursorX + seg.w * 0.35,
          y: fly2 ? y - 116 : y,
          kind: seg.enemy2,
          patrolMinX: cursorX + 44,
          patrolMaxX: cursorX + seg.w - 44,
          speed: 74 * speedScale,
          amplitude: fly2 ? 24 : undefined,
        });
      }

      if (seg.star) {
        addStar(cursorX + seg.w - 65, y - 92);
      }

      currentY = y;
      cursorX += seg.w;
    } else if (seg.type === 'gap') {
      if (seg.water) {
        hazards.push({
          id: uid('wat'),
          x: cursorX - 6,
          y: 486,
          w: seg.w + 12,
          h: 74,
          kind: 'water',
        });
      }
      if (seg.bridge) {
        platforms.push({
          id: uid('br'),
          x: cursorX,
          y: currentY + 4,
          w: seg.w,
          h: 18,
          kind: 'bridge',
        });
        for (let bx = cursorX + 26; bx < cursorX + seg.w - 20; bx += 40) {
          collectibles.push({
            id: uid('c'),
            x: bx,
            y: currentY - 34,
            kind: 'coin',
          });
        }
      }
      if (seg.hangingPlat) {
        platforms.push({
          id: uid('hp'),
          x: cursorX + 22,
          y: currentY - 18,
          w: seg.w - 44,
          h: 22,
          kind: 'solid',
          style: 'hanging',
        });
        collectibles.push({
          id: uid('gem'),
          x: cursorX + seg.w * 0.5,
          y: currentY - 56,
          kind: 'gem',
          gemColor: 'emerald',
        });
      }
      if (seg.swingVine) {
        vines.push({
          id: uid('sv'),
          x: cursorX + seg.w * 0.5,
          y: 60,
          length: Math.max(150, currentY - 165),
          kind: 'swing',
        });
        collectibles.push({
          id: uid('gem'),
          x: cursorX + seg.w * 0.5,
          y: currentY - 82,
          kind: 'gem',
          gemColor: gemColors[worldId % 3],
        });
      }
      cursorX += seg.w;
    } else if (seg.type === 'steps') {
      const stepW = seg.stepW ?? 155;
      const rise = seg.rise ?? -42;
      for (let i = 0; i < seg.count; i++) {
        const sy = Math.max(245, Math.min(440, currentY + rise * (i + 1) * 0.62));
        platforms.push({
          id: uid('st'),
          x: cursorX,
          y: sy,
          w: stepW,
          h: 560 - sy,
          kind: 'solid',
          style: seg.style ?? cfg.defaultStyle,
        });
        collectibles.push({
          id: uid('c'),
          x: cursorX + stepW * 0.5,
          y: sy - 34,
          kind: i === seg.count - 1 ? 'gem' : 'coin',
          gemColor: 'emerald',
        });
        if (seg.box && i === 1) {
          mysteryBoxes.push({
            id: uid('box'),
            x: cursorX + stepW * 0.5 - 19,
            y: sy - 114,
          });
        }
        if (seg.breakable && i === 0) {
          breakables.push({
            id: uid('brk'),
            x: cursorX + stepW * 0.5,
            y: sy,
            kind: cfg.breakableKind,
            reward: rewards[idSeq % rewards.length],
          });
        }
        if (seg.enemy && i === seg.count - 1) {
          const fly = isEnemyFlying(seg.enemy);
          enemies.push({
            id: uid('en'),
            x: cursorX + stepW * 0.5,
            y: fly ? sy - 85 : sy,
            kind: seg.enemy,
            patrolMinX: cursorX + 24,
            patrolMaxX: cursorX + stepW - 24,
            speed: 62 * speedScale,
            amplitude: fly ? 20 : undefined,
          });
        }
        if (seg.star && i === seg.count - 1) {
          addStar(cursorX + stepW * 0.5, sy - 85);
        }
        currentY = sy;
        cursorX += stepW + 66;
      }
    } else if (seg.type === 'moving') {
      const pw = seg.platW ?? 104;
      const py = Math.min(420, Math.max(260, currentY - 10));
      hazards.push({
        id: uid('wat'),
        x: cursorX - 4,
        y: 486,
        w: seg.gapW + 8,
        h: 74,
        kind: 'water',
      });
      platforms.push({
        id: uid('mv'),
        x: cursorX + seg.gapW * 0.5 - pw * 0.5,
        y: py,
        w: pw,
        h: 24,
        kind: 'moving',
        moveAxis: seg.axis,
        moveRange: seg.range,
        moveSpeed: seg.speed,
        moveOffset: idSeq * 0.7,
      });
      if (seg.star) {
        addStar(cursorX + seg.gapW * 0.5, py - 78);
      } else {
        collectibles.push({
          id: uid('gem'),
          x: cursorX + seg.gapW * 0.5,
          y: py - 52,
          kind: 'gem',
          gemColor: 'sapphire',
        });
      }
      cursorX += seg.gapW;
    } else if (seg.type === 'fallingBridge') {
      const w = seg.w ?? 96;
      const gap = seg.gap ?? 60;
      hazards.push({
        id: uid('wat'),
        x: cursorX - 4,
        y: 486,
        w: seg.count * (w + gap) + 10,
        h: 74,
        kind: 'water',
      });
      for (let i = 0; i < seg.count; i++) {
        const px = cursorX + i * (w + gap) + 24;
        platforms.push({
          id: uid('fb'),
          x: px,
          y: currentY,
          w,
          h: 22,
          kind: 'falling',
        });
        collectibles.push({
          id: uid('c'),
          x: px + w * 0.5,
          y: currentY - 36,
          kind: 'coin',
        });
        if (seg.star && i === Math.floor(seg.count / 2)) {
          addStar(px + w * 0.5, currentY - 82);
        }
      }
      cursorX += seg.count * (w + gap) + 24;
    } else if (seg.type === 'vineClimb') {
      platforms.push({
        id: uid('plat'),
        x: cursorX,
        y: currentY,
        w: seg.w,
        h: 560 - currentY,
        kind: 'solid',
        style: cfg.defaultStyle,
      });
      scenery.push({ x: cursorX + 55, y: currentY, kind: cfg.sceneryMain });
      const ledgeX = cursorX + 140;
      platforms.push({
        id: uid('high'),
        x: ledgeX,
        y: seg.highY,
        w: 195,
        h: 24,
        kind: 'solid',
        style: seg.style ?? cfg.bridgeStyle,
      });
      vines.push({
        id: uid('cv'),
        x: ledgeX - 24,
        y: seg.highY - 35,
        length: currentY - seg.highY + 25,
        kind: 'climb',
      });
      if (seg.star) {
        addStar(ledgeX + 145, seg.highY - 46);
      }
      if (seg.chest) {
        collectibles.push({
          id: uid('chest'),
          x: ledgeX + 75,
          y: seg.highY - 20,
          kind: 'chest',
        });
      } else {
        collectibles.push({
          id: uid('relic'),
          x: ledgeX + 75,
          y: seg.highY - 36,
          kind: 'relic',
        });
      }
      if (seg.box) {
        mysteryBoxes.push({
          id: uid('box'),
          x: cursorX + 65,
          y: currentY - 112,
        });
      }
      cursorX += seg.w;
    } else if (seg.type === 'iceRun') {
      const y = seg.y ?? currentY;
      platforms.push({
        id: uid('ice'),
        x: cursorX,
        y,
        w: seg.w,
        h: 560 - y,
        kind: 'ice',
      });
      for (let ix = cursorX + 60; ix < cursorX + seg.w - 40; ix += 85) {
        collectibles.push({ id: uid('c'), x: ix, y: y - 34, kind: 'coin' });
      }
      if (seg.box) {
        mysteryBoxes.push({ id: uid('box'), x: cursorX + seg.w * 0.35, y: y - 112 });
      }
      if (seg.spikes) {
        hazards.push({ id: uid('spk'), x: cursorX + seg.w * 0.65, y: y - 18, w: 44, h: 18, kind: 'spikes' });
      }
      if (seg.enemy) {
        enemies.push({
          id: uid('en'),
          x: cursorX + seg.w * 0.5,
          y,
          kind: seg.enemy,
          patrolMinX: cursorX + 38,
          patrolMaxX: cursorX + seg.w - 38,
          speed: 74 * speedScale,
        });
      }
      currentY = y;
      cursorX += seg.w;
    } else if (seg.type === 'pendulumRun') {
      const y = seg.y ?? currentY;
      platforms.push({
        id: uid('plat'),
        x: cursorX,
        y,
        w: seg.w,
        h: 560 - y,
        kind: 'solid',
        style: seg.style ?? cfg.ruinStyle,
      });
      for (let i = 0; i < seg.count; i++) {
        const px = cursorX + (seg.w / (seg.count + 1)) * (i + 1);
        hazards.push({
          id: uid('pend'),
          x: px,
          y: 70,
          w: 36,
          h: y - 124,
          kind: 'pendulum',
          radius: 22,
          speed: 2.15 + worldId * 0.12 + (tier === 'late' ? 0.2 : 0),
        });
        collectibles.push({ id: uid('gem'), x: px, y: y - 36, kind: 'gem', gemColor: 'ruby' });
      }
      if (seg.star) addStar(cursorX + seg.w * 0.5, y - 125);
      currentY = y;
      cursorX += seg.w;
    } else if (seg.type === 'boulderChase') {
      const y = seg.y ?? currentY;
      platforms.push({
        id: uid('plat'),
        x: cursorX,
        y,
        w: seg.w,
        h: 560 - y,
        kind: 'solid',
        style: seg.style ?? cfg.ruinStyle,
      });
      platforms.push({
        id: uid('esc'),
        x: cursorX + seg.w * 0.45,
        y: y - 96,
        w: 120,
        h: 22,
        kind: 'solid',
        style: 'floating',
      });
      hazards.push({
        id: uid('bld'),
        x: cursorX - 30,
        y: y - 46,
        w: 92,
        h: 92,
        kind: 'boulder',
        triggerX: cursorX + 95,
        radius: 46,
        speed: 220 + worldId * 12,
      });
      if (seg.box) {
        mysteryBoxes.push({ id: uid('box'), x: cursorX + seg.w * 0.45 + 40, y: y - 204 });
      }
      for (let bx = cursorX + 105; bx < cursorX + seg.w - 40; bx += 78) {
        collectibles.push({ id: uid('c'), x: bx, y: y - 34, kind: 'coin' });
      }
      currentY = y;
      cursorX += seg.w;
    } else if (seg.type === 'rockDrop') {
      const y = seg.y ?? currentY;
      platforms.push({
        id: uid('plat'),
        x: cursorX,
        y,
        w: seg.w,
        h: 560 - y,
        kind: 'solid',
        style: seg.style ?? cfg.ruinStyle,
      });
      for (let i = 0; i < seg.count; i++) {
        const rx = cursorX + 95 + i * ((seg.w - 150) / Math.max(1, seg.count - 1));
        hazards.push({
          id: uid('fr'),
          x: rx,
          y: 28,
          w: 32,
          h: 32,
          kind: 'fallingRock',
          triggerX: rx - 110,
        });
      }
      if (seg.box) mysteryBoxes.push({ id: uid('box'), x: cursorX + seg.w * 0.5 - 19, y: y - 112 });
      if (seg.star) addStar(cursorX + seg.w - 60, y - 90);
      currentY = y;
      cursorX += seg.w;
    } else if (seg.type === 'secretUpper') {
      const baseY = seg.baseY ?? currentY;
      platforms.push({
        id: uid('plat'),
        x: cursorX,
        y: baseY,
        w: seg.w,
        h: 560 - baseY,
        kind: 'solid',
        style: seg.style ?? cfg.defaultStyle,
      });
      platforms.push({
        id: uid('sup1'),
        x: cursorX + 55,
        y: baseY - 92,
        w: 115,
        h: 22,
        kind: 'solid',
        style: 'floating',
      });
      platforms.push({
        id: uid('sup2'),
        x: cursorX + 205,
        y: baseY - 168,
        w: 175,
        h: 22,
        kind: 'solid',
        style: 'floating',
      });
      if (seg.star) addStar(cursorX + 295, baseY - 212);
      if (seg.chest) {
        collectibles.push({
          id: uid('chest'),
          x: cursorX + 245,
          y: baseY - 188,
          kind: 'chest',
        });
      } else {
        collectibles.push({ id: uid('rel'), x: cursorX + 245, y: baseY - 200, kind: 'relic' });
      }
      if (seg.box) mysteryBoxes.push({ id: uid('box'), x: cursorX + 92, y: baseY - 202 });
      enemies.push({
        id: uid('en'),
        x: cursorX + seg.w * 0.62,
        y: baseY,
        kind: pickEnemy(cfg.midEnemies, rng),
        patrolMinX: cursorX + 45,
        patrolMaxX: cursorX + seg.w - 45,
        speed: 70 * speedScale,
      });
      currentY = baseY;
      cursorX += seg.w;
    } else if (seg.type === 'miniBossArena') {
      const y = seg.y ?? currentY;
      platforms.push({
        id: uid('arena'),
        x: cursorX,
        y,
        w: seg.w,
        h: 560 - y,
        kind: 'solid',
        style: seg.style ?? cfg.ruinStyle,
      });
      platforms.push({
        id: uid('mb_l1'),
        x: cursorX + 110,
        y: y - 92,
        w: 130,
        h: 22,
        kind: 'solid',
        style: 'hanging',
      });
      platforms.push({
        id: uid('mb_l2'),
        x: cursorX + seg.w - 240,
        y: y - 92,
        w: 130,
        h: 22,
        kind: 'solid',
        style: 'hanging',
      });
      scenery.push({ x: cursorX + 55, y, kind: cfg.sceneryRuin });
      scenery.push({ x: cursorX + seg.w - 55, y, kind: cfg.sceneryRuin });
      mysteryBoxes.push({ id: uid('box'), x: cursorX + 155, y: y - 198 });
      breakables.push({
        id: uid('mb_brk'),
        x: cursorX + seg.w - 175,
        y: y - 92,
        kind: cfg.breakableKind,
        reward: 'heart',
      });
      enemies.push({
        id: uid('mb'),
        x: cursorX + seg.w * 0.65,
        y,
        kind: 'miniBoss',
        patrolMinX: cursorX + 120,
        patrolMaxX: cursorX + seg.w - 85,
        speed: 78 * speedScale,
        hp: 3 + Math.floor(worldId / 2),
      });
      currentY = y;
      cursorX += seg.w;
    }

    const prevB = sectionBounds.get(sectionIdx);
    if (!prevB) {
      sectionBounds.set(sectionIdx, { startX: segStartX, endX: cursorX });
    } else {
      prevB.endX = cursorX;
    }
  }

  for (let idx = 0; idx < SECTION_META.length; idx++) {
    const b = sectionBounds.get(idx);
    if (b) {
      sections.push({
        id: `sec_${idx}`,
        title: SECTION_META[idx].title,
        subtitle: SECTION_META[idx].subtitle,
        startX: b.startX,
        endX: b.endX,
        theme: SECTION_META[idx].theme,
      });
    }
  }

  while (starCount < 3) {
    addStar(cursorX - 240 - starCount * 160, currentY - 95);
  }

  // Final Finish Temple Platform
  platforms.push({
    id: uid('end'),
    x: cursorX,
    y: 430,
    w: 320,
    h: 130,
    kind: 'solid',
    style: cfg.defaultStyle,
  });
  scenery.push({ x: cursorX + 75, y: 430, kind: cfg.sceneryMain });

  const finishX = cursorX + 215;
  const finishY = 430;
  cursorX += 320;

  return {
    worldId,
    levelIndex,
    globalIndex,
    name,
    subtitle,
    width: cursorX,
    height: 540,
    spawn: { x: 80, y: 430 },
    finishX,
    finishY,
    isBossLevel: false,
    sections,
    scenery,
    platforms,
    breakables,
    vines,
    collectibles,
    mysteryBoxes,
    enemies,
    hazards,
    checkpoints,
  };
}

function buildBossLevel(entry: LevelCatalogEntry): LevelDef {
  const { worldId, levelIndex, globalIndex, name, subtitle } = entry;
  const cfg = WORLD_CONFIGS[worldId];
  const arenaWidth = 1160;
  const groundY = 440;

  const platforms: PlatformDef[] = [
    {
      id: `boss_floor_${globalIndex}`,
      x: 0,
      y: groundY,
      w: arenaWidth,
      h: 120,
      kind: worldId === 5 ? 'ice' : 'solid',
      style: cfg.defaultStyle,
    },
    {
      id: `boss_ledge_l_${globalIndex}`,
      x: 150,
      y: 340,
      w: 155,
      h: 22,
      kind: 'solid',
      style: 'hanging',
    },
    {
      id: `boss_ledge_c_${globalIndex}`,
      x: 495,
      y: 288,
      w: 170,
      h: 22,
      kind: 'moving',
      moveAxis: 'y',
      moveRange: 30,
      moveSpeed: 1.85,
    },
    {
      id: `boss_ledge_r_${globalIndex}`,
      x: 850,
      y: 340,
      w: 155,
      h: 22,
      kind: 'solid',
      style: 'hanging',
    },
  ];

  const scenery: SceneryPropDef[] = [
    { x: 65, y: groundY, kind: cfg.sceneryRuin },
    { x: arenaWidth - 65, y: groundY, kind: cfg.sceneryRuin },
  ];

  const breakables: BreakableObjDef[] = [
    { id: `boss_brk_1_${globalIndex}`, x: 185, y: 340, kind: cfg.breakableKind, reward: 'heart' },
    { id: `boss_brk_2_${globalIndex}`, x: 965, y: 340, kind: cfg.breakableKind, reward: 'gem' },
  ];

  const mysteryBoxes: MysteryBoxDef[] = [
    { id: `boss_box_1_${globalIndex}`, x: 210, y: 228 },
    { id: `boss_box_2_${globalIndex}`, x: 905, y: 228 },
  ];

  const collectibles: CollectibleDef[] = [
    { id: `boss_c1_${globalIndex}`, x: 245, y: 306, kind: 'gem', gemColor: 'ruby' },
    { id: `boss_c2_${globalIndex}`, x: 580, y: 242, kind: 'star' },
    { id: `boss_c3_${globalIndex}`, x: 925, y: 306, kind: 'gem', gemColor: 'emerald' },
    { id: `boss_s2_${globalIndex}`, x: 380, y: 400, kind: 'star' },
    { id: `boss_s3_${globalIndex}`, x: 780, y: 400, kind: 'star' },
  ];

  const boss: BossDef = {
    name: cfg.bossName,
    subtitle: cfg.bossSubtitle,
    kind: cfg.bossKind,
    x: 860,
    y: groundY,
    arenaMinX: 110,
    arenaMaxX: arenaWidth - 110,
    maxHp: 5 + Math.floor(worldId / 2),
  };

  return {
    worldId,
    levelIndex,
    globalIndex,
    name,
    subtitle,
    width: arenaWidth,
    height: 540,
    spawn: { x: 95, y: groundY },
    finishX: arenaWidth - 95,
    finishY: groundY,
    isBossLevel: true,
    boss,
    scenery,
    platforms,
    breakables,
    vines: [],
    collectibles,
    mysteryBoxes,
    enemies: [],
    hazards: [],
    checkpoints: [],
  };
}

// Lightweight lazy cache (keeps max 3 constructed levels in RAM for 4GB devices)
const levelCache = new Map<number, LevelDef>();

export function getLevelByGlobalIndex(globalIndex: number): LevelDef {
  const clamped = Math.max(1, Math.min(180, Math.round(globalIndex)));
  const cached = levelCache.get(clamped);
  if (cached) return cached;

  const entry = getLevelCatalogEntry(clamped);
  const built = entry.isBossLevel
    ? buildBossLevel(entry)
    : buildStandardLevel(entry);

  if (levelCache.size >= 3) {
    const oldestKey = levelCache.keys().next().value;
    if (oldestKey !== undefined) {
      levelCache.delete(oldestKey);
    }
  }
  levelCache.set(clamped, built);
  return built;
}
