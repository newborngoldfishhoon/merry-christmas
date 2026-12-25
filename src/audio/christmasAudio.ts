import { SceneId } from '../scene/timeline';

type NoteEvent = {
  /** Beat offset in eighth-note steps (0..63 for full chorus + verse) */
  step: number;
  /** MIDI note number */
  midi: number;
  /** Duration in steps */
  dur: number;
  /** Relative velocity */
  vel?: number;
};

type ChordEvent = {
  step: number;
  midis: number[];
  dur: number;
};

const NOTE_STEP_SEC = 0.21; // ~142 BPM eighth-note pulse: bright & joyful

/**
 * Full instrumental "Jingle Bells" arrangement in G Major (chorus + verse).
 * 64 eighth-note steps per loop (~13.4s).
 */
const JINGLE_BELLS_MELODY: NoteEvent[] = [
  // "Jingle bells, jingle bells, jingle all the way" (B4, B4, B4...)
  { step: 0, midi: 71, dur: 1.6, vel: 0.9 },
  { step: 2, midi: 71, dur: 1.6, vel: 0.85 },
  { step: 4, midi: 71, dur: 3.2, vel: 0.95 },

  { step: 8, midi: 71, dur: 1.6, vel: 0.9 },
  { step: 10, midi: 71, dur: 1.6, vel: 0.85 },
  { step: 12, midi: 71, dur: 3.2, vel: 0.95 },

  { step: 16, midi: 71, dur: 1.6, vel: 0.9 },
  { step: 18, midi: 74, dur: 1.6, vel: 0.92 },
  { step: 20, midi: 67, dur: 2.4, vel: 0.95 },
  { step: 23, midi: 69, dur: 1.0, vel: 0.85 },
  { step: 24, midi: 71, dur: 6.4, vel: 1.0 },

  // "Oh what fun it is to ride in a one-horse open sleigh!"
  { step: 32, midi: 72, dur: 1.6, vel: 0.92 },
  { step: 34, midi: 72, dur: 1.6, vel: 0.88 },
  { step: 36, midi: 72, dur: 2.4, vel: 0.94 },
  { step: 39, midi: 72, dur: 1.0, vel: 0.85 },

  { step: 40, midi: 72, dur: 1.6, vel: 0.9 },
  { step: 42, midi: 71, dur: 1.6, vel: 0.88 },
  { step: 44, midi: 71, dur: 1.6, vel: 0.88 },
  { step: 46, midi: 71, dur: 0.9, vel: 0.82 },
  { step: 47, midi: 71, dur: 0.9, vel: 0.82 },

  { step: 48, midi: 71, dur: 1.6, vel: 0.9 },
  { step: 50, midi: 69, dur: 1.6, vel: 0.88 },
  { step: 52, midi: 69, dur: 1.6, vel: 0.88 },
  { step: 54, midi: 71, dur: 1.6, vel: 0.9 },
  { step: 56, midi: 69, dur: 3.2, vel: 0.95 },
  { step: 60, midi: 74, dur: 3.2, vel: 1.0 },

  // Repeat second half ending on G4 ("...open sleigh!")
  { step: 64, midi: 71, dur: 1.6, vel: 0.9 },
  { step: 66, midi: 71, dur: 1.6, vel: 0.85 },
  { step: 68, midi: 71, dur: 3.2, vel: 0.95 },

  { step: 72, midi: 71, dur: 1.6, vel: 0.9 },
  { step: 74, midi: 71, dur: 1.6, vel: 0.85 },
  { step: 76, midi: 71, dur: 3.2, vel: 0.95 },

  { step: 80, midi: 71, dur: 1.6, vel: 0.9 },
  { step: 82, midi: 74, dur: 1.6, vel: 0.92 },
  { step: 84, midi: 67, dur: 2.4, vel: 0.95 },
  { step: 87, midi: 69, dur: 1.0, vel: 0.85 },
  { step: 88, midi: 71, dur: 6.4, vel: 1.0 },

  { step: 96, midi: 72, dur: 1.6, vel: 0.92 },
  { step: 98, midi: 72, dur: 1.6, vel: 0.88 },
  { step: 100, midi: 72, dur: 2.4, vel: 0.94 },
  { step: 103, midi: 72, dur: 1.0, vel: 0.85 },

  { step: 104, midi: 72, dur: 1.6, vel: 0.9 },
  { step: 106, midi: 71, dur: 1.6, vel: 0.88 },
  { step: 108, midi: 71, dur: 1.6, vel: 0.88 },
  { step: 110, midi: 71, dur: 0.9, vel: 0.82 },
  { step: 111, midi: 71, dur: 0.9, vel: 0.82 },

  { step: 112, midi: 74, dur: 1.6, vel: 0.95 },
  { step: 114, midi: 74, dur: 1.6, vel: 0.92 },
  { step: 116, midi: 72, dur: 1.6, vel: 0.9 },
  { step: 118, midi: 69, dur: 1.6, vel: 0.88 },
  { step: 120, midi: 67, dur: 6.4, vel: 1.0 },
];

