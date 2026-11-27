import { audio } from './audio';
import {
  drawExplorerCharacter,
  getCharacterProfile,
  roundRectPath,
} from './characters';
import {
  createRuntimeEnemy,
  drawMonsterPowerEffect,
  drawPremiumWorldBoss,
  drawRedesignedEnemy,
  getEnemyHitbox,
  isEnemyPlant,
  type RuntimeEnemy,
  updateRuntimeEnemy,
} from './enemies';
import type {
  AnimState,
  BossDef,
  BreakableObjDef,
  CharacterId,
  CollectibleDef,
  HazardDef,
  HudSnapshot,
  LevelDef,
  LevelResult,
  MonsterPowerEffect,
  MysteryBoxDef,
  PlatformDef,
  PowerType,
  SectionTheme,
  VineDef,
} from './types';
import {
  drawForegroundFrame,
  drawPlatform,
  drawSceneryProp,
  drawWorldBackground,
  WORLD_THEMES,
} from './worlds';

interface RuntimePlatform extends PlatformDef {
  currX: number;
  currY: number;
  prevX: number;
  prevY: number;
  fallState: 'idle' | 'shaking' | 'falling' | 'respawning';
  fallTimer: number;
}

interface RuntimeCollectible extends CollectibleDef {
  collected: boolean;
  bobOffset: number;
}

interface RuntimeBox extends MysteryBoxDef {
  used: boolean;
  bounceY: number;
  bounceVel: number;
}

interface RuntimeBreakable extends BreakableObjDef {
  broken: boolean;
}

interface RuntimeHazard extends HazardDef {
  currX: number;
  currY: number;
  active: boolean;
  triggered: boolean;
  vy: number;
  angle: number;
  warnTimer: number;
  resetTimer: number;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

interface RuntimeBoss {
  def: BossDef;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  state: 'patrol' | 'windup' | 'attack' | 'recover' | 'defeated';
  stateTimer: number;
  hurtTimer: number;
  defeated: boolean;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onMysteryBoxTrigger: (boxId: string) => void;
  onLevelEnd: (result: LevelResult) => void;
}

export class JungleGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private level: LevelDef;
  private charId: CharacterId;
  private callbacks: EngineCallbacks;
  private sensitivity = 1.0;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private paused = false;
  private finished = false;
  private elapsed = 0;
  private hitstopTimer = 0;
  private shakeTimer = 0;
  private shakeMagnitude = 0;

  private viewW = 960;
  private readonly viewH = 540;
  private camX = 0;

  // Player state
  private px = 80;
  private py = 430;
  private readonly pw = 28;
  private readonly ph = 50;
  private vx = 0;
  private vy = 0;
  private facing: 1 | -1 = 1;
  private grounded = false;
  private onIce = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private doubleJumpAvailable = true;
  private isDoubleJumping = false;
  private landTimer = 0;
  private collectAnimTimer = 0;
  private stepSoundTimer = 0;

  private hp = 3;
  private readonly maxHp = 3;
  private lives = 3;
  private invulnTimer = 0;
  private hurtTimer = 0;

  // Vine / Rope state
  private attachedVine: VineDef | null = null;
  private vineClimbY = 0;
  private swingAngle = 0;
  private swingAngVel = 0;
  private vineCooldown = 0;

  // Progression / Stats
  private spawnX = 80;
  private spawnY = 430;
  private activatedCheckpoints = new Set<string>();
  private currentSectionId: string | null = null;
  private currentSectionLabel: string | null = null;
  private currentSectionTheme: SectionTheme = 'entry';
  private coins = 0;
  private gems = 0;
  private starsCollected = 0;
  private score = 0;
  private quizzesCorrect = 0;

  // Power-ups
  private activePower: PowerType | null = null;
  private powerTimeLeft = 0;
  private powerMaxTime = 1;
  private bankedPower: PowerType | null = null;
  private powerFlashTimer = 0;
  private toastText: string | null = null;
  private toastTimer = 0;

  // Inputs
  private keys = new Set<string>();
  private touchLeft = false;
  private touchRight = false;
  private touchUp = false;
  private touchDown = false;
  private jumpHeld = false;
  private jumpJustPressed = false;
  private climbJustPressed = false;

  // World entities
  private platforms: RuntimePlatform[] = [];
  private breakables: RuntimeBreakable[] = [];
  private collectibles: RuntimeCollectible[] = [];
  private boxes: RuntimeBox[] = [];
  private enemies: RuntimeEnemy[] = [];
  private monsterEffects: MonsterPowerEffect[] = [];
  private hazards: RuntimeHazard[] = [];
  private projectiles: Projectile[] = [];
  private boss: RuntimeBoss | null = null;
  private bossGateUnlocked = true;

  // Pooled particles & ambient
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private ambientMotes: AmbientMote[] = [];

  private hudSyncAccum = 0;

