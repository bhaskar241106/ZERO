/**
 * Procedural Web Audio synthesizer for bold, cinematic camera glides, sub-bass impacts,
 * sweeping servo/air whooshes, and multi-harmonic transition cues.
 * Routed through a master dynamics compressor so sound is big and punchy without clipping.
 */

let audioCtx: AudioContext | null = null;
let masterBus: AudioNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let soundEnabled = true;
const listeners = new Set<(enabled: boolean) => void>();

function getAudioContext(): { ctx: AudioContext; out: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
    const preGain = audioCtx.createGain();
    preGain.gain.value = 1.45;

    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-8, audioCtx.currentTime);
    compressor.knee.setValueAtTime(12, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(10, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.22, audioCtx.currentTime);

    preGain.connect(compressor);
    compressor.connect(audioCtx.destination);
    masterBus = preGain;
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return masterBus ? { ctx: audioCtx, out: masterBus } : null;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 1.2);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  // Rich pink-ish broadband noise for massive air/whoosh sweeps
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.045;
    b1 = 0.985 * b1 + white * 0.05;
    b2 = 0.95 * b2 + white * 0.075;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.22) * 1.15));
  }
  noiseBuffer = buf;
  return buf;
}

export function initAudioUnlock(): () => void {
  if (typeof window === 'undefined') return () => {};
  const unlock = () => {
    const res = getAudioContext();
    if (res && res.ctx.state === 'suspended') {
      void res.ctx.resume().catch(() => {});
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
  out: AudioNode,
  {
    freqStart,
    freqEnd,
    duration,
    delay = 0,
    gain = 0.25,
    type = 'sine',
    lowpassHz,
  }: {
    freqStart: number;
    freqEnd?: number;
    duration: number;
    delay?: number;
    gain?: number;
    type?: OscillatorType;
    lowpassHz?: number;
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
  amp.gain.linearRampToValueAtTime(gain, now + Math.min(0.03, duration * 0.22));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  if (lowpassHz) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(lowpassHz, now);
    osc.connect(lp);
    lp.connect(amp);
  } else {
    osc.connect(amp);
  }
  amp.connect(out);
  osc.start(now);
  osc.stop(now + duration + 0.04);
}

function playFilteredGlide(
  ctx: AudioContext,
  out: AudioNode,
  {
    filterStart,
    filterEnd,
    duration,
    gain = 0.42,
    q = 1.4,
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
  amp.gain.linearRampToValueAtTime(gain, now + duration * 0.22);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(out);
  src.start(now);
  src.stop(now + duration + 0.04);
}

/** Deep cinematic sub-bass impact + resonant swell */
function playSubImpact(ctx: AudioContext, out: AudioNode, startHz = 92, endHz = 38, duration = 0.52, gain = 0.45) {
  playTone(ctx, out, { freqStart: startHz, freqEnd: endHz, duration, gain, type: 'sine' });
  playTone(ctx, out, { freqStart: startHz * 1.5, freqEnd: endHz * 1.5, duration: duration * 0.85, gain: gain * 0.45, type: 'triangle', lowpassHz: 280 });
}

/** Big cinematic camera glide when focusing into a model or pulling back to overview */
export function playCameraGlide(zoomIn: boolean): void {
  if (!soundEnabled) return;
  const res = getAudioContext();
  if (!res) return;
  const { ctx, out } = res;

  if (zoomIn) {
    playSubImpact(ctx, out, 98, 42, 0.55, 0.44);
    playFilteredGlide(ctx, out, { filterStart: 160, filterEnd: 920, duration: 0.52, gain: 0.48, q: 1.3 });
    playTone(ctx, out, { freqStart: 164.81, freqEnd: 220, duration: 0.48, gain: 0.22, type: 'triangle', lowpassHz: 900 });
    playTone(ctx, out, { freqStart: 329.63, duration: 0.42, delay: 0.04, gain: 0.16, type: 'sine' });
    playTone(ctx, out, { freqStart: 659.25, duration: 0.45, delay: 0.09, gain: 0.14, type: 'sine' });
  } else {
    playSubImpact(ctx, out, 78, 34, 0.48, 0.38);
    playFilteredGlide(ctx, out, { filterStart: 880, filterEnd: 150, duration: 0.48, gain: 0.44, q: 1.2 });
    playTone(ctx, out, { freqStart: 246.94, freqEnd: 146.83, duration: 0.45, gain: 0.2, type: 'triangle', lowpassHz: 750 });
  }
}

/** Big cinematic tour step between sequential 3D models */
export function playTourStep(): void {
  if (!soundEnabled) return;
  const res = getAudioContext();
  if (!res) return;
  const { ctx, out } = res;

  playSubImpact(ctx, out, 88, 40, 0.48, 0.4);
  playFilteredGlide(ctx, out, { filterStart: 190, filterEnd: 780, duration: 0.56, gain: 0.42, q: 1.4 });
  playTone(ctx, out, { freqStart: 220, freqEnd: 329.63, duration: 0.42, gain: 0.18, type: 'triangle', lowpassHz: 1100 });
  playTone(ctx, out, { freqStart: 440, duration: 0.44, delay: 0.06, gain: 0.15, type: 'sine' });
  playTone(ctx, out, { freqStart: 659.25, duration: 0.5, delay: 0.12, gain: 0.12, type: 'sine' });
}

/** Bold theater chord + whoosh when starting or stopping the cinematic tour */
export function playTourToggle(active: boolean): void {
  if (!soundEnabled) return;
  const res = getAudioContext();
  if (!res) return;
  const { ctx, out } = res;

  if (active) {
    playSubImpact(ctx, out, 110, 36, 0.72, 0.52);
    playFilteredGlide(ctx, out, { filterStart: 150, filterEnd: 1100, duration: 0.62, gain: 0.5, q: 1.25 });
    playTone(ctx, out, { freqStart: 110, duration: 0.65, gain: 0.24, type: 'sawtooth', lowpassHz: 480 });
    playTone(ctx, out, { freqStart: 220, duration: 0.58, delay: 0.04, gain: 0.2, type: 'triangle', lowpassHz: 950 });
    playTone(ctx, out, { freqStart: 329.63, duration: 0.62, delay: 0.08, gain: 0.18, type: 'sine' });
    playTone(ctx, out, { freqStart: 440, duration: 0.72, delay: 0.14, gain: 0.16, type: 'sine' });
  } else {
    playSubImpact(ctx, out, 82, 34, 0.4, 0.34);
    playFilteredGlide(ctx, out, { filterStart: 620, filterEnd: 140, duration: 0.36, gain: 0.34, q: 1.3 });
    playTone(ctx, out, { freqStart: 392, freqEnd: 196, duration: 0.38, gain: 0.18, type: 'triangle', lowpassHz: 850 });
  }
}

/** Big shutter + glide when switching camera presets (ISOMETRIC / TOP / ELEVATION / RESET) */
export function playPresetChange(): void {
  if (!soundEnabled) return;
  const res = getAudioContext();
  if (!res) return;
  const { ctx, out } = res;

  playSubImpact(ctx, out, 90, 44, 0.32, 0.34);
  playFilteredGlide(ctx, out, { filterStart: 260, filterEnd: 740, duration: 0.3, gain: 0.34, q: 1.6 });
  playTone(ctx, out, { freqStart: 523.25, duration: 0.24, gain: 0.14, type: 'sine' });
}

/** Heavy mechanical hydraulic actuation when exploding / collapsing hardware layers */
export function playExplodeToggle(exploded: boolean): void {
  if (!soundEnabled) return;
  const res = getAudioContext();
  if (!res) return;
  const { ctx, out } = res;

  if (exploded) {
    playSubImpact(ctx, out, 105, 40, 0.46, 0.46);
    playFilteredGlide(ctx, out, { filterStart: 130, filterEnd: 680, duration: 0.42, gain: 0.45, q: 1.2 });
    playTone(ctx, out, { freqStart: 130.81, freqEnd: 220, duration: 0.36, gain: 0.22, type: 'sawtooth', lowpassHz: 540 });
  } else {
    playSubImpact(ctx, out, 92, 34, 0.42, 0.44);
    playFilteredGlide(ctx, out, { filterStart: 640, filterEnd: 120, duration: 0.38, gain: 0.42, q: 1.2 });
    playTone(ctx, out, { freqStart: 220, freqEnd: 110, duration: 0.34, gain: 0.22, type: 'sawtooth', lowpassHz: 480 });
  }
}

/** Bold architectural transition cue when moving between slides 01..11 */
export function playSlideChange(): void {
  if (!soundEnabled) return;
  const res = getAudioContext();
  if (!res) return;
  const { ctx, out } = res;

  playSubImpact(ctx, out, 86, 38, 0.42, 0.38);
  playFilteredGlide(ctx, out, { filterStart: 210, filterEnd: 820, duration: 0.38, gain: 0.38, q: 1.4 });
  playTone(ctx, out, { freqStart: 293.66, duration: 0.28, gain: 0.16, type: 'triangle', lowpassHz: 950 });
  playTone(ctx, out, { freqStart: 440, duration: 0.36, delay: 0.05, gain: 0.14, type: 'sine' });
}

/** Archival broadsheet drop + suspense swell (only fires if AudioContext is unlocked) */
export function playArchivalNewspaperCue(scenarioIdx: number): void {
  if (!soundEnabled) return;
  const res = getAudioContext();
  if (!res || res.ctx.state !== 'running') return;
  const { ctx, out } = res;
  const baseFreq = [146.83, 164.81, 174.61][(scenarioIdx - 1) % 3] || 146.83;

  playSubImpact(ctx, out, 78, 36, 0.55, 0.38);
  playFilteredGlide(ctx, out, { filterStart: 180, filterEnd: 460, duration: 0.52, gain: 0.32, q: 1.5 });
  playTone(ctx, out, { freqStart: baseFreq, duration: 0.85, gain: 0.18, type: 'triangle', lowpassHz: 620 });
}

/** Rapid cascading paper-print toss cue for the 1.5s photo-dump phase */
export function playArchivalDumpCue(): void {
  if (!soundEnabled) return;
  const res = getAudioContext();
  if (!res || res.ctx.state !== 'running') return;
  const { ctx, out } = res;

  playFilteredGlide(ctx, out, { filterStart: 320, filterEnd: 1150, duration: 0.9, gain: 0.34, q: 1.3 });
  for (let i = 0; i < 4; i++) {
    playTone(ctx, out, {
      freqStart: 180 + i * 35,
      freqEnd: 95,
      duration: 0.16,
      delay: i * 0.22,
      gain: 0.2,
      type: 'triangle',
      lowpassHz: 420,
    });
  }
}

/** Grand final reveal cue at 10.5s transitioning into the HERO homepage */
export function playHeroRevealCue(): void {
  if (!soundEnabled) return;
  const res = getAudioContext();
  if (!res || res.ctx.state !== 'running') return;
  const { ctx, out } = res;

  playSubImpact(ctx, out, 110, 34, 0.78, 0.52);
  playFilteredGlide(ctx, out, { filterStart: 160, filterEnd: 1200, duration: 0.68, gain: 0.48, q: 1.2 });
  playTone(ctx, out, { freqStart: 110, duration: 0.75, gain: 0.22, type: 'sawtooth', lowpassHz: 480 });
  playTone(ctx, out, { freqStart: 220, duration: 0.65, delay: 0.05, gain: 0.2, type: 'triangle', lowpassHz: 950 });
  playTone(ctx, out, { freqStart: 329.63, duration: 0.72, delay: 0.1, gain: 0.18, type: 'sine' });
  playTone(ctx, out, { freqStart: 440, duration: 0.85, delay: 0.16, gain: 0.16, type: 'sine' });
}