const JINGLE_BELLS_CHORDS: ChordEvent[] = [
  // G, G, G, G
  { step: 0, midis: [43, 55, 59, 62], dur: 8 },
  { step: 8, midis: [43, 55, 59, 62], dur: 8 },
  { step: 16, midis: [43, 55, 59, 62], dur: 8 },
  { step: 24, midis: [43, 55, 59, 62], dur: 8 },
  // C, G, A7, D7
  { step: 32, midis: [48, 55, 60, 64], dur: 8 },
  { step: 40, midis: [43, 55, 59, 62], dur: 8 },
  { step: 48, midis: [45, 55, 57, 61], dur: 8 },
  { step: 56, midis: [50, 54, 57, 60], dur: 8 },
  // Second half
  { step: 64, midis: [43, 55, 59, 62], dur: 8 },
  { step: 72, midis: [43, 55, 59, 62], dur: 8 },
  { step: 80, midis: [43, 55, 59, 62], dur: 8 },
  { step: 88, midis: [43, 55, 59, 62], dur: 8 },
  // C, G, D7, G
  { step: 96, midis: [48, 55, 60, 64], dur: 8 },
  { step: 104, midis: [43, 55, 59, 62], dur: 8 },
  { step: 112, midis: [50, 54, 57, 60], dur: 8 },
  { step: 120, midis: [43, 55, 59, 62], dur: 8 },
];

const TOTAL_STEPS = 128;

/**
 * "We Wish You a Merry Christmas" in G Major (3/4 time, 48 eighth-note steps per loop).
 */
const MERRY_CHRISTMAS_MELODY: NoteEvent[] = [
  // Pick-up D4 -> "We wish you a Mer-ry Christ-mas" (G4, G4 A4 G4 F#4, E4, E4)
  { step: 0, midi: 62, dur: 1.8, vel: 0.9 },
  { step: 2, midi: 67, dur: 1.8, vel: 0.95 },
  { step: 4, midi: 67, dur: 1.0, vel: 0.88 },
  { step: 5, midi: 69, dur: 1.0, vel: 0.88 },
  { step: 6, midi: 67, dur: 1.0, vel: 0.9 },
  { step: 7, midi: 66, dur: 1.0, vel: 0.86 },
  { step: 8, midi: 64, dur: 1.8, vel: 0.92 },
  { step: 10, midi: 64, dur: 1.8, vel: 0.9 },

  // "We wish you a Mer-ry Christ-mas" (E4, A4, A4 B4 A4 G4, F#4, D4)
  { step: 12, midi: 64, dur: 1.8, vel: 0.9 },
  { step: 14, midi: 69, dur: 1.8, vel: 0.95 },
  { step: 16, midi: 69, dur: 1.0, vel: 0.88 },
  { step: 17, midi: 71, dur: 1.0, vel: 0.9 },
  { step: 18, midi: 69, dur: 1.0, vel: 0.9 },
  { step: 19, midi: 67, dur: 1.0, vel: 0.86 },
  { step: 20, midi: 66, dur: 1.8, vel: 0.92 },
  { step: 22, midi: 62, dur: 1.8, vel: 0.9 },

  // "We wish you a Mer-ry Christ-mas" (D4, B4, B4 C5 B4 A4, G4, E4)
  { step: 24, midi: 62, dur: 1.8, vel: 0.9 },
  { step: 26, midi: 71, dur: 1.8, vel: 0.98 },
  { step: 28, midi: 71, dur: 1.0, vel: 0.9 },
  { step: 29, midi: 72, dur: 1.0, vel: 0.92 },
  { step: 30, midi: 71, dur: 1.0, vel: 0.92 },
  { step: 31, midi: 69, dur: 1.0, vel: 0.88 },
  { step: 32, midi: 67, dur: 1.8, vel: 0.95 },
  { step: 34, midi: 64, dur: 1.8, vel: 0.9 },

  // "And a Hap-py New Year!" (D4 D4, E4, A4, F#4, G4)
  { step: 36, midi: 62, dur: 1.0, vel: 0.85 },
  { step: 37, midi: 62, dur: 1.0, vel: 0.85 },
  { step: 38, midi: 64, dur: 1.8, vel: 0.92 },
  { step: 40, midi: 69, dur: 1.8, vel: 0.95 },
  { step: 42, midi: 66, dur: 1.8, vel: 0.94 },
  { step: 44, midi: 67, dur: 3.6, vel: 1.0 },
];

