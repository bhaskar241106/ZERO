/**
 * Procedural Web Audio synthesizer for cinematic camera glides, model focus transitions,
 * tour cues, and mechanical hardware/slide actuation sounds.
 * Enabled by default and automatically unlocked on first user interaction.
 */

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let soundEnabled = true;
const listeners = new Set<(enabled: boolean) => void>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 0.8);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  // Soft pink-ish filtered noise for smooth air/servo motion
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.08) * 0.65;
  }
  noiseBuffer = buf;
  return buf;
}

export function initAudioUnlock(): () => void {
  if (typeof window === 'undefined') return () => {};
  const unlock = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
  return () => {
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (enabled) {
    getAudioContext();
  }
  listeners.forEach((fn) => fn(soundEnabled));
}

export function subscribeSound(fn: (enabled: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function playTone(
  ctx: AudioContext,
  {
    freqStart,
    freqEnd,
    duration,
    delay = 0,
    gain = 0.06,
    type = 'sine',
  }: {
    freqStart: number;
    freqEnd?: number;
    duration: number;
    delay?: number;
    gain?: number;
    type?: OscillatorType;
  }
) {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd && freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + Math.min(0.025, duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playFilteredGlide(
  ctx: AudioContext,
  {
    filterStart,
    filterEnd,
    duration,
    gain = 0.08,
    q = 1.8,
  }: {
    filterStart: number;
    filterEnd: number;
    duration: number;
    gain?: number;
    q?: number;
  }
) {
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(q, now);
  filter.frequency.setValueAtTime(filterStart, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, filterEnd), now + duration);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + duration * 0.28);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.03);
}

/** Smooth cinematic camera glide when focusing into a model or pulling back to overview */
export function playCameraGlide(zoomIn: boolean): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (zoomIn) {
    playFilteredGlide(ctx, { filterStart: 190, filterEnd: 680, duration: 0.42, gain: 0.09, q: 1.9 });
    playTone(ctx, { freqStart: 164.81, freqEnd: 220, duration: 0.36, gain: 0.045, type: 'triangle' });
    playTone(ctx, { freqStart: 659.25, duration: 0.24, delay: 0.08, gain: 0.028, type: 'sine' });
  } else {
    playFilteredGlide(ctx, { filterStart: 620, filterEnd: 170, duration: 0.38, gain: 0.08, q: 1.6 });
    playTone(ctx, { freqStart: 246.94, freqEnd: 146.83, duration: 0.34, gain: 0.04, type: 'triangle' });
  }
}

/** Cinematic tour transition between sequential 3D models */
export function playTourStep(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playFilteredGlide(ctx, { filterStart: 220, filterEnd: 540, duration: 0.48, gain: 0.075, q: 2.0 });
  playTone(ctx, { freqStart: 329.63, freqEnd: 440, duration: 0.32, gain: 0.032, type: 'sine' });
  playTone(ctx, { freqStart: 659.25, duration: 0.28, delay: 0.1, gain: 0.025, type: 'triangle' });
}

/** Engaging two-note harmonic cue when starting or stopping the cinematic tour */
export function playTourToggle(active: boolean): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (active) {
    playFilteredGlide(ctx, { filterStart: 180, filterEnd: 740, duration: 0.46, gain: 0.09, q: 1.7 });
    playTone(ctx, { freqStart: 220, duration: 0.28, gain: 0.045, type: 'triangle' });
    playTone(ctx, { freqStart: 329.63, duration: 0.32, delay: 0.07, gain: 0.04, type: 'sine' });
    playTone(ctx, { freqStart: 440, duration: 0.42, delay: 0.14, gain: 0.035, type: 'sine' });
  } else {
    playTone(ctx, { freqStart: 392, freqEnd: 261.63, duration: 0.28, gain: 0.035, type: 'sine' });
  }
}

/** Subtle shutter + glide when switching camera presets (ISOMETRIC / TOP / ELEVATION / RESET) */
export function playPresetChange(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playFilteredGlide(ctx, { filterStart: 320, filterEnd: 520, duration: 0.24, gain: 0.055, q: 2.2 });
  playTone(ctx, { freqStart: 523.25, duration: 0.14, gain: 0.024, type: 'sine' });
}

/** Mechanical actuator sound when exploding / collapsing hardware layers */
export function playExplodeToggle(exploded: boolean): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (exploded) {
    playFilteredGlide(ctx, { filterStart: 140, filterEnd: 480, duration: 0.32, gain: 0.085, q: 1.4 });
    playTone(ctx, { freqStart: 130.81, freqEnd: 196, duration: 0.26, gain: 0.045, type: 'triangle' });
  } else {
    playFilteredGlide(ctx, { filterStart: 440, filterEnd: 130, duration: 0.28, gain: 0.08, q: 1.4 });
    playTone(ctx, { freqStart: 196, freqEnd: 110, duration: 0.24, gain: 0.045, type: 'triangle' });
  }
}

/** Clean architectural transition cue when moving between slides 01..11 */
export function playSlideChange(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playFilteredGlide(ctx, { filterStart: 240, filterEnd: 600, duration: 0.3, gain: 0.065, q: 1.8 });
  playTone(ctx, { freqStart: 293.66, duration: 0.18, gain: 0.03, type: 'sine' });
  playTone(ctx, { freqStart: 440, duration: 0.24, delay: 0.05, gain: 0.024, type: 'sine' });
}
