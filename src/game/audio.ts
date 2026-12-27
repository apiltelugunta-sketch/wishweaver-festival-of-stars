export type SfxName =
  | 'select'
  | 'weave'
  | 'unweave'
  | 'wish'
  | 'complete'
  | 'fail'
  | 'tick'
  | 'star';

/** A tiny procedural audio engine: WebAudio oscillators only, no assets. */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  soundOn = true;
  musicOn = true;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.55;
      this.musicBus.connect(this.master);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.8;
      this.sfxBus.connect(this.master);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  unlock() {
    this.ensure();
  }

  setSound(on: boolean) {
    this.soundOn = on;
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(
        on ? 0.8 : 0,
        this.ctx.currentTime,
        0.02,
      );
    }
  }

  setMusic(on: boolean) {
    this.musicOn = on;
    if (on) this.startMusic();
    else this.stopMusic();
  }

  private tone(
    freq: number,
    dur: number,
    opts: {
      type?: OscillatorType;
      gain?: number;
      bus?: GainNode | null;
      attack?: number;
      release?: number;
      detune?: number;
      when?: number;
    } = {},
  ) {
    const ctx = this.ensure();
    if (!ctx) return;
    const {
      type = 'sine',
      gain = 0.2,
      bus = this.sfxBus,
      attack = 0.01,
      release = dur * 0.6,
      detune = 0,
      when = 0,
    } = opts;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.setTargetAtTime(0, t0 + attack + dur * 0.2, release / 3);
    osc.connect(g);
    g.connect(bus ?? this.master!);
    osc.start(t0);
    osc.stop(t0 + dur + release + 0.2);
  }

  sfx(name: SfxName) {
    if (!this.soundOn) return;
    switch (name) {
      case 'select':
        this.tone(660, 0.08, { type: 'triangle', gain: 0.15 });
        break;
      case 'weave':
        this.tone(520, 0.12, { type: 'triangle', gain: 0.18 });
        this.tone(780, 0.16, { type: 'sine', gain: 0.14, when: 0.05 });
        break;
      case 'unweave':
        this.tone(420, 0.12, { type: 'triangle', gain: 0.14 });
        this.tone(300, 0.14, { type: 'sine', gain: 0.1, when: 0.05 });
        break;
      case 'wish':
        this.tone(880, 0.1, { gain: 0.16 });
        this.tone(1174, 0.14, { gain: 0.13, when: 0.07 });
        this.tone(1568, 0.2, { gain: 0.11, when: 0.15 });
        break;
      case 'complete': {
        const notes = [523, 659, 784, 1046, 1318];
        notes.forEach((f, i) =>
          this.tone(f, 0.35, { gain: 0.14, when: i * 0.12, release: 0.5 }),
        );
        break;
      }
      case 'fail': {
        this.tone(220, 0.4, { type: 'sawtooth', gain: 0.1, release: 0.4 });
        this.tone(185, 0.5, { type: 'sawtooth', gain: 0.09, when: 0.12, release: 0.5 });
        break;
      }
      case 'tick':
        this.tone(990, 0.05, { type: 'square', gain: 0.06 });
        break;
      case 'star':
        this.tone(1318, 0.18, { gain: 0.13 });
        this.tone(1760, 0.22, { gain: 0.1, when: 0.08 });
        break;
    }
  }

  private static readonly MELODY = [
    0, 4, 7, 12, 7, 4, 2, 4, 0, 4, 7, 9, 7, 4, 2, 0, 5, 9, 12, 9, 5, 4, 2, -3,
  ];

  startMusic() {
    const ctx = this.ensure();
    if (!ctx || !this.musicOn || this.musicTimer !== null) return;
    const stepMs = 340;
    this.musicStep = 0;
    const tick = () => {
      if (!this.musicOn) return;
      const idx = this.musicStep % AudioEngine.MELODY.length;
      const semi = AudioEngine.MELODY[idx];
      const base = 440 * Math.pow(2, semi / 12);
      // Music-box lead with soft echo
      this.tone(base * 2, 0.5, {
        type: 'sine',
        gain: 0.09,
        bus: this.musicBus,
        attack: 0.005,
        release: 0.6,
      });
      this.tone(base * 2, 0.4, {
        type: 'triangle',
        gain: 0.035,
        bus: this.musicBus,
        when: stepMs / 1000 + 0.18,
        release: 0.5,
      });
      if (this.musicStep % 4 === 0) {
        this.tone(base / 2, 1.6, {
          type: 'sine',
          gain: 0.07,
          bus: this.musicBus,
          release: 1.2,
        });
      }
      if (this.musicStep % 8 === 2) {
        this.tone(base * 3, 0.3, {
          type: 'sine',
          gain: 0.03,
          bus: this.musicBus,
          when: 0.1,
          release: 0.3,
        });
      }
      this.musicStep++;
    };
    tick();
    this.musicTimer = window.setInterval(tick, stepMs);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audio = new AudioEngine();