const MERRY_CHRISTMAS_CHORDS: ChordEvent[] = [
  { step: 0, midis: [43, 55, 59, 62], dur: 6 },
  { step: 6, midis: [48, 55, 60, 64], dur: 6 },
  { step: 12, midis: [45, 55, 57, 61], dur: 6 },
  { step: 18, midis: [50, 54, 57, 62], dur: 6 },
  { step: 24, midis: [47, 55, 59, 62], dur: 6 },
  { step: 30, midis: [48, 55, 60, 64], dur: 6 },
  { step: 36, midis: [50, 54, 57, 60], dur: 6 },
  { step: 42, midis: [43, 55, 59, 62], dur: 6 },
];

const MERRY_TOTAL_STEPS = 48;

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private fireGain: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private isPlayingMusic = false;
  private isMuted = false;
  private currentScene: SceneId = 'midnight';
  private preferredVoice: SpeechSynthesisVoice | null = null;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;

  private loadVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      // Prefer warm, sweet-sounding natural English voices
      this.preferredVoice =
        voices.find((v) => /natural|aria|jenny|samantha|victoria|google us english|microsoft zira/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en')) ||
        voices[0];
    };
    pickVoice();
    window.speechSynthesis.addEventListener('voiceschanged', pickVoice);
  }

  public init(): void {
    this.loadVoices();
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.isMuted ? 0 : 0.85;
    master.connect(ctx.destination);
    this.masterGain = master;

    const music = ctx.createGain();
    music.gain.value = 0.56;
    this.musicGain = music;

    const sfx = ctx.createGain();
    sfx.gain.value = 0.82;
    this.sfxGain = sfx;

    // Warm hall reverb impulse
    const reverb = ctx.createConvolver();
    reverb.buffer = this.createReverbImpulse(ctx, 2.2, 2.6);
    this.reverbNode = reverb;

    const reverbWet = ctx.createGain();
    reverbWet.gain.value = 0.34;
    reverb.connect(reverbWet);
    reverbWet.connect(master);

    music.connect(master);
    music.connect(reverb);
    sfx.connect(master);
    sfx.connect(reverb);

    this.noiseBuffer = this.createNoiseBuffer(ctx, 2.0);
    this.setupFireplaceAmbience(ctx, sfx);
  }

  private createReverbImpulse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  private createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private setupFireplaceAmbience(ctx: AudioContext, target: AudioNode): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'lowpass';
    bp.frequency.value = 420;

    const fireGain = ctx.createGain();
    fireGain.gain.value = 0;

    src.connect(bp);
    bp.connect(fireGain);
    fireGain.connect(target);
    src.start();
    this.fireGain = fireGain;
  }

  public startMusic(): void {
    this.init();
    if (!this.ctx) return;
    if (this.isPlayingMusic) return;

    this.isPlayingMusic = true;
    this.currentStep = 0;
    this.nextStepTime = this.ctx.currentTime + 0.08;

    this.schedulerTimer = window.setInterval(() => {
      this.scheduleAhead();
    }, 45);
  }

  public stopMusic(): void {
    this.isPlayingMusic = false;
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, now, 0.06);
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setScene(scene: SceneId): void {
    const wasGreeting = this.currentScene === 'greeting';
    const isGreeting = scene === 'greeting';
    this.currentScene = scene;
    if (wasGreeting !== isGreeting) {
      // Restart phrase cleanly when switching between Jingle Bells & We Wish You a Merry Christmas
      this.currentStep = 0;
    }
    if (!this.ctx || !this.fireGain) return;
    const now = this.ctx.currentTime;
    const fireVol = scene === 'delivery' || scene === 'greeting' ? 0.065 : 0;
    this.fireGain.gain.setTargetAtTime(fireVol, now, 0.6);
  }

  private scheduleAhead(): void {
    if (!this.ctx || !this.isPlayingMusic) return;
    const lookAhead = 0.18;
    while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
      const loopLen = this.currentScene === 'greeting' ? MERRY_TOTAL_STEPS : TOTAL_STEPS;
      const step = this.currentStep % loopLen;
      this.scheduleStep(step, this.nextStepTime);
      this.nextStepTime += NOTE_STEP_SEC;
      this.currentStep = (step + 1) % loopLen;
    }
  }

  private scheduleStep(step: number, time: number): void {
    if (!this.ctx || !this.musicGain) return;

    // Scene-aware orchestration intensity
    const isMidnight = this.currentScene === 'midnight';
    const isFlight = this.currentScene === 'entrance' || this.currentScene === 'departure';
    const isGreeting = this.currentScene === 'greeting';

    const melody = isGreeting ? MERRY_CHRISTMAS_MELODY : JINGLE_BELLS_MELODY;
    const chords = isGreeting ? MERRY_CHRISTMAS_CHORDS : JINGLE_BELLS_CHORDS;

    // Melody notes
    for (const ev of melody) {
      if (ev.step === step) {
        const vel = (ev.vel ?? 0.9) * (isMidnight ? 0.62 : isGreeting ? 1.0 : 0.88);
        this.playCelestaNote(ev.midi, time, ev.dur * NOTE_STEP_SEC, vel);
        if (isGreeting || isFlight) {
          if (step % 4 === 0) {
            this.playCelestaNote(ev.midi + 12, time, ev.dur * NOTE_STEP_SEC * 0.75, vel * 0.25);
          }
        }
      }
    }

    // Warm string chords & pizzicato bass
    for (const ch of chords) {
      if (ch.step === step) {
        const padGain = isMidnight ? 0.14 : 0.24;
        this.playWarmChord(ch.midis, time, ch.dur * NOTE_STEP_SEC, padGain);
      }
    }

    // Bass pulse
    if (step % 2 === 0 && !isMidnight) {
      const chord = chords.find((c) => step >= c.step && step < c.step + c.dur);
      if (chord) {
        const bassMidi = step % 4 === 0 ? chord.midis[0] : chord.midis[0] + 7;
        this.playPizzBass(bassMidi, time, isFlight ? 0.24 : 0.17);
      }
    }

    // Sleigh-bell rhythm
    if (step % 2 === 0) {
      const sleighAmp = isFlight ? 0.14 : isGreeting ? 0.08 : isMidnight ? 0.025 : 0.065;
      const accent = step % 4 === 0 ? 1.25 : 0.75;
      this.playSleighBellPulse(time, sleighAmp * accent);
    }
  }

  private playCelestaNote(midi: number, time: number, dur: number, vel: number): void {
    if (!this.ctx || !this.musicGain) return;
    const freq = midiToFreq(midi);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();

    const peak = 0.24 * vel;
    g1.gain.setValueAtTime(0.0001, time);
    g1.gain.linearRampToValueAtTime(peak, time + 0.012);
    g1.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.28, dur * 1.15));

    g2.gain.setValueAtTime(0.0001, time);
    g2.gain.linearRampToValueAtTime(peak * 0.25, time + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(this.musicGain);
    g2.connect(this.musicGain);

    osc1.start(time);
    osc2.start(time);
    const stopAt = time + Math.max(0.35, dur * 1.25);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  private playWarmChord(midis: number[], time: number, dur: number, gainAmt: number): void {
    if (!this.ctx || !this.musicGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, time);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainAmt * 0.22, time + 0.14);
    env.gain.setValueAtTime(gainAmt * 0.2, time + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.15);

    filter.connect(env);
    env.connect(this.musicGain);

    for (const m of midis) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(m), time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.2);
    }
  }

  private playPizzBass(midi: number, time: number, vel: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vel * 0.4, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.32);
  }

  private playSleighBellPulse(time: number, amp: number): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(6400, time);
    hp.Q.value = 3.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicGain);
    src.start(time);
    src.stop(time + 0.13);
  }

  // --- Sound Effects ---

  public playClockTick(isFinal = false): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isFinal ? 1280 : 980, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(isFinal ? 0.24 : 0.16, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playMidnightChime(accent = false): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const partials = [
      { freq: 196.0, gain: 0.45, dur: 2.6 }, // G3 bell fundamental
      { freq: 392.0, gain: 0.28, dur: 2.1 },
      { freq: 587.3, gain: 0.18, dur: 1.6 },
      { freq: 784.0, gain: 0.12, dur: 1.2 },
    ];
    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.gain * (accent ? 1.15 : 0.85), now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + p.dur + 0.1);
    }
  }

  public playMagicTransition(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [67, 71, 74, 79, 83, 86, 91]; // G major ascending sparkle
    notes.forEach((midi, idx) => {
      const t = now + idx * 0.065;
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(midi), t);

      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);

      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  public playSleighBellsBurst(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2400 + Math.random() * 1400, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.25);
    }
  }

  public playGiftOpenSparkle(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const chord = [79, 83, 86, 91, 95, 98];
    chord.forEach((midi, idx) => {
      const t = now + idx * 0.055;
      const osc = this.ctx!.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(midi), t);

      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);

      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 1.25);
    });
  }

  public playGreetingFanfare(): void {
    // Gently duck background music while Santa speaks sweetly
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(0.18, now, 0.15);
      this.musicGain.gain.setTargetAtTime(0.56, now + 2.8, 0.45);
    }

    // Sweet, warm spoken "Merry Christmas!"
    if (!this.isMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance('Ho ho ho! Merry Christmas!');
        if (this.preferredVoice) {
          utter.voice = this.preferredVoice;
        }
        utter.pitch = 1.02;
        utter.rate = 0.84;
        utter.volume = 1.0;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore if speech synthesis is unavailable
      }
    }

    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const fanfare = [
      { midi: 67, t: 0.0, d: 0.22 },
      { midi: 71, t: 0.14, d: 0.22 },
      { midi: 74, t: 0.28, d: 0.22 },
      { midi: 79, t: 0.44, d: 1.4 },
      { midi: 83, t: 0.44, d: 1.4 },
      { midi: 86, t: 0.44, d: 1.4 },
    ];
    for (const f of fanfare) {
      const t = now + f.t;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(f.midi), t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.13, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + f.d);

      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + f.d + 0.1);
    }
  }

  public playGiftPresentSpeech(): void {
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(0.2, now, 0.15);
      this.musicGain.gain.setTargetAtTime(0.56, now + 3.4, 0.45);
    }

    if (!this.isMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(
          'Here is a gift for you! Delicious chocolates and cute soft toys!',
        );
        if (this.preferredVoice) {
          utter.voice = this.preferredVoice;
        }
        utter.pitch = 1.04;
        utter.rate = 0.86;
        utter.volume = 1.0;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore if speech synthesis is unavailable
      }
    }
  }

  public dispose(): void {
    this.stopMusic();
    if (this.reverbNode) this.reverbNode.disconnect();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
