import type { GameSettings, WorldId } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private currentWorld: WorldId | 'menu' = 'menu';
  private settings: GameSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.45,
    sfxVolume: 0.75,
    controlSensitivity: 1.0,
    fullscreen: false,
  };

  public applySettings(settings: GameSettings) {
    this.settings = { ...settings };
    if (!this.settings.musicEnabled) {
      this.stopMusic();
    } else if (this.ctx && this.musicTimer === null) {
      this.startMusic(this.currentWorld);
    }
  }

  public unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.25,
    slideTo?: number,
    delay = 0
  ) {
    if (!this.settings.sfxEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const finalVol = Math.max(0.001, Math.min(0.6, volume * this.settings.sfxVolume));

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(finalVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playMusicNote(freq: number, duration: number, type: OscillatorType, vol: number) {
    if (!this.settings.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const v = Math.max(0.001, vol * this.settings.musicVolume * 0.22);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(v, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public startMusic(mode: WorldId | 'menu') {
    this.currentWorld = mode;
    this.stopMusic();
    if (!this.settings.musicEnabled) return;
    this.unlock();

    // Cheerful adventure pentatonic/modal melodies per world
    const melodies: Record<WorldId | 'menu', number[]> = {
      menu: [392, 440, 493.88, 587.33, 659.25, 587.33, 493.88, 440, 392, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440],
      1: [392, 493.88, 587.33, 659.25, 587.33, 493.88, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88, 440, 392, 440],
      2: [329.63, 392, 440, 493.88, 440, 392, 349.23, 329.63, 293.66, 329.63, 392, 493.88, 440, 392, 329.63, 293.66],
      3: [440, 523.25, 659.25, 783.99, 659.25, 523.25, 493.88, 659.25, 587.33, 523.25, 440, 392, 440, 523.25, 659.25, 523.25],
      4: [293.66, 349.23, 369.99, 440, 466.16, 440, 369.99, 349.23, 293.66, 440, 466.16, 587.33, 466.16, 440, 369.99, 349.23],
      5: [523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88],
      6: [440, 554.37, 659.25, 830.61, 880, 830.61, 659.25, 554.37, 493.88, 659.25, 739.99, 880, 739.99, 659.25, 554.37, 493.88],
    };

    const bassLines: Record<WorldId | 'menu', number[]> = {
      menu: [196, 196, 220, 220, 246.94, 246.94, 196, 196],
      1: [196, 196, 261.63, 261.63, 220, 220, 196, 196],
      2: [164.81, 164.81, 196, 196, 174.61, 174.61, 146.83, 146.83],
      3: [220, 220, 261.63, 261.63, 196, 196, 220, 220],
      4: [146.83, 146.83, 185, 185, 174.61, 174.61, 146.83, 146.83],
      5: [261.63, 261.63, 329.63, 329.63, 293.66, 293.66, 261.63, 261.63],
      6: [220, 220, 277.18, 277.18, 246.94, 246.94, 220, 220],
    };

    const tempoMs = mode === 'menu' ? 280 : mode === 4 || mode === 2 ? 250 : 230;
    this.musicStep = 0;

    this.musicTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled) return;
      const mel = melodies[this.currentWorld];
      const bass = bassLines[this.currentWorld];
      const mNote = mel[this.musicStep % mel.length];
      const bNote = bass[Math.floor(this.musicStep / 2) % bass.length];
      this.playMusicNote(mNote, 0.22, mode === 3 || mode === 5 ? 'triangle' : 'sine', 0.55);
      if (this.musicStep % 2 === 0) {
        this.playMusicNote(bNote, 0.34, 'triangle', 0.45);
      }
      this.musicStep++;
    }, tempoMs);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playClick() {
    this.playTone(620, 0.06, 'triangle', 0.22, 780);
  }

  public playJump() {
    this.playTone(260, 0.14, 'triangle', 0.32, 540);
  }

  public playDoubleJump() {
    this.playTone(420, 0.16, 'sine', 0.32, 780);
    this.playTone(640, 0.12, 'triangle', 0.2, 920, 0.04);
  }

  public playLand() {
    this.playTone(125, 0.07, 'sine', 0.18, 70);
  }

  public playStep() {
    this.playTone(150, 0.035, 'triangle', 0.09, 100);
  }

  public playCoin() {
    this.playTone(987.77, 0.08, 'sine', 0.26);
    this.playTone(1318.51, 0.15, 'sine', 0.28, undefined, 0.06);
  }

  public playGem() {
    this.playTone(783.99, 0.08, 'triangle', 0.28);
    this.playTone(1046.5, 0.1, 'triangle', 0.28, undefined, 0.06);
    this.playTone(1567.98, 0.18, 'sine', 0.3, undefined, 0.12);
  }

  public playStar() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.3, undefined, idx * 0.06);
    });
  }

  public playMysteryBox() {
    this.playTone(440, 0.09, 'square', 0.2, 660);
    this.playTone(660, 0.12, 'triangle', 0.28, 880, 0.07);
    this.playTone(880, 0.18, 'sine', 0.3, undefined, 0.15);
  }

  public playQuizCorrect() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this.playTone(n, 0.22, 'triangle', 0.32, undefined, i * 0.08);
    });
  }

  public playQuizWrong() {
    this.playTone(260, 0.16, 'sawtooth', 0.2, 210);
    this.playTone(200, 0.24, 'sawtooth', 0.2, 140, 0.14);
  }

  public playPowerUp() {
    [440, 554.37, 659.25, 880, 1108.73].forEach((n, i) => {
      this.playTone(n, 0.15, 'sine', 0.28, undefined, i * 0.05);
    });
  }

  public playStomp() {
    this.playTone(220, 0.11, 'square', 0.25, 440);
  }

  public playHurt() {
    this.playTone(240, 0.16, 'sawtooth', 0.28, 95);
  }

  public playShieldBreak() {
    this.playTone(620, 0.12, 'triangle', 0.26, 220);
    this.playTone(440, 0.14, 'sine', 0.22, 160, 0.06);
  }

  public playCheckpoint() {
    this.playTone(587.33, 0.12, 'triangle', 0.28);
    this.playTone(880, 0.2, 'triangle', 0.3, undefined, 0.09);
  }

  public playBossWarn() {
    this.playTone(170, 0.22, 'sawtooth', 0.24, 130);
    this.playTone(170, 0.22, 'sawtooth', 0.24, 130, 0.25);
  }

  public playBossHit() {
    this.playTone(160, 0.16, 'square', 0.3, 320);
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.1, 0.2, 0.3, 0.44, 0.56];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.45 : 0.14, 'triangle', 0.34, undefined, times[i]);
    });
  }

  public playDefeat() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      this.playTone(n, 0.24, 'triangle', 0.28, undefined, i * 0.14);
    });
  }
}

export const audio = new SoundEngine();