  constructor(
    canvas: HTMLCanvasElement,
    level: LevelDef,
    charId: CharacterId,
    sensitivity: number,
    callbacks: EngineCallbacks
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context unavailable');
    this.ctx = context;
    this.level = level;
    this.charId = charId;
    this.sensitivity = sensitivity;
    this.callbacks = callbacks;

    for (let i = 0; i < 140; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 4,
        color: '#fff',
        alpha: 1,
        life: 0,
        maxLife: 1,
        gravity: 0,
      });
    }

    this.initLevel();
    this.handleResize();
    this.camX = Math.max(
      0,
      Math.min(this.level.width - this.viewW, this.px + this.facing * 75 - this.viewW * 0.36)
    );
  }

  private initLevel() {
    this.px = this.level.spawn.x;
    this.py = this.level.spawn.y;
    this.spawnX = this.level.spawn.x;
    this.spawnY = this.level.spawn.y;

    this.platforms = this.level.platforms.map((p) => ({
      ...p,
      currX: p.x,
      currY: p.y,
      prevX: p.x,
      prevY: p.y,
      fallState: 'idle',
      fallTimer: 0,
    }));

    this.collectibles = this.level.collectibles.map((c, idx) => ({
      ...c,
      collected: false,
      bobOffset: idx * 0.6,
    }));

    this.boxes = this.level.mysteryBoxes.map((b) => ({
      ...b,
      used: false,
      bounceY: 0,
      bounceVel: 0,
    }));

    this.breakables = (this.level.breakables ?? []).map((br) => ({
      ...br,
      broken: false,
    }));

    this.enemies = this.level.enemies.map((e, idx) => createRuntimeEnemy(e, idx));
    this.monsterEffects = [];

    this.hazards = this.level.hazards.map((h) => ({
      ...h,
      currX: h.x,
      currY: h.y,
      active: h.kind === 'spikes' || h.kind === 'water' || h.kind === 'pendulum',
      triggered: false,
      vy: 0,
      angle: 0,
      warnTimer: 0,
      resetTimer: 0,
    }));

    if (this.level.isBossLevel && this.level.boss) {
      this.boss = {
        def: this.level.boss,
        x: this.level.boss.x,
        y: this.level.boss.y,
        vx: -85,
        vy: 0,
        hp: this.level.boss.maxHp,
        maxHp: this.level.boss.maxHp,
        facing: -1,
        state: 'patrol',
        stateTimer: 1.8,
        hurtTimer: 0,
        defeated: false,
      };
      this.bossGateUnlocked = false;
    } else {
      this.boss = null;
      this.bossGateUnlocked = true;
    }

    if (this.level.sections && this.level.sections.length > 0) {
      this.currentSectionId = this.level.sections[0].id;
      this.currentSectionLabel = this.level.sections[0].title;
      this.currentSectionTheme = this.level.sections[0].theme;
    }

    this.ambientMotes = [];
    for (let i = 0; i < 28; i++) {
      this.ambientMotes.push({
        x: Math.random() * 1280,
        y: Math.random() * 540,
        vx:
          this.level.worldId === 4
            ? -90 - Math.random() * 60
            : (Math.random() - 0.5) * 24,
        vy:
          this.level.worldId === 5
            ? 32 + Math.random() * 32
            : this.level.worldId === 1
              ? 18 + Math.random() * 20
              : (Math.random() - 0.5) * 16,
        size: 2.5 + Math.random() * 3.5,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.camX = Math.max(
      0,
      Math.min(this.level.width - this.viewW, this.px + this.facing * 75 - this.viewW * 0.36)
    );
    this.emitHud();
  }

  public start() {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      if (!this.paused && !this.finished) {
        this.update(dt);
      } else {
        this.render();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setPaused(val: boolean) {
    this.paused = val;
    if (!val) {
      this.lastTimestamp = performance.now();
    }
    this.clearInputs();
  }

  public setSensitivity(val: number) {
    this.sensitivity = val;
  }

  public clearInputs() {
    this.keys.clear();
    this.touchLeft = false;
    this.touchRight = false;
    this.touchUp = false;
    this.touchDown = false;
    this.jumpHeld = false;
    this.jumpJustPressed = false;
    this.climbJustPressed = false;
  }

  public handleResize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const cssW = Math.max(320, parent.clientWidth);
    const cssH = Math.max(200, parent.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);

    const aspect = cssW / cssH;
    this.viewW = Math.max(540, Math.min(1800, Math.round(this.viewH * aspect)));
  }

  public onKeyDown(code: string) {
    if (!this.keys.has(code)) {
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        this.jumpJustPressed = true;
        this.jumpHeld = true;
      }
      if (code === 'KeyE' || code === 'ShiftLeft' || code === 'ShiftRight') {
        this.activatePowerAction();
      }
      if (code === 'KeyC' || code === 'ArrowUp' || code === 'KeyW') {
        this.climbJustPressed = true;
      }
    }
    this.keys.add(code);
  }

  public onKeyUp(code: string) {
    this.keys.delete(code);
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      this.jumpHeld = this.keys.has('Space') || this.keys.has('ArrowUp') || this.keys.has('KeyW');
    }
  }

  public setTouchDir(dir: 'left' | 'right' | 'up' | 'down', active: boolean) {
    if (dir === 'left') this.touchLeft = active;
    if (dir === 'right') this.touchRight = active;
    if (dir === 'up') {
      this.touchUp = active;
      if (active) this.climbJustPressed = true;
    }
    if (dir === 'down') this.touchDown = active;
  }

  public setTouchJump(active: boolean) {
    if (active && !this.jumpHeld) {
      this.jumpJustPressed = true;
    }
    this.jumpHeld = active;
  }

  public triggerInteract() {
    this.climbJustPressed = true;
    if (this.attachedVine) {
      this.jumpJustPressed = true;
    }
  }

  public activatePowerAction() {
    if (this.paused || this.finished) return;
    if (this.bankedPower) {
      this.grantPower(this.bankedPower);
      this.bankedPower = null;
      return;
    }
    if (!this.activePower && this.coins >= 10) {
      this.coins -= 10;
      this.grantPower('shield', 8);
      this.showToast('Coin Shield Activated!');
    }
  }

  public applyQuizReward(correct: boolean, awardedPower: PowerType | null) {
    if (correct) {
      this.quizzesCorrect++;
      this.score += 150;
      if (awardedPower) {
        if (this.activePower) {
          this.bankedPower = awardedPower;
          this.showToast(`Power Banked: ${powerLabel(awardedPower)}!`);
        } else {
          this.grantPower(awardedPower);
        }
      }
    }
    this.setPaused(false);
    this.emitHud();
  }

  private grantPower(power: PowerType, overrideDuration?: number) {
    const durations: Record<PowerType, number> = {
      superJump: 12,
      flying: 10,
      shield: 24,
      magnet: 14,
    };
    const dur = overrideDuration ?? durations[power];
    this.activePower = power;
    this.powerTimeLeft = dur;
    this.powerMaxTime = dur;
    this.powerFlashTimer = 0.45;
    audio.playPowerUp();
    this.showToast(`${powerLabel(power)} Active!`);
    this.spawnBurst(this.px, this.py - 25, '#38BDF8', 18);
  }

  private showToast(msg: string) {
    this.toastText = msg;
    this.toastTimer = 2.5;
  }

  private update(dt: number) {
    this.elapsed += dt;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.render();
      return;
    }

    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.landTimer > 0) this.landTimer -= dt;
    if (this.collectAnimTimer > 0) this.collectAnimTimer -= dt;
    if (this.vineCooldown > 0) this.vineCooldown -= dt;
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = null;
    }

    if (this.activePower) {
      this.powerTimeLeft -= dt;
      if (this.powerTimeLeft <= 0) {
        this.activePower = null;
        this.powerTimeLeft = 0;
      }
    }
    if (this.powerFlashTimer > 0) {
      this.powerFlashTimer = Math.max(0, this.powerFlashTimer - dt);
    }

    this.updatePlatforms(dt);
    this.updatePlayer(dt);

    for (const box of this.boxes) {
      if (box.bounceY !== 0 || box.bounceVel !== 0) {
        box.bounceY += box.bounceVel * dt;
        box.bounceVel += 950 * dt;
        if (box.bounceY >= 0) {
          box.bounceY = 0;
          box.bounceVel = 0;
        }
      }
    }

    this.updateCollectibles(dt);
    this.updateEnemies(dt);
    this.updateMonsterEffects(dt);
    this.updateHazards(dt);

    if (this.boss) {
      this.updateBoss(dt);
    }
    this.updateProjectiles(dt);

    this.checkCheckpointsSectionsAndFinish();
    this.updateEffects(dt);

    // Smooth gradual camera tracking with directional look-ahead
    const lookAhead = this.facing * 75;
    const targetCamX = Math.max(
      0,
      Math.min(this.level.width - this.viewW, this.px + lookAhead - this.viewW * 0.36)
    );
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 7.2);

    this.jumpJustPressed = false;
    this.climbJustPressed = false;

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.08) {
      this.hudSyncAccum = 0;
      this.emitHud();
    }

    this.render();
  }

  private updatePlatforms(dt: number) {
    for (const p of this.platforms) {
      p.prevX = p.currX;
      p.prevY = p.currY;

      if (p.kind === 'moving') {
        const speed = p.moveSpeed ?? 2;
        const range = p.moveRange ?? 60;
        const offset = p.moveOffset ?? 0;
        const wave = Math.sin(this.elapsed * speed + offset);
        if (p.moveAxis === 'y') {
          p.currY = p.y + wave * range;
        } else {
          p.currX = p.x + wave * range;
        }
      } else if (p.kind === 'falling') {
        if (p.fallState === 'shaking') {
          p.fallTimer -= dt;
          if (p.fallTimer <= 0) {
            p.fallState = 'falling';
            p.fallTimer = 0.9;
          }
        } else if (p.fallState === 'falling') {
          p.currY += 380 * dt;
          p.fallTimer -= dt;
          if (p.fallTimer <= 0) {
            p.fallState = 'respawning';
            p.fallTimer = 2.6;
          }
        } else if (p.fallState === 'respawning') {
          p.fallTimer -= dt;
          if (p.fallTimer <= 0) {
            p.currY = p.y;
            p.fallState = 'idle';
          }
        }
      }
    }
  }

  private updatePlayer(dt: number) {
    const profile = getCharacterProfile(this.charId);
    const moveLeft = this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.touchLeft;
    const moveRight = this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.touchRight;
    const moveUp = this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.touchUp;
    const moveDown = this.keys.has('ArrowDown') || this.keys.has('KeyS') || this.touchDown;

    if (this.jumpJustPressed) {
      this.jumpBufferTimer = 0.12;
    } else if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
    }

    if (this.attachedVine) {
      const vine = this.attachedVine;
      if (vine.kind === 'climb') {
        this.vx = 0;
        this.vy = 0;
        const climbSpeed = 195;
        if (moveUp) this.vineClimbY -= climbSpeed * dt;
        if (moveDown) this.vineClimbY += climbSpeed * dt;
        this.vineClimbY = Math.max(
          vine.y + 38,
          Math.min(vine.y + vine.length, this.vineClimbY)
        );
        this.px = vine.x;
        this.py = this.vineClimbY;
        if (moveLeft) this.facing = -1;
        if (moveRight) this.facing = 1;

        if (this.jumpBufferTimer > 0) {
          this.attachedVine = null;
          this.vineCooldown = 0.3;
          this.jumpBufferTimer = 0;
          this.vy = -520 * profile.jumpBonus;
          this.vx = (moveLeft ? -1 : moveRight ? 1 : this.facing) * 240;
          this.doubleJumpAvailable = true;
          audio.playJump();
        }
        return;
      } else {
        const drive = (moveRight ? 1 : moveLeft ? -1 : 0) * 3.8;
        const gravTorque = -9.2 * Math.sin(this.swingAngle);
        this.swingAngVel += (gravTorque + drive) * dt;
        this.swingAngVel *= 0.992;
        this.swingAngle = Math.max(-1.05, Math.min(1.05, this.swingAngle + this.swingAngVel * dt));

        const tipX = vine.x + Math.sin(this.swingAngle) * vine.length;
        const tipY = vine.y + Math.cos(this.swingAngle) * vine.length;
        this.px = tipX;
        this.py = tipY + 40;
        this.facing = this.swingAngVel >= 0 ? 1 : -1;

        if (this.jumpBufferTimer > 0) {
          this.attachedVine = null;
          this.vineCooldown = 0.35;
          this.jumpBufferTimer = 0;
          this.vx = Math.cos(this.swingAngle) * this.swingAngVel * vine.length * 0.95 + this.facing * 170;
          this.vy = -520 * profile.jumpBonus;
          this.doubleJumpAvailable = true;
          audio.playJump();
        }
        return;
      }
    }

    if (this.vineCooldown <= 0) {
      for (const v of this.level.vines) {
        const tipY = v.y + v.length;
        const distX = Math.abs(this.px - v.x);
        const withinY = this.py - 25 >= v.y && this.py - 45 <= tipY + 18;
        if (distX < 34 && withinY) {
          if (v.kind === 'swing' && !this.grounded) {
            this.attachedVine = v;
            this.swingAngle = Math.atan2(this.px - v.x, Math.max(40, this.py - 40 - v.y));
            this.swingAngVel = (this.vx / v.length) * 0.95;
            this.isDoubleJumping = false;
            return;
          } else if (v.kind === 'climb' && (moveUp || this.climbJustPressed)) {
            this.attachedVine = v;
            this.vineClimbY = Math.max(v.y + 40, Math.min(tipY, this.py));
            this.isDoubleJumping = false;
            return;
          }
        }
      }
    }

    const maxRunSpeed = 305 * profile.speedBonus * (0.85 + 0.15 * this.sensitivity);
    const inputDir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    if (inputDir !== 0) {
      this.facing = inputDir as 1 | -1;
    }

    if (this.hurtTimer <= 0) {
      const accel = this.grounded ? (this.onIce ? 420 : 2100) : 1450;
      const friction = this.grounded ? (this.onIce ? 210 : 1950) : 450;

      if (inputDir !== 0) {
        const targetVx = inputDir * maxRunSpeed;
        if (this.vx < targetVx) {
          this.vx = Math.min(targetVx, this.vx + accel * dt);
        } else if (this.vx > targetVx) {
          this.vx = Math.max(targetVx, this.vx - accel * dt);
        }
      } else {
        if (this.vx > 0) this.vx = Math.max(0, this.vx - friction * dt);
        if (this.vx < 0) this.vx = Math.min(0, this.vx + friction * dt);
      }
    }

    if (this.grounded && Math.abs(this.vx) > 160) {
      this.stepSoundTimer -= dt;
      if (this.stepSoundTimer <= 0) {
        this.stepSoundTimer = 0.24;
        audio.playStep();
        this.spawnParticle(
          this.px - this.facing * 8,
          this.py - 2,
          -this.facing * 25,
          -15,
          4,
          'rgba(226, 232, 240, 0.5)',
          0.25,
          0
        );
      }
    }

    if (this.grounded) {
      this.coyoteTimer = 0.11;
      this.doubleJumpAvailable = true;
      this.isDoubleJumping = false;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer -= dt;
    }

    const jumpMult =
      profile.jumpBonus * (this.activePower === 'superJump' ? 1.38 : 1.0);

    if (this.jumpBufferTimer > 0) {
      if (this.coyoteTimer > 0) {
        this.vy = -590 * jumpMult;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.isDoubleJumping = false;
        audio.playJump();
        this.spawnBurst(this.px, this.py, '#E2E8F0', 6);
      } else if (this.doubleJumpAvailable) {
        this.vy = -535 * jumpMult;
        this.doubleJumpAvailable = false;
        this.jumpBufferTimer = 0;
        this.isDoubleJumping = true;
        audio.playDoubleJump();
        this.spawnBurst(this.px, this.py - 12, '#FDE047', 10);
      }
    }

    if (this.activePower === 'flying' && (this.jumpHeld || moveUp) && !this.grounded) {
      this.vy = Math.max(-280, this.vy - 2400 * dt);
      if (Math.random() < 0.35) {
        this.spawnParticle(
          this.px - this.facing * 10,
          this.py - 22,
          -this.facing * 45,
          20,
          4,
          '#7DD3FC',
          0.35,
          0
        );
      }
    } else {
      const grav = this.activePower === 'flying' && this.vy > 0 ? 620 : 1480;
      this.vy = Math.min(820, this.vy + grav * dt);
    }

    // Horizontal movement & solid collision (plus active wind currents)
    this.px += this.vx * dt;
    for (const fx of this.monsterEffects) {
      if (
        fx.phase === 'active' &&
        fx.kind === 'windGust' &&
        this.aabbOverlap(this.px - this.pw / 2, this.py - this.ph, this.pw, this.ph, fx.x, fx.y, fx.w, fx.h)
      ) {
        this.px += fx.vx * 0.55 * dt;
      }
    }
    this.px = Math.max(16, Math.min(this.level.width - 16, this.px));

    for (const p of this.platforms) {
      if (p.fallState === 'falling' || p.fallState === 'respawning') continue;
      const isFullBlock = p.kind === 'solid' || p.kind === 'ice';
      if (!isFullBlock || p.h <= 28) continue;

      if (this.aabbOverlap(this.px - this.pw / 2, this.py - this.ph, this.pw, this.ph, p.currX, p.currY + 4, p.w, p.h - 4)) {
        if (this.vx > 0) {
          this.px = p.currX - this.pw / 2;
          this.vx = 0;
        } else if (this.vx < 0) {
          this.px = p.currX + p.w + this.pw / 2;
          this.vx = 0;
        }
      }
    }

    // Vertical movement & platform landing
    const wasGrounded = this.grounded;
    const prevPy = this.py;
    this.py += this.vy * dt;
    this.grounded = false;
    this.onIce = false;

    for (const p of this.platforms) {
      if (p.fallState === 'falling' || p.fallState === 'respawning') continue;

      const withinX = this.px + this.pw / 2 > p.currX + 3 && this.px - this.pw / 2 < p.currX + p.w - 3;
      if (!withinX) continue;

      const oneWay = p.kind === 'bridge' || p.kind === 'moving' || p.kind === 'falling' || p.h <= 28;

      if (this.vy >= 0) {
        if (prevPy <= p.prevY + 12 && this.py >= p.currY) {
          this.py = p.currY;
          this.vy = 0;
          this.grounded = true;
          if (p.kind === 'ice') this.onIce = true;

          this.px += p.currX - p.prevX;

          if (p.kind === 'falling' && p.fallState === 'idle') {
            p.fallState = 'shaking';
            p.fallTimer = 0.48;
          }

          if (!wasGrounded) {
            this.landTimer = 0.14;
            audio.playLand();
            for (let d = -3; d <= 3; d++) {
              if (d === 0) continue;
              this.spawnParticle(
                this.px + d * 4,
                this.py - 2,
                d * 34,
                -18 - Math.abs(d) * 7,
                3.5 + (Math.abs(d) % 2) * 1.5,
                'rgba(226, 232, 240, 0.72)',
                0.28,
                60
              );
            }
          }
        }
      } else if (!oneWay) {
        const playerTop = this.py - this.ph;
        const prevTop = prevPy - this.ph;
        if (prevTop >= p.prevY + p.h - 8 && playerTop <= p.currY + p.h) {
          this.py = p.currY + p.h + this.ph;
          this.vy = 0;
        }
      }
    }

    // Active monster terrain powers (floating rune stones & frost ice patches)
    for (const fx of this.monsterEffects) {
      if (fx.phase !== 'active') continue;
      if (fx.kind === 'runeStone') {
        const withinX = this.px + this.pw / 2 > fx.x + 3 && this.px - this.pw / 2 < fx.x + fx.w - 3;
        if (withinX && this.vy >= 0 && prevPy <= fx.y + 12 && this.py >= fx.y) {
          this.py = fx.y;
          this.vy = 0;
          this.grounded = true;
          this.px += fx.vx * dt;
          if (!wasGrounded) {
            this.landTimer = 0.13;
            audio.playLand();
          }
        }
      } else if (
        fx.kind === 'icePatch' &&
        this.grounded &&
        this.aabbOverlap(this.px - this.pw / 2, this.py - 8, this.pw, 12, fx.x, fx.y - 4, fx.w, fx.h + 8)
      ) {
        this.onIce = true;
      }
    }

    // Mystery Question Box head-bump detection
    const headLeft = this.px - this.pw / 2;
    const headRight = this.px + this.pw / 2;
    const headTop = this.py - this.ph;
    const prevHeadTop = prevPy - this.ph;

    for (const box of this.boxes) {
      const boxW = 38;
      const boxH = 38;
      const horiz = headRight > box.x + 2 && headLeft < box.x + boxW - 2;
      if (!horiz) continue;

      if (this.vy < 0 && prevHeadTop >= box.y + boxH - 12 && headTop <= box.y + boxH) {
        this.py = box.y + boxH + this.ph;
        this.vy = 60;
        if (!box.used) {
          box.used = true;
          box.bounceVel = -260;
          audio.playMysteryBox();
          this.spawnBurst(box.x + 19, box.y + 19, '#FBBF24', 16);
          this.setPaused(true);
          this.callbacks.onMysteryBoxTrigger(box.id);
          return;
        } else {
          box.bounceVel = -140;
          audio.playLand();
        }
      } else if (this.vy >= 0 && prevPy <= box.y + 10 && this.py >= box.y) {
        this.py = box.y;
        this.vy = 0;
        this.grounded = true;
      }
    }

    // Breakable Crates / Urns / Crystal Blocks smash detection
    for (const br of this.breakables) {
      if (br.broken) continue;
      const bw = 34;
      const bh = 34;
      const bx = br.x - bw / 2;
      const by = br.y - bh;
      if (
        this.aabbOverlap(
          this.px - this.pw / 2,
          this.py - this.ph,
          this.pw,
          this.ph,
          bx,
          by,
          bw,
          bh
        )
      ) {
        // Shatter when stomped from above, bumped from below, or dashed into horizontally
        br.broken = true;
        if (this.vy > 0 && prevPy <= by + 16) {
          this.vy = -340;
          this.doubleJumpAvailable = true;
        }
        audio.playStomp();
        const col =
          br.kind === 'crystalBlock'
            ? '#38BDF8'
            : br.kind === 'urn'
              ? '#D97706'
              : '#B45309';
        this.spawnBurst(br.x, br.y - 16, col, 16);

        if (br.reward === 'heart') {
          if (this.hp < this.maxHp) {
            this.hp = Math.min(this.maxHp, this.hp + 1);
            this.addFloatingText(br.x, br.y - 26, '+1 HEART!', '#FB7185');
          } else {
            this.score += 75;
            this.addFloatingText(br.x, br.y - 26, '+75', '#FB7185');
          }
          audio.playPowerUp();
        } else if (br.reward === 'gem') {
          this.gems += 2;
          this.score += 70;
          this.addFloatingText(br.x, br.y - 26, '+2 GEMS!', '#7DD3FC');
          audio.playGem();
        } else {
          this.coins += 5;
          this.score += 50;
          this.addFloatingText(br.x, br.y - 26, '+5 COINS!', '#FDE047');
          audio.playCoin();
        }
      }
    }

    if (this.py > this.viewH + 90) {
      this.handlePitFall();
    }
  }

  private handlePitFall() {
    this.lives--;
    audio.playHurt();
    if (this.lives <= 0) {
      this.triggerEnd(false);
    } else {
      this.hp = this.maxHp;
      this.px = this.spawnX;
      this.py = this.spawnY;
      this.vx = 0;
      this.vy = 0;
      this.invulnTimer = 1.6;
      this.showToast('Respawned at Checkpoint!');
      this.emitHud();
    }
  }

  private updateCollectibles(dt: number) {
    const profile = getCharacterProfile(this.charId);
    const magnetRange =
      (this.activePower === 'magnet' ? 245 : 32) + profile.magnetBonus;

    for (const c of this.collectibles) {
      if (c.collected) continue;
      const dx = this.px - c.x;
      const dy = this.py - 26 - c.y;
      const dist = Math.hypot(dx, dy);

      if (dist < magnetRange && dist > 2) {
        const pullSpeed = this.activePower === 'magnet' ? 420 : 180;
        c.x += (dx / dist) * pullSpeed * dt;
        c.y += (dy / dist) * pullSpeed * dt;
      }

      if (dist < 28) {
        c.collected = true;
        this.collectAnimTimer = 0.16;
        if (c.kind === 'coin') {
          this.coins++;
          this.score += 10;
          audio.playCoin();
          this.spawnBurst(c.x, c.y, '#FBBF24', 7);
          this.addFloatingText(c.x, c.y - 12, '+10', '#FDE047');
        } else if (c.kind === 'gem') {
          this.gems++;
          this.score += 35;
          audio.playGem();
          this.spawnBurst(c.x, c.y, '#38BDF8', 10);
          this.addFloatingText(c.x, c.y - 12, '+35', '#7DD3FC');
        } else if (c.kind === 'relic') {
          this.gems += 3;
          this.coins += 5;
          this.score += 100;
          audio.playGem();
          this.spawnBurst(c.x, c.y, '#F59E0B', 14);
          this.addFloatingText(c.x, c.y - 14, '+100 RELIC!', '#FCD34D');
        } else if (c.kind === 'star') {
          this.starsCollected = Math.min(3, this.starsCollected + 1);
          this.score += 200;
          audio.playStar();
          this.spawnBurst(c.x, c.y, '#FEF08A', 18);
          this.addFloatingText(c.x, c.y - 16, '★ STAR!', '#FEF08A');
        } else if (c.kind === 'chest') {
          this.coins += 8;
          this.gems += 2;
          this.score += 150;
          audio.playStar();
          this.spawnBurst(c.x, c.y, '#FBBF24', 22);
          this.addFloatingText(c.x, c.y - 18, '+150 CHEST!', '#FDE047');
        }
      }
    }
  }

  private updateEnemies(dt: number) {
    let nearFx = 0;
    for (const fx of this.monsterEffects) {
      if (Math.abs(fx.x - this.px) < 440) nearFx++;
    }

    for (const e of this.enemies) {
      if (!e.alive) continue;
      const canSpawnPower = nearFx < 2;
      const prevFxCount = this.monsterEffects.length;
      updateRuntimeEnemy(e, dt, this.elapsed, this.px, this.monsterEffects, canSpawnPower);
      if (this.monsterEffects.length > prevFxCount) {
        nearFx++;
      }

      if (e.dying) continue;

      const box = getEnemyHitbox(e);
      if (
        this.aabbOverlap(
          this.px - this.pw / 2,
          this.py - this.ph,
          this.pw,
          this.ph,
          box.x,
          box.y,
          box.w,
          box.h
        )
      ) {
        const isStomp =
          this.vy > 0 &&
          this.py - 10 <= box.y + box.h * 0.56 &&
          !(isEnemyPlant(e.kind) && e.mouthOpen > 0.5);

        if (isStomp && e.hurtTimer <= 0) {
          e.hp--;
          e.hurtTimer = 0.45;
          this.vy = e.kind === 'miniBoss' ? -490 : -440;
          this.doubleJumpAvailable = true;
          this.hitstopTimer = e.kind === 'miniBoss' ? 0.05 : 0.035;
          audio.playStomp();

          if (e.hp <= 0) {
            e.dying = true;
            e.defeatTimer = 0.42;
            e.hurtTimer = 99;
            const pts =
              e.kind === 'miniBoss' ? 350 : e.maxHp >= 2 ? 120 : 75;
            this.score += pts;
            this.spawnBurst(e.currX, box.y + box.h / 2, '#FB923C', e.kind === 'miniBoss' ? 28 : 14);
            this.addFloatingText(e.currX, box.y - 10, `+${pts}`, '#FDE047');
            if (e.kind === 'miniBoss') {
              this.gems += 5;
              this.coins += 10;
              this.showToast('Mini Boss Defeated! +5 Gems!');
            }
          } else {
            this.triggerShake(0.15, 4);
            this.spawnBurst(e.currX, box.y + 12, '#38BDF8', 10);
            this.addFloatingText(e.currX, box.y - 8, 'HIT!', '#7DD3FC');
          }
        } else if (e.hurtTimer <= 0) {
          this.damagePlayer(e.currX);
        }
      }
    }
  }

  private updateMonsterEffects(dt: number) {
    for (let i = this.monsterEffects.length - 1; i >= 0; i--) {
      const fx = this.monsterEffects[i];
      fx.timer -= dt;

      if (fx.phase === 'warn') {
        if (fx.timer <= 0) {
          if (fx.kind === 'blinkTelegraph') {
            this.spawnBurst(fx.x, fx.y - 24, '#C084FC', 10);
            this.monsterEffects.splice(i, 1);
            continue;
          }
          fx.phase = 'active';
          const durMap: Record<MonsterPowerEffect['kind'], number> = {
            fireWave: 1.45,
            electricZone: 1.95,
            blinkTelegraph: 0.1,
            crystalSpike: 2.15,
            poisonCloud: 2.25,
            icePatch: 3.1,
            windGust: 2.1,
            runeStone: 3.4,
            lavaZone: 2.05,
            magicOrb: 2.1,
          };
          const dur = durMap[fx.kind];
          fx.timer = dur;
          fx.maxTimer = dur;
        }
        continue;
      }

      if (fx.timer <= 0) {
        this.monsterEffects.splice(i, 1);
        continue;
      }

      fx.x += fx.vx * dt;
      fx.y += fx.vy * dt;

      if (fx.kind === 'fireWave') {
        if (
          this.aabbOverlap(
            this.px - this.pw / 2,
            this.py - this.ph,
            this.pw,
            this.ph,
            fx.x - 16,
            fx.y - 26,
            32,
            26
          )
        ) {
          this.damagePlayer(fx.x);
        }
      } else if (
        fx.kind === 'electricZone' ||
        fx.kind === 'crystalSpike' ||
        fx.kind === 'poisonCloud' ||
        fx.kind === 'lavaZone'
      ) {
        if (
          this.aabbOverlap(
            this.px - this.pw / 2 + 3,
            this.py - this.ph + 4,
            this.pw - 6,
            this.ph - 4,
            fx.x + 4,
            fx.y + 4,
            fx.w - 8,
            fx.h - 4
          )
        ) {
          this.damagePlayer(fx.x + fx.w / 2);
        }
      } else if (fx.kind === 'magicOrb') {
        if (Math.hypot(this.px - fx.x, this.py - 25 - fx.y) < 23) {
          this.damagePlayer(fx.x);
          this.monsterEffects.splice(i, 1);
        }
      }
    }
  }

  private updateHazards(dt: number) {
    for (const h of this.hazards) {
      if (h.kind === 'spikes') {
        if (this.aabbOverlap(this.px - this.pw / 2 + 4, this.py - this.ph + 6, this.pw - 8, this.ph - 6, h.x + 4, h.y + 4, h.w - 8, h.h - 4)) {
          this.damagePlayer(h.x + h.w / 2);
        }
      } else if (h.kind === 'water') {
        if (this.aabbOverlap(this.px - this.pw / 2, this.py - 16, this.pw, 16, h.x, h.y + 8, h.w, h.h)) {
          this.spawnBurst(this.px, h.y + 6, '#BAE6FD', 12);
          this.handlePitFall();
          return;
        }
      } else if (h.kind === 'pendulum') {
        const speed = h.speed ?? 2.3;
        h.angle = Math.sin(this.elapsed * speed + h.x * 0.01) * 0.95;
        const bobX = h.x + Math.sin(h.angle) * h.h;
        const bobY = h.y + Math.cos(h.angle) * h.h;
        const r = h.radius ?? 22;
        if (Math.hypot(this.px - bobX, this.py - 25 - bobY) < r + 13) {
          this.damagePlayer(bobX);
        }
      } else if (h.kind === 'fallingRock') {
        if (!h.triggered && h.triggerX !== undefined && this.px >= h.triggerX) {
          h.triggered = true;
          h.warnTimer = 0.55;
        }
        if (h.triggered && !h.active) {
          h.warnTimer -= dt;
          if (h.warnTimer <= 0) {
            h.active = true;
            h.vy = 40;
          }
        }
        if (h.active) {
          h.vy += 980 * dt;
          h.currY += h.vy * dt;
          if (this.aabbOverlap(this.px - this.pw / 2, this.py - this.ph, this.pw, this.ph, h.currX - 16, h.currY, 32, 32)) {
            this.damagePlayer(h.currX);
          }
          if (h.currY > 560) {
            h.active = false;
            h.resetTimer = 2.5;
          }
        } else if (h.triggered && h.resetTimer > 0) {
          h.resetTimer -= dt;
          if (h.resetTimer <= 0) {
            h.currY = h.y;
            h.vy = 0;
            h.warnTimer = 0.5;
          }
        }
      } else if (h.kind === 'boulder') {
        if (!h.triggered && h.triggerX !== undefined && this.px >= h.triggerX) {
          h.triggered = true;
          h.active = true;
          h.currX = h.x - 60;
          this.triggerShake(0.45, 4);
          audio.playBossWarn();
          this.showToast('Watch out! Rolling Boulder!');
        }
        if (h.active) {
          const spd = h.speed ?? 230;
          h.currX += spd * dt;
          h.angle += (spd / (h.radius ?? 46)) * dt;
          if (Math.random() < 0.3) {
            this.spawnParticle(h.currX - 20, h.currY + (h.radius ?? 46) - 4, -40, -30, 5, '#A8A29E', 0.4, 200);
          }
          const r = h.radius ?? 46;
          if (Math.hypot(this.px - h.currX, this.py - 25 - h.currY) < r + 10) {
            this.damagePlayer(h.currX);
          }
          if (h.currX > h.x + 760) {
            h.active = false;
          }
        }
      }
    }
  }

  private updateBoss(dt: number) {
    const b = this.boss;
    if (!b || b.defeated) return;
    if (b.hurtTimer > 0) b.hurtTimer -= dt;

    b.stateTimer -= dt;
    const groundY = b.def.y;

    if (b.state === 'patrol') {
      b.x += b.vx * dt;
      if (b.x <= b.def.arenaMinX + 40) {
        b.x = b.def.arenaMinX + 40;
        b.vx = Math.abs(b.vx);
      } else if (b.x >= b.def.arenaMaxX - 40) {
        b.x = b.def.arenaMaxX - 40;
        b.vx = -Math.abs(b.vx);
      }
      b.facing = this.px < b.x ? -1 : 1;
      if (b.stateTimer <= 0) {
        b.state = 'windup';
        b.stateTimer = 0.85;
        audio.playBossWarn();
      }
    } else if (b.state === 'windup') {
      b.facing = this.px < b.x ? -1 : 1;
      if (b.stateTimer <= 0) {
        b.state = 'attack';
        b.stateTimer = 1.15;
        if (b.def.kind === 'obsidianSentinel' || b.def.kind === 'thornveil' || b.def.kind === 'duneScarab') {
          const dir = this.px < b.x ? -1 : 1;
          this.projectiles.push({
            x: b.x + dir * 32,
            y: b.y - 42,
            vx: dir * (230 + this.level.worldId * 18),
            vy: -30,
            r: 12,
            color: b.def.kind === 'thornveil' ? '#E879F9' : '#F59E0B',
            life: 3.2,
          });
        } else {
          b.vy = -420;
          b.vx = b.facing * (240 + this.level.worldId * 15);
        }
      }
    } else if (b.state === 'attack') {
      if (b.def.kind === 'obsidianSentinel' || b.def.kind === 'thornveil' || b.def.kind === 'duneScarab') {
        b.x += b.facing * 140 * dt;
        b.x = Math.max(b.def.arenaMinX + 40, Math.min(b.def.arenaMaxX - 40, b.x));
      } else {
        b.x += b.vx * dt;
        b.x = Math.max(b.def.arenaMinX + 40, Math.min(b.def.arenaMaxX - 40, b.x));
        b.vy += 1200 * dt;
        b.y += b.vy * dt;
        if (b.y >= groundY) {
          b.y = groundY;
          if (b.vy > 100) {
            this.triggerShake(0.2, 5);
            this.spawnBurst(b.x, groundY, '#A8A29E', 10);
          }
          b.vy = 0;
        }
      }
      if (b.stateTimer <= 0) {
        b.y = groundY;
        b.vy = 0;
        b.state = 'recover';
        b.stateTimer = 1.3;
        b.vx = (this.px < b.x ? -1 : 1) * 80;
      }
    } else if (b.state === 'recover') {
      if (b.stateTimer <= 0) {
        b.state = 'patrol';
        b.stateTimer = 1.7;
      }
    }

    const bw = 76;
    const bh = 78;
    const bx = b.x - bw / 2;
    const by = b.y - bh;

    if (this.aabbOverlap(this.px - this.pw / 2, this.py - this.ph, this.pw, this.ph, bx, by, bw, bh)) {
      if (this.vy > 0 && this.py - 12 <= by + 32 && b.hurtTimer <= 0) {
        b.hp--;
        b.hurtTimer = 0.85;
        this.vy = -510;
        this.doubleJumpAvailable = true;
        this.hitstopTimer = 0.055;
        this.triggerShake(0.22, 6);
        audio.playBossHit();
        this.spawnBurst(b.x, by + 16, '#FDE047', 20);
        this.addFloatingText(b.x, by - 14, '-1 HP!', '#FDE047');

        if (b.hp <= 0) {
          b.defeated = true;
          b.state = 'defeated';
          this.bossGateUnlocked = true;
          this.score += 500;
          this.projectiles = [];
          audio.playVictory();
          this.spawnBurst(b.x, by + 30, '#FBBF24', 36);
          this.showToast(`${b.def.name} Defeated! Enter the Gate!`);
        }
      } else if (b.hurtTimer <= 0) {
        this.damagePlayer(b.x);
      }
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (Math.hypot(this.px - p.x, this.py - 25 - p.y) < p.r + 12) {
        this.damagePlayer(p.x);
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.life <= 0) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  private damagePlayer(sourceX: number) {
    if (this.invulnTimer > 0 || this.finished) return;

    if (this.activePower === 'shield') {
      this.activePower = null;
      this.powerTimeLeft = 0;
      this.invulnTimer = 1.4;
      this.vy = -260;
      this.vx = (this.px < sourceX ? -1 : 1) * 200;
      audio.playShieldBreak();
      this.spawnBurst(this.px, this.py - 25, '#38BDF8', 20);
      this.showToast('Shield Absorbed Hit!');
      this.emitHud();
      return;
    }

    this.hp--;
    this.invulnTimer = 1.45;
    this.hurtTimer = 0.28;
    this.hitstopTimer = 0.04;
    this.triggerShake(0.18, 5);
    this.vy = -340;
    this.vx = (this.px < sourceX ? -1 : 1) * 220;
    this.attachedVine = null;
    audio.playHurt();
    this.spawnBurst(this.px, this.py - 25, '#EF4444', 12);

    if (this.hp <= 0) {
      this.lives--;
      if (this.lives <= 0) {
        this.triggerEnd(false);
      } else {
        this.hp = this.maxHp;
        this.px = this.spawnX;
        this.py = this.spawnY;
        this.vx = 0;
        this.vy = 0;
        this.showToast('Lost a Life! Back to Checkpoint');
      }
    }
    this.emitHud();
  }

  private checkCheckpointsSectionsAndFinish() {
    // Multi-checkpoint support across long adventure
    for (const cp of this.level.checkpoints) {
      if (
        !this.activatedCheckpoints.has(cp.id) &&
        Math.abs(this.px - cp.x) < 42 &&
        Math.abs(this.py - cp.y) < 75
      ) {
        this.activatedCheckpoints.add(cp.id);
        this.spawnX = cp.x;
        this.spawnY = cp.y;
        audio.playCheckpoint();
        this.spawnBurst(cp.x, cp.y - 35, '#22C55E', 18);
        this.showToast('Checkpoint Reached!');
      }
    }

    // Section transition banner & background theme shift
    if (this.level.sections) {
      for (const sec of this.level.sections) {
        if (this.px >= sec.startX && this.px < sec.endX) {
          if (this.currentSectionId !== sec.id) {
            this.currentSectionId = sec.id;
            this.currentSectionLabel = sec.title;
            this.currentSectionTheme = sec.theme;
            this.showToast(sec.title);
          }
          break;
        }
      }
    }

    if (
      this.bossGateUnlocked &&
      Math.abs(this.px - this.level.finishX) < 44 &&
      Math.abs(this.py - this.level.finishY) < 75
    ) {
      this.triggerEnd(true);
    }
  }

  private triggerEnd(victory: boolean) {
    if (this.finished) return;
    this.finished = true;
    this.clearInputs();
    if (victory) {
      audio.playVictory();
      this.score += this.hp * 100 + this.lives * 150;
    } else {
      audio.playDefeat();
    }
    this.emitHud();

    const finalStars = victory ? Math.max(1, this.starsCollected) : 0;

    setTimeout(() => {
      this.callbacks.onLevelEnd({
        victory,
        worldId: this.level.worldId,
        levelIndex: this.level.levelIndex,
        globalIndex: this.level.globalIndex,
        levelName: this.level.name,
        coins: this.coins,
        gems: this.gems,
        stars: finalStars,
        score: this.score,
        quizzesCorrect: this.quizzesCorrect,
        newAchievements: [],
      });
    }, 350);
  }

  private updateEffects(dt: number) {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = p.life / p.maxLife;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    for (const m of this.ambientMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x < -10) m.x = this.viewW + 10;
      if (m.x > this.viewW + 10) m.x = -10;
      if (m.y < -10) m.y = this.viewH + 10;
      if (m.y > this.viewH + 10) m.y = -10;
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    maxLife: number,
    gravity = 320
  ) {
    const slot = this.particles.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.vx = vx;
    slot.vy = vy;
    slot.size = size;
    slot.color = color;
    slot.alpha = 1;
    slot.life = maxLife;
    slot.maxLife = maxLife;
    slot.gravity = gravity;
  }

  private spawnBurst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 60 + Math.random() * 140;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 50,
        3 + Math.random() * 3.5,
        color,
        0.35 + Math.random() * 0.25,
        380
      );
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string) {
    this.floatingTexts.push({ x, y, text, color, life: 0.85 });
  }

  private triggerShake(duration: number, magnitude: number) {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
  }

  private aabbOverlap(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ): boolean {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  private getPlayerAnim(): AnimState {
    if (this.finished) return this.hp > 0 && this.lives > 0 ? 'victory' : 'defeat';
    if (this.hurtTimer > 0) return 'hurt';
    if (this.attachedVine) {
      return this.attachedVine.kind === 'climb' ? 'climb' : 'swing';
    }
    if (this.activePower === 'flying' && !this.grounded && (this.jumpHeld || this.vy < 40)) {
      return 'fly';
    }
    if (!this.grounded) {
      if (this.isDoubleJumping && this.vy < 120) return 'doubleJump';
      return this.vy < 0 ? 'jump' : 'fall';
    }
    if (this.landTimer > 0) return 'land';
    if (this.collectAnimTimer > 0) return 'collect';
    const absVx = Math.abs(this.vx);
    if (absVx > 175) return 'run';
    if (absVx > 18) return 'walk';
    return 'idle';
  }

  private emitHud() {
    let nearVine = false;
    for (const v of this.level.vines) {
      if (Math.abs(this.px - v.x) < 42 && this.py >= v.y && this.py <= v.y + v.length + 30) {
        nearVine = true;
        break;
      }
    }

    const progressPct = Math.max(
      0,
      Math.min(100, Math.round((this.px / Math.max(1, this.level.finishX)) * 100))
    );

    this.callbacks.onHudUpdate({
      hp: this.hp,
      maxHp: this.maxHp,
      lives: this.lives,
      coins: this.coins,
      gems: this.gems,
      starsCollected: this.starsCollected,
      score: this.score,
      progressPct,
      activePower: this.activePower,
      powerTimeLeft: this.powerTimeLeft,
      powerMaxTime: this.powerMaxTime,
      bankedPower: this.bankedPower,
      nearVine,
      isClimbingOrSwinging: Boolean(this.attachedVine),
      bossName: this.boss ? this.boss.def.name : null,
      bossHp: this.boss ? this.boss.hp : 0,
      bossMaxHp: this.boss ? this.boss.maxHp : 1,
      checkpointReached: this.activatedCheckpoints.size > 0,
      sectionLabel: this.currentSectionLabel,
      toastText: this.toastText,
    });
  }

  // ==================== RENDERING ====================
  private render() {
    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;

    ctx.save();
    ctx.scale(cw / this.viewW, ch / this.viewH);

    let sx = 0;
    let sy = 0;
    if (this.shakeTimer > 0) {
      sx = (Math.random() - 0.5) * this.shakeMagnitude * 2;
      sy = (Math.random() - 0.5) * this.shakeMagnitude * 2;
    }

    // 1. Multi-layer Parallax World Background (section-aware)
    drawWorldBackground(
      ctx,
      this.level.worldId,
      this.camX,
      this.viewW,
      this.viewH,
      this.elapsed,
      this.currentSectionTheme
    );

    this.drawAmbientMotes(ctx);

    ctx.save();
    ctx.translate(-this.camX + sx, sy);

    // 2. Water / Quicksand Hazards
    for (const h of this.hazards) {
      if (h.kind === 'water') {
        if (h.x + h.w < this.camX - 40 || h.x > this.camX + this.viewW + 40) continue;
        this.drawWater(ctx, h);
      }
    }

    // 3. In-world Scenery Props (trees, ferns, rocks, ruin pillars, cave arches)
    if (this.level.scenery) {
      for (const prop of this.level.scenery) {
        if (prop.x < this.camX - 140 || prop.x > this.camX + this.viewW + 140) continue;
        drawSceneryProp(ctx, prop, this.elapsed);
      }
    }

    // 4. Vines
    for (const v of this.level.vines) {
      if (v.x < this.camX - 120 || v.x > this.camX + this.viewW + 120) continue;
      this.drawVine(ctx, v);
    }

    // 5. Platforms
    for (const p of this.platforms) {
      if (p.fallState === 'respawning') continue;
      if (p.currX + p.w < this.camX - 40 || p.currX > this.camX + this.viewW + 40) continue;
      const shake = p.fallState === 'shaking' ? Math.sin(this.elapsed * 55) * 3 : 0;
      drawPlatform(ctx, p, this.level.worldId, p.currX, p.currY, shake, this.elapsed);
    }

    // 6. Checkpoints & Finish Temple Gate
    for (const cp of this.level.checkpoints) {
      if (cp.x < this.camX - 60 || cp.x > this.camX + this.viewW + 60) continue;
      this.drawCheckpoint(ctx, cp.x, cp.y, this.activatedCheckpoints.has(cp.id));
    }
    this.drawFinishGate(ctx, this.level.finishX, this.level.finishY);

    // 7. Mystery Question Boxes & Breakable Objects
    for (const box of this.boxes) {
      if (box.x < this.camX - 60 || box.x > this.camX + this.viewW + 60) continue;
      this.drawMysteryBox(ctx, box);
    }
    for (const br of this.breakables) {
      if (br.broken) continue;
      if (br.x < this.camX - 60 || br.x > this.camX + this.viewW + 60) continue;
      this.drawBreakable(ctx, br);
    }

    // 8. Collectibles
    for (const c of this.collectibles) {
      if (c.collected) continue;
      if (c.x < this.camX - 50 || c.x > this.camX + this.viewW + 50) continue;
      this.drawCollectible(ctx, c);
    }

    // 9. Solid Hazards
    for (const h of this.hazards) {
      if (h.kind === 'water') continue;
      if (h.currX + h.w < this.camX - 180 || h.currX - h.w > this.camX + this.viewW + 180) continue;
      this.drawHazard(ctx, h);
    }

    // 10. Monster Special Abilities & Redesigned Fantasy Monsters
    for (const fx of this.monsterEffects) {
      if (fx.x + fx.w < this.camX - 120 || fx.x - fx.w > this.camX + this.viewW + 120) continue;
      drawMonsterPowerEffect(ctx, fx, this.elapsed);
    }

    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.currX < this.camX - 90 || e.currX > this.camX + this.viewW + 90) continue;
      drawRedesignedEnemy(ctx, e, this.elapsed);
    }

    // 11. World Boss & Projectiles
    if (this.boss && !this.boss.defeated) {
      drawPremiumWorldBoss(
        ctx,
        this.boss.def.kind,
        this.boss.x,
        this.boss.y,
        this.boss.facing,
        this.boss.state,
        this.boss.hurtTimer,
        this.elapsed
      );
    }
    for (const pr of this.projectiles) {
      ctx.save();
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 12. Main Hero Character
    drawExplorerCharacter(ctx, {
      charId: this.charId,
      x: this.px,
      y: this.py,
      facing: this.facing,
      anim: this.getPlayerAnim(),
      time: this.elapsed,
      activePower: this.activePower,
      invulnerable: this.invulnTimer > 0,
      swingAngle: this.swingAngle,
      powerFlash: this.powerFlashTimer,
    });

    // 13. Particles & Floating Score Popups
    for (const p of this.particles) {
      if (!p.active) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.font = '700 15px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life * 1.4);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore(); // end camera space

    // 14. Foreground Framing Foliage Silhouettes
    drawForegroundFrame(ctx, this.level.worldId, this.camX, this.viewW, this.viewH);

    ctx.restore();
  }

  private drawAmbientMotes(ctx: CanvasRenderingContext2D) {
    const kind = WORLD_THEMES[this.level.worldId].ambientKind;
    ctx.save();
    for (const m of this.ambientMotes) {
      if (kind === 'leaves') {
        ctx.fillStyle = 'rgba(134, 239, 172, 0.55)';
        ctx.beginPath();
        ctx.ellipse(m.x, m.y, m.size + 1.5, m.size * 0.55, this.elapsed + m.phase, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'snow') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'sand') {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
        ctx.fillRect(m.x, m.y, m.size * 3.5, 2);
      } else if (kind === 'crystals' || kind === 'fireflies') {
        const pulse = 0.4 + 0.55 * Math.sin(this.elapsed * 4 + m.phase);
        ctx.fillStyle =
          kind === 'crystals'
            ? `rgba(103, 232, 249, ${pulse})`
            : `rgba(232, 121, 249, ${pulse})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(254, 243, 199, 0.35)';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawWater(ctx: CanvasRenderingContext2D, h: HazardDef) {
    const theme = WORLD_THEMES[this.level.worldId];
    ctx.save();
    const waterGrad = ctx.createLinearGradient(h.x, h.y, h.x, h.y + h.h);
    waterGrad.addColorStop(0, theme.waterColor);
    waterGrad.addColorStop(1, 'rgba(15, 23, 42, 0.85)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(h.x, h.y, h.w, h.h);

    // Subsurface light reflections
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    for (let rx = h.x + 16; rx < h.x + h.w - 20; rx += 46) {
      const shimmer = Math.sin(this.elapsed * 3.5 + rx * 0.05) * 6;
      ctx.fillRect(rx + shimmer, h.y + 10, 18, 3);
      ctx.fillRect(rx - shimmer * 0.6 + 6, h.y + 22, 12, 2);
    }

    // Animated wave crest & foam line
    ctx.strokeStyle = theme.waterSurface;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let wx = h.x; wx <= h.x + h.w; wx += 14) {
      const wy = h.y + Math.sin(wx * 0.08 + this.elapsed * 5.2) * 3.2;
      if (wx === h.x) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawVine(ctx: CanvasRenderingContext2D, v: VineDef) {
    ctx.save();
    const angle =
      this.attachedVine?.id === v.id
        ? this.swingAngle
        : v.kind === 'swing'
          ? Math.sin(this.elapsed * 1.8 + v.x * 0.01) * 0.08
          : 0;
    const endX = v.x + Math.sin(angle) * v.length;
    const endY = v.y + Math.cos(angle) * v.length;

    ctx.strokeStyle = v.kind === 'swing' ? '#15803D' : '#65A30D';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(v.x, v.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.fillStyle = '#4ADE80';
    for (let t = 0.2; t <= 0.9; t += 0.22) {
      const lx = v.x + (endX - v.x) * t;
      const ly = v.y + (endY - v.y) * t;
      ctx.beginPath();
      ctx.ellipse(lx + (t % 0.44 < 0.22 ? 7 : -7), ly, 7, 3.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (v.kind === 'swing') {
      ctx.fillStyle = '#FBBF24';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(endX, endY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMysteryBox(ctx: CanvasRenderingContext2D, box: RuntimeBox) {
    const bob = box.used ? 0 : Math.sin(this.elapsed * 3.5 + box.x * 0.02) * 3;
    const bx = box.x;
    const by = box.y + box.bounceY + bob;

    ctx.save();
    if (!box.used) {
      const pulse = 0.55 + 0.35 * Math.sin(this.elapsed * 4.8 + box.x * 0.02);
      const aura = ctx.createRadialGradient(bx + 19, by + 19, 6, bx + 19, by + 19, 34);
      aura.addColorStop(0, `rgba(254, 240, 138, ${0.42 * pulse})`);
      aura.addColorStop(0.65, `rgba(251, 191, 36, ${0.22 * pulse})`);
      aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(bx + 19, by + 19, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer frame gradient
    const frameGrad = ctx.createLinearGradient(bx, by, bx, by + 38);
    if (box.used) {
      frameGrad.addColorStop(0, '#64748B');
      frameGrad.addColorStop(1, '#334155');
    } else {
      frameGrad.addColorStop(0, '#F59E0B');
      frameGrad.addColorStop(1, '#B45309');
    }
    ctx.fillStyle = frameGrad;
    ctx.strokeStyle = box.used ? '#1E293B' : '#451A03';
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, bx, by, 38, 38, 8);
    ctx.fill();
    ctx.stroke();

    // Inner beveled plate
    const innerGrad = ctx.createLinearGradient(bx + 4, by + 4, bx + 4, by + 34);
    if (box.used) {
      innerGrad.addColorStop(0, '#475569');
      innerGrad.addColorStop(1, '#334155');
    } else {
      innerGrad.addColorStop(0, '#FDE047');
      innerGrad.addColorStop(0.5, '#FBBF24');
      innerGrad.addColorStop(1, '#D97706');
    }
    ctx.fillStyle = innerGrad;
    roundRectPath(ctx, bx + 4, by + 4, 30, 30, 5);
    ctx.fill();

    // Top specular highlight bar
    ctx.fillStyle = box.used ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.45)';
    roundRectPath(ctx, bx + 6, by + 5.5, 26, 4, 2);
    ctx.fill();

    // Corner brass rivets
    ctx.fillStyle = box.used ? '#94A3B8' : '#78350F';
    for (const [rx, ry] of [
      [bx + 7.5, by + 7.5],
      [bx + 30.5, by + 7.5],
      [bx + 7.5, by + 30.5],
      [bx + 30.5, by + 30.5],
    ]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '700 22px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = box.used ? '#CBD5E1' : '#78350F';
    ctx.fillText(box.used ? '✓' : '?', bx + 19.6, by + 21);
    if (!box.used) {
      ctx.fillStyle = '#FEFCE8';
      ctx.fillText('?', bx + 18.6, by + 19.5);
    }
    ctx.restore();
  }

  private drawCollectible(ctx: CanvasRenderingContext2D, c: RuntimeCollectible) {
    const bob = Math.sin(this.elapsed * 4.2 + c.bobOffset) * 4;
    const cx = c.x;
    const cy = c.y + bob;

    ctx.save();
    if (c.kind === 'coin') {
      const spinW = 0.58 + 0.42 * Math.abs(Math.cos(this.elapsed * 4.2 + c.bobOffset));
      const coinGrad = ctx.createLinearGradient(cx - 10, cy - 12, cx + 10, cy + 12);
      coinGrad.addColorStop(0, '#FEF08A');
      coinGrad.addColorStop(0.45, '#FBBF24');
      coinGrad.addColorStop(1, '#D97706');

      ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = coinGrad;
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 11.5 * spinW, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(180, 83, 9, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7.5 * spinW, 8.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.ellipse(cx - 1.8 * spinW, cy - 3, 3.2 * spinW, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.kind === 'gem') {
      const colorMap = {
        ruby: ['#EF4444', '#FCA5A5', '#991B1B', 'rgba(239,68,68,0.3)'],
        sapphire: ['#3B82F6', '#93C5FD', '#1E40AF', 'rgba(56,189,248,0.3)'],
        emerald: ['#10B981', '#6EE7B7', '#065F46', 'rgba(16,185,129,0.3)'],
      };
      const [main, hi, dark, glowCol] = colorMap[c.gemColor ?? 'ruby'];
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();

      const gemGrad = ctx.createLinearGradient(cx - 10, cy - 13, cx + 10, cy + 12);
      gemGrad.addColorStop(0, hi);
      gemGrad.addColorStop(0.5, main);
      gemGrad.addColorStop(1, dark);
      ctx.fillStyle = gemGrad;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 13);
      ctx.lineTo(cx + 11.5, cy - 3);
      ctx.lineTo(cx + 7.5, cy + 12);
      ctx.lineTo(cx - 7.5, cy + 12);
      ctx.lineTo(cx - 11.5, cy - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hi;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 11);
      ctx.lineTo(cx + 5, cy - 3);
      ctx.lineTo(cx, cy + 4);
      ctx.lineTo(cx - 5, cy - 3);
      ctx.closePath();
      ctx.fill();

      // Glint spark
      if (Math.sin(this.elapsed * 5 + c.bobOffset) > 0.2) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx + 5, cy - 7, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (c.kind === 'relic') {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.beginPath();
      ctx.arc(cx, cy, 19, 0, Math.PI * 2);
      ctx.fill();

      const crownGrad = ctx.createLinearGradient(cx, cy - 12, cx, cy + 10);
      crownGrad.addColorStop(0, '#FDE047');
      crownGrad.addColorStop(1, '#D97706');
      ctx.fillStyle = crownGrad;
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy + 9);
      ctx.lineTo(cx - 14, cy - 6);
      ctx.lineTo(cx - 6, cy - 1);
      ctx.lineTo(cx, cy - 12);
      ctx.lineTo(cx + 6, cy - 1);
      ctx.lineTo(cx + 14, cy - 6);
      ctx.lineTo(cx + 12, cy + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.kind === 'star') {
      const pulse = 0.8 + 0.2 * Math.sin(this.elapsed * 5 + c.bobOffset);
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 24 * pulse);
      aura.addColorStop(0, 'rgba(254, 249, 195, 0.72)');
      aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 24 * pulse, 0, Math.PI * 2);
      ctx.fill();

      const starGrad = ctx.createLinearGradient(cx, cy - 15, cx, cy + 15);
      starGrad.addColorStop(0, '#FEF08A');
      starGrad.addColorStop(0.5, '#FACC15');
      starGrad.addColorStop(1, '#D97706');
      ctx.fillStyle = starGrad;
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 15.5 : 7.2;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const sx = cx + Math.cos(a) * r;
        const sy = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (c.kind === 'chest') {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
      ctx.beginPath();
      ctx.arc(cx, cy, 25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = '#291509';
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, cx - 17, cy - 12, 34, 24, 5);
      ctx.fill();
      ctx.stroke();

      const lidGrad = ctx.createLinearGradient(cx, cy - 14, cx, cy - 3);
      lidGrad.addColorStop(0, '#D97706');
      lidGrad.addColorStop(1, '#92400E');
      ctx.fillStyle = lidGrad;
      roundRectPath(ctx, cx - 17, cy - 14, 34, 11, 4);
      ctx.fill();
      ctx.stroke();

      // Gold trim straps & lock clasp
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(cx - 11, cy - 14, 4, 26);
      ctx.fillRect(cx + 7, cy - 14, 4, 26);
      roundRectPath(ctx, cx - 4, cy - 6, 8, 9, 2);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(cx - 2, cy - 4, 4, 3);
    }
    ctx.restore();
  }

  private drawBreakable(ctx: CanvasRenderingContext2D, br: RuntimeBreakable) {
    ctx.save();
    const x = br.x;
    const y = br.y;
    if (br.kind === 'crate') {
      const crateGrad = ctx.createLinearGradient(x, y - 34, x, y);
      crateGrad.addColorStop(0, '#B45309');
      crateGrad.addColorStop(1, '#78350F');
      ctx.fillStyle = crateGrad;
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, x - 17, y - 34, 34, 34, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#D97706';
      roundRectPath(ctx, x - 13, y - 30, 26, 26, 3);
      ctx.fill();

      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 29);
      ctx.lineTo(x + 12, y - 5);
      ctx.moveTo(x + 12, y - 29);
      ctx.lineTo(x - 12, y - 5);
      ctx.stroke();

      // Brass corner pins
      ctx.fillStyle = '#FDE047';
      for (const [nx, ny] of [
        [x - 14, y - 31],
        [x + 14, y - 31],
        [x - 14, y - 3],
        [x + 14, y - 3],
      ]) {
        ctx.beginPath();
        ctx.arc(nx, ny, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (br.kind === 'urn') {
      const urnGrad = ctx.createLinearGradient(x - 12, y - 30, x + 12, y);
      urnGrad.addColorStop(0, '#F59E0B');
      urnGrad.addColorStop(0.55, '#D97706');
      urnGrad.addColorStop(1, '#92400E');
      ctx.fillStyle = urnGrad;
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(x, y - 14, 14, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Decorative painted clay band
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 14);
      ctx.lineTo(x + 12, y - 14);
      ctx.stroke();

      ctx.fillStyle = '#FBBF24';
      roundRectPath(ctx, x - 9, y - 34, 18, 8, 3);
      ctx.fill();
      ctx.stroke();
    } else {
      const crysGrad = ctx.createLinearGradient(x - 17, y - 34, x + 17, y);
      crysGrad.addColorStop(0, '#38BDF8');
      crysGrad.addColorStop(1, '#0369A1');
      ctx.fillStyle = crysGrad;
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, x - 17, y - 34, 34, 34, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 26);
      ctx.lineTo(x + 6, y - 28);
      ctx.lineTo(x + 10, y - 10);
      ctx.lineTo(x - 8, y - 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawHazard(ctx: CanvasRenderingContext2D, h: RuntimeHazard) {
    ctx.save();
    if (h.kind === 'spikes') {
      const count = 3;
      const sw = h.w / count;
      const spikeGrad = ctx.createLinearGradient(h.x, h.y, h.x, h.y + h.h);
      if (this.level.worldId === 5) {
        spikeGrad.addColorStop(0, '#E0F2FE');
        spikeGrad.addColorStop(1, '#0284C7');
      } else {
        spikeGrad.addColorStop(0, '#F1F5F9');
        spikeGrad.addColorStop(1, '#475569');
      }
      ctx.fillStyle = spikeGrad;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2;
      for (let i = 0; i < count; i++) {
        const sx = h.x + i * sw;
        ctx.beginPath();
        ctx.moveTo(sx, h.y + h.h);
        ctx.lineTo(sx + sw / 2, h.y);
        ctx.lineTo(sx + sw, h.y + h.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Highlight facet
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.beginPath();
        ctx.moveTo(sx + 2, h.y + h.h);
        ctx.lineTo(sx + sw / 2, h.y + 2);
        ctx.lineTo(sx + sw / 2, h.y + h.h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = spikeGrad;
      }
    } else if (h.kind === 'pendulum') {
      const bobX = h.x + Math.sin(h.angle) * h.h;
      const bobY = h.y + Math.cos(h.angle) * h.h;
      const r = h.radius ?? 22;
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();

      const bobGrad = ctx.createRadialGradient(bobX - r * 0.3, bobY - r * 0.3, 2, bobX, bobY, r);
      bobGrad.addColorStop(0, '#94A3B8');
      bobGrad.addColorStop(0.55, '#475569');
      bobGrad.addColorStop(1, '#1E293B');
      ctx.fillStyle = bobGrad;
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bobX, bobY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(bobX, bobY, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (h.kind === 'fallingRock') {
      if (h.triggered && !h.active && h.warnTimer > 0) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.font = '700 20px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', h.currX, h.y + 52);
      }
      if (h.active || (h.triggered && h.warnTimer > 0)) {
        const jiggle = !h.active ? Math.sin(this.elapsed * 45) * 3 : 0;
        const rockGrad = ctx.createLinearGradient(h.currX - 14, h.currY, h.currX + 14, h.currY + 34);
        if (this.level.worldId === 5) {
          rockGrad.addColorStop(0, '#BAE6FD');
          rockGrad.addColorStop(1, '#0284C7');
        } else {
          rockGrad.addColorStop(0, '#A8A29E');
          rockGrad.addColorStop(1, '#44403C');
        }
        ctx.fillStyle = rockGrad;
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(h.currX - 14 + jiggle, h.currY);
        ctx.lineTo(h.currX + 14 + jiggle, h.currY);
        ctx.lineTo(h.currX + jiggle, h.currY + 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (h.kind === 'boulder' && h.active) {
      const r = h.radius ?? 46;
      ctx.translate(h.currX, h.currY);
      ctx.rotate(h.angle);
      const bGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 4, 0, 0, r);
      bGrad.addColorStop(0, '#A67C52');
      bGrad.addColorStop(0.55, '#785A3C');
      bGrad.addColorStop(1, '#3E2B19');
      ctx.fillStyle = bGrad;
      ctx.strokeStyle = '#291D12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#573F28';
      ctx.beginPath();
      ctx.arc(-14, -12, 12, 0, Math.PI * 2);
      ctx.arc(16, 10, 10, 0, Math.PI * 2);
      ctx.arc(-8, 18, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.arc(-r * 0.32, -r * 0.32, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawCheckpoint(ctx: CanvasRenderingContext2D, x: number, y: number, active: boolean) {
    ctx.save();
    ctx.fillStyle = '#57534E';
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 2;
    roundRectPath(ctx, x - 9, y - 10, 18, 10, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78350F';
    ctx.fillRect(x - 3, y - 58, 6, 48);

    const wave = active ? Math.sin(this.elapsed * 6) * 2.5 : 0;
    ctx.fillStyle = active ? '#22C55E' : '#94A3B8';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 3, y - 58);
    ctx.quadraticCurveTo(x + 20, y - 50 + wave, x + 36, y - 44 + wave);
    ctx.lineTo(x + 3, y - 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (active) {
      ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y - 58, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = active ? '#FDE047' : '#CBD5E1';
    ctx.beginPath();
    ctx.arc(x, y - 58, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawFinishGate(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save();
    const stoneGrad = ctx.createLinearGradient(x - 36, y - 92, x + 36, y);
    stoneGrad.addColorStop(0, '#64748B');
    stoneGrad.addColorStop(1, '#334155');
    ctx.fillStyle = stoneGrad;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, x - 36, y - 92, 72, 92, 30);
    ctx.fill();
    ctx.stroke();

    const unlocked = this.bossGateUnlocked;
    const pulse = 0.72 + 0.28 * Math.sin(this.elapsed * 4.5);
    const portalGrad = ctx.createRadialGradient(x, y - 40, 4, x, y - 40, 38);
    if (unlocked) {
      portalGrad.addColorStop(0, '#FEF08A');
      portalGrad.addColorStop(0.5, `rgba(16, 185, 129, ${0.9 * pulse})`);
      portalGrad.addColorStop(1, '#064E3B');
    } else {
      portalGrad.addColorStop(0, '#64748B');
      portalGrad.addColorStop(1, '#1E293B');
    }
    ctx.fillStyle = portalGrad;
    roundRectPath(ctx, x - 23, y - 76, 46, 76, 22);
    ctx.fill();

    // Twin temple torches on gate pillars
    if (unlocked) {
      for (const tx of [x - 32, x + 32]) {
        const flick = Math.sin(this.elapsed * 18 + tx) * 2;
        ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
        ctx.beginPath();
        ctx.arc(tx, y - 56, 13 + flick, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(tx, y - 56, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = unlocked ? '#FBBF24' : '#94A3B8';
    ctx.beginPath();
    ctx.arc(x, y - 84, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function powerLabel(p: PowerType): string {
  switch (p) {
    case 'superJump':
      return 'Super Jump';
    case 'flying':
      return 'Flying Wings';
    case 'shield':
      return 'Energy Shield';
    case 'magnet':
      return 'Gem Magnet';
  }
}
