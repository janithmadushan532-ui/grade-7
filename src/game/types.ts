import type { ScienceQuizProgressState } from './science/types';

export type WorldId = 1 | 2 | 3 | 4 | 5 | 6;

export type CharacterId = 'kai' | 'aria' | 'tarek' | 'kitsune';

export type PowerType = 'superJump' | 'flying' | 'shield' | 'magnet';

export type AnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'doubleJump'
  | 'fall'
  | 'land'
  | 'climb'
  | 'swing'
  | 'fly'
  | 'hurt'
  | 'collect'
  | 'victory'
  | 'defeat';

export type ScreenState =
  | 'MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'QUIZ'
  | 'RESULT';

export type ModalType =
  | 'none'
  | 'worldSelect'
  | 'levelSelect'
  | 'characterSelect'
  | 'scienceSelect'
  | 'settings'
  | 'howToPlay'
  | 'achievements';

export type PlatformStyle =
  | 'grass'
  | 'wood'
  | 'stone'
  | 'hanging'
  | 'floating'
  | 'crystal'
  | 'sand'
  | 'snow'
  | 'magic';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'solid' | 'bridge' | 'moving' | 'falling' | 'ice' | 'breakable';
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  moveOffset?: number;
  style?: PlatformStyle;
}

export interface BreakableObjDef {
  id: string;
  x: number;
  y: number; // bottom resting y
  kind: 'crate' | 'urn' | 'crystalBlock';
  reward: 'coins' | 'gem' | 'heart';
}

export interface VineDef {
  id: string;
  x: number;
  y: number;
  length: number;
  kind: 'climb' | 'swing';
}

export interface CollectibleDef {
  id: string;
  x: number;
  y: number;
  kind: 'coin' | 'gem' | 'relic' | 'star' | 'chest';
  gemColor?: 'ruby' | 'sapphire' | 'emerald';
}

export interface MysteryBoxDef {
  id: string;
  x: number;
  y: number;
}

export type EnemyKind =
  | 'flameBeast'
  | 'thunderGuardian'
  | 'shadowStalker'
  | 'crystalTitan'
  | 'poisonBloom'
  | 'frostBeast'
  | 'windHunter'
  | 'ancientRuneGuardian'
  | 'magmaTitan'
  | 'magicDragon'
  | 'miniBoss';

export type MonsterAnimState =
  | 'idle'
  | 'move'
  | 'windup'
  | 'power'
  | 'recover'
  | 'defeat';

export type MonsterPowerKind =
  | 'fireWave'
  | 'electricZone'
  | 'blinkTelegraph'
  | 'crystalSpike'
  | 'poisonCloud'
  | 'icePatch'
  | 'windGust'
  | 'runeStone'
  | 'lavaZone'
  | 'magicOrb';

export interface MonsterPowerEffect {
  id: string;
  ownerId: string;
  kind: MonsterPowerKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  dir: 1 | -1;
  phase: 'warn' | 'active';
  timer: number;
  maxTimer: number;
  targetX?: number;
}

export interface EnemyDef {
  id: string;
  x: number;
  y: number;
  kind: EnemyKind;
  patrolMinX: number;
  patrolMaxX: number;
  speed: number;
  amplitude?: number;
  hp?: number;
}

export interface HazardDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'spikes' | 'water' | 'pendulum' | 'fallingRock' | 'boulder';
  triggerX?: number;
  radius?: number;
  speed?: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export type SectionTheme =
  | 'entry'
  | 'bridge'
  | 'waterfall'
  | 'deepForest'
  | 'ruins'
  | 'challenge'
  | 'final';

export interface LevelSectionDef {
  id: string;
  title: string;
  subtitle: string;
  startX: number;
  endX: number;
  theme: SectionTheme;
}

export interface SceneryPropDef {
  x: number;
  y: number;
  kind:
    | 'tree'
    | 'fern'
    | 'flower'
    | 'rock'
    | 'ruinPillar'
    | 'caveArch'
    | 'signpost'
    | 'crystalCluster'
    | 'cactus'
    | 'snowPine'
    | 'magicTree'
    | 'statue';
  scale?: number;
}

export interface BossDef {
  name: string;
  subtitle: string;
  kind:
    | 'brambleback'
    | 'obsidianSentinel'
    | 'crystalColossus'
    | 'duneScarab'
    | 'yetiFrostclaw'
    | 'thornveil';
  x: number;
  y: number;
  arenaMinX: number;
  arenaMaxX: number;
  maxHp: number;
}

export interface LevelCatalogEntry {
  worldId: WorldId;
  levelIndex: number; // 1..30
  globalIndex: number; // 1..180
  name: string;
  subtitle: string;
  isBossLevel: boolean;
  tier: 'early' | 'mid' | 'late' | 'boss';
}

export interface LevelDef {
  worldId: WorldId;
  levelIndex: number; // 1..30
  globalIndex: number; // 1..180
  name: string;
  subtitle: string;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  finishX: number;
  finishY: number;
  isBossLevel: boolean;
  boss?: BossDef;
  sections?: LevelSectionDef[];
  scenery?: SceneryPropDef[];
  platforms: PlatformDef[];
  breakables?: BreakableObjDef[];
  vines: VineDef[];
  collectibles: CollectibleDef[];
  mysteryBoxes: MysteryBoxDef[];
  enemies: EnemyDef[];
  hazards: HazardDef[];
  checkpoints: CheckpointDef[];
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  choices: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  isSample: boolean;
}

export interface GameSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  controlSensitivity: number; // 0.7..1.4
  fullscreen: boolean;
}

export interface LevelProgress {
  completed: boolean;
  stars: number; // 0..3
  bestScore: number;
  bestCoins: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardText: string;
  icon: 'compass' | 'gem' | 'box' | 'crown' | 'star' | 'sword' | 'map';
}

export interface SaveData {
  unlockedWorld: WorldId;
  unlockedLevel: number; // 1..180
  selectedCharacter: CharacterId;
  levels: Record<number, LevelProgress>;
  totalCoinsCollected: number;
  totalGemsCollected: number;
  totalCorrectQuizzes: number;
  totalQuestionsAnswered: number;
  bossesDefeated: WorldId[];
  achievements: string[];
  questionDeckOrder: string[];
  questionDeckIndex: number;
  scienceQuiz: ScienceQuizProgressState;
  settings: GameSettings;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  lives: number;
  coins: number;
  gems: number;
  starsCollected: number;
  score: number;
  progressPct: number; // 0..100
  activePower: PowerType | null;
  powerTimeLeft: number; // seconds
  powerMaxTime: number;
  bankedPower: PowerType | null;
  nearVine: boolean;
  isClimbingOrSwinging: boolean;
  bossName: string | null;
  bossHp: number;
  bossMaxHp: number;
  checkpointReached: boolean;
  sectionLabel: string | null;
  toastText: string | null;
}

export interface LevelResult {
  victory: boolean;
  worldId: WorldId;
  levelIndex: number;
  globalIndex: number;
  levelName: string;
  coins: number;
  gems: number;
  stars: number;
  score: number;
  quizzesCorrect: number;
  newAchievements: string[];
}
