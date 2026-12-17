/**
 * Studio Foley & Cinematic Scoring Sound Engine (Web Audio API).
 * Synthesizes realistic physical broadsheet paper snaps, stereo-panned photo-print
 * tosses, mechanical camera shutter & latch detents, hydraulic gimbal glides,
 * and warm acoustic scoring-stage swells routed through a procedural room reverb
 * and dynamics compressor (zero dry synthetic beeps).
 */

let audioCtx: AudioContext | null = null;
let dryBus: GainNode | null = null;
let wetBus: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let soundEnabled = true;
const listeners = new Set<(enabled: boolean) => void>();

function createStudioImpulse(ctx: AudioContext, duration = 1.15, decay = 2.6): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * duration);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      const white = Math.random() * 2 - 1;
      // Warm wooden room damping (roll off harsh high hiss in reverb tail)
      lp = lp * 0.72 + white * 0.28;
      data[i] = lp * env;
    }
  }
  return impulse;
}

function getAudioEngine(): { ctx: AudioContext; dry: AudioNode; wet: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!audioCtx) {
    audioCtx = new Ctor();

    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 1.25;

    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-10, audioCtx.currentTime);
    compressor.knee.setValueAtTime(14, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(8, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.24, audioCtx.currentTime);

    const dry = audioCtx.createGain();
    dry.gain.value = 0.92;

    const wet = audioCtx.createGain();
    wet.gain.value = 0.34;

    const convolver = audioCtx.createConvolver();
    convolver.buffer = createStudioImpulse(audioCtx, 1.25, 2.8);

    dry.connect(masterGain);
    wet.connect(convolver);
    convolver.connect(masterGain);

    masterGain.connect(compressor);
    compressor.connect(audioCtx.destination);

    dryBus = dry;
    wetBus = wet;
  }

  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }

  return dryBus && wetBus ? { ctx: audioCtx, dry: dryBus, wet: wetBus } : null;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 1.4);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.996 * b0 + white * 0.045;
    b1 = 0.985 * b1 + white * 0.055;
    b2 = 0.95 * b2 + white * 0.085;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.28) * 1.1));
  }
  noiseBuffer = buf;
  return buf;
}

export function initAudioUnlock(): () => void {
  if (typeof window === 'undefined') return () => {};
  const unlock = () => {
    const eng = getAudioEngine();
    if (eng && eng.ctx.state === 'suspended') {
      void eng.ctx.resume().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
  return () => {
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
    window.removeEventListener('touchstart', unlock);
  };
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (enabled) {
    getAudioEngine();
  }
  listeners.forEach((fn) => fn(soundEnabled));
}

export function subscribeSound(fn: (enabled: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function connectWithPan(
  ctx: AudioContext,
  node: AudioNode,
  dry: AudioNode,
  wet: AudioNode,
  pan = 0,
  wetSend = 0.5
) {
  if (typeof ctx.createStereoPanner === 'function' && pan !== 0) {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-0.95, Math.min(0.95, pan)), ctx.currentTime);
    node.connect(panner);
    panner.connect(dry);
    if (wetSend > 0) {
      const send = ctx.createGain();
      send.gain.value = wetSend;
      panner.connect(send);
      send.connect(wet);
    }
  } else {
    node.connect(dry);
    if (wetSend > 0) {
      const send = ctx.createGain();
      send.gain.value = wetSend;
      node.connect(send);
      send.connect(wet);
    }
  }
}

/** Organic detuned warm chord/swell voice (never dry sine beeps) */
function playWarmVoice(
  eng: { ctx: AudioContext; dry: AudioNode; wet: AudioNode },
  {
    freq,
    freqEnd,
    duration,
    delay = 0,
    gain = 0.16,
    cutoff = 950,
    attack = 0.04,
    pan = 0,
    wetSend = 0.75,
  }: {
    freq: number;
    freqEnd?: number;
    duration: number;
    delay?: number;
    gain?: number;
    cutoff?: number;
    attack?: number;
    pan?: number;
    wetSend?: number;
  }
) {
  const { ctx, dry, wet } = eng;
  const now = ctx.currentTime + delay;

  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  oscA.type = 'sawtooth';
  oscB.type = 'triangle';
  oscA.frequency.setValueAtTime(freq * 0.997, now);
  oscB.frequency.setValueAtTime(freq * 1.003, now);

  if (freqEnd && freqEnd !== freq) {
    oscA.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd * 0.997), now + duration);
    oscB.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd * 1.003), now + duration);
  }

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.setValueAtTime(1.1, now);
  filter.frequency.setValueAtTime(cutoff * 0.55, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff), now + Math.min(0.18, duration * 0.4));
  filter.frequency.exponentialRampToValueAtTime(Math.max(100, cutoff * 0.4), now + duration);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscA.connect(filter);
  oscB.connect(filter);
  filter.connect(amp);
  connectWithPan(ctx, amp, dry, wet, pan, wetSend);

  oscA.start(now);
  oscB.start(now);
  oscA.stop(now + duration + 0.05);
  oscB.stop(now + duration + 0.05);
}

/** Realistic physical paper / air whoosh sweep */
function playFoleyNoise(
  eng: { ctx: AudioContext; dry: AudioNode; wet: AudioNode },
  {
    filterType = 'bandpass',
    freqStart,
    freqEnd,
    duration,
    delay = 0,
    gain = 0.28,
    q = 1.2,
    attack = 0.025,
    pan = 0,
    wetSend = 0.4,
  }: {
    filterType?: BiquadFilterType;
    freqStart: number;
    freqEnd: number;
    duration: number;
    delay?: number;
    gain?: number;
    q?: number;
    attack?: number;
    pan?: number;
    wetSend?: number;
  }
) {
  const { ctx, dry, wet } = eng;
  const now = ctx.currentTime + delay;

  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  // Randomize buffer start offset slightly so consecutive paper slaps sound organic
  const offset = Math.random() * 0.35;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.Q.setValueAtTime(q, now);
  filter.frequency.setValueAtTime(freqStart, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + Math.min(attack, duration * 0.45));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(amp);
  connectWithPan(ctx, amp, dry, wet, pan, wetSend);

  src.start(now, offset, duration + 0.05);
}

/** Tactile wooden-desk thump + camera shutter micro-click */
function playMechanicalImpact(
  eng: { ctx: AudioContext; dry: AudioNode; wet: AudioNode },
  {
    thumpHz = 82,
    clickHz = 1950,
    delay = 0,
    thumpGain = 0.38,
    clickGain = 0.14,
    pan = 0,
  }: {
    thumpHz?: number;
    clickHz?: number;
    delay?: number;
    thumpGain?: number;
    clickGain?: number;
    pan?: number;
  }
) {
  const { ctx, dry, wet } = eng;
  const now = ctx.currentTime + delay;

  // Low damped wood/chassis thump
  const body = ctx.createOscillator();
  const bodyAmp = ctx.createGain();
  body.type = 'sine';
  body.frequency.setValueAtTime(thumpHz * 1.45, now);
  body.frequency.exponentialRampToValueAtTime(Math.max(28, thumpHz * 0.55), now + 0.16);
  bodyAmp.gain.setValueAtTime(0.0001, now);
  bodyAmp.gain.linearRampToValueAtTime(thumpGain, now + 0.006);
  bodyAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  body.connect(bodyAmp);
  connectWithPan(ctx, bodyAmp, dry, wet, pan, 0.35);
  body.start(now);
  body.stop(now + 0.26);

  // Crisp 18ms precision mechanical click transient
  playFoleyNoise(eng, {
    filterType: 'bandpass',
    freqStart: clickHz,
    freqEnd: clickHz * 0.65,
    duration: 0.032,
    delay,
    gain: clickGain,
    q: 2.8,
    attack: 0.003,
    pan,
    wetSend: 0.25,
  });
}

/** Smooth cinematic camera glide when focusing into a 3D model or returning to overview */
export function playCameraGlide(zoomIn: boolean): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng) return;

  if (zoomIn) {
    playMechanicalImpact(eng, { thumpHz: 74, clickHz: 2400, thumpGain: 0.36, clickGain: 0.16 });
    playFoleyNoise(eng, { freqStart: 160, freqEnd: 880, duration: 0.54, gain: 0.34, q: 1.1, attack: 0.06 });
    // Warm D-minor/sus cinematic chord swell
    playWarmVoice(eng, { freq: 146.83, freqEnd: 164.81, duration: 0.62, gain: 0.16, cutoff: 720, attack: 0.05 });
    playWarmVoice(eng, { freq: 220, duration: 0.58, delay: 0.03, gain: 0.13, cutoff: 900, attack: 0.06 });
    playWarmVoice(eng, { freq: 329.63, duration: 0.64, delay: 0.07, gain: 0.1, cutoff: 1200, attack: 0.08 });
  } else {
    playMechanicalImpact(eng, { thumpHz: 62, clickHz: 1600, thumpGain: 0.28, clickGain: 0.1 });
    playFoleyNoise(eng, { freqStart: 780, freqEnd: 140, duration: 0.46, gain: 0.3, q: 1.0, attack: 0.04 });
    playWarmVoice(eng, { freq: 220, freqEnd: 146.83, duration: 0.52, gain: 0.15, cutoff: 640, attack: 0.04 });
  }
}

/** Cinematic loop tour step between models */
export function playTourStep(): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng) return;

  playMechanicalImpact(eng, { thumpHz: 70, clickHz: 2100, thumpGain: 0.32, clickGain: 0.12 });
  playFoleyNoise(eng, { freqStart: 200, freqEnd: 720, duration: 0.58, gain: 0.3, q: 1.2, attack: 0.08 });
  playWarmVoice(eng, { freq: 196, freqEnd: 220, duration: 0.68, gain: 0.15, cutoff: 820, attack: 0.07 });
  playWarmVoice(eng, { freq: 293.66, duration: 0.68, delay: 0.06, gain: 0.11, cutoff: 1050, attack: 0.08 });
}

/** Theatrical swell when engaging or disengaging the Cinematic Tour */
export function playTourToggle(active: boolean): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng) return;

  if (active) {
    playMechanicalImpact(eng, { thumpHz: 84, clickHz: 2600, thumpGain: 0.46, clickGain: 0.18 });
    playFoleyNoise(eng, { freqStart: 140, freqEnd: 1050, duration: 0.66, gain: 0.38, q: 1.1, attack: 0.06 });
    playWarmVoice(eng, { freq: 110, duration: 0.85, gain: 0.2, cutoff: 520, attack: 0.05 });
    playWarmVoice(eng, { freq: 164.81, duration: 0.8, delay: 0.04, gain: 0.15, cutoff: 760, attack: 0.06 });
    playWarmVoice(eng, { freq: 220, duration: 0.82, delay: 0.08, gain: 0.14, cutoff: 980, attack: 0.07 });
    playWarmVoice(eng, { freq: 329.63, duration: 0.9, delay: 0.14, gain: 0.11, cutoff: 1300, attack: 0.09 });
  } else {
    playMechanicalImpact(eng, { thumpHz: 58, clickHz: 1450, thumpGain: 0.26, clickGain: 0.1 });
    playFoleyNoise(eng, { freqStart: 580, freqEnd: 140, duration: 0.36, gain: 0.24, q: 1.2 });
    playWarmVoice(eng, { freq: 261.63, freqEnd: 164.81, duration: 0.44, gain: 0.13, cutoff: 640 });
  }
}

/** Optical shutter & gimbal snap on camera preset change */
export function playPresetChange(): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng) return;

  playMechanicalImpact(eng, { thumpHz: 78, clickHz: 2300, thumpGain: 0.26, clickGain: 0.18 });
  playFoleyNoise(eng, { freqStart: 280, freqEnd: 660, duration: 0.26, gain: 0.24, q: 1.5, attack: 0.02 });
}

/** Precision aluminum latch + pneumatic slide for hardware Explode / Collapse */
export function playExplodeToggle(exploded: boolean): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng) return;

  if (exploded) {
    playMechanicalImpact(eng, { thumpHz: 92, clickHz: 3100, thumpGain: 0.44, clickGain: 0.22 });
    playFoleyNoise(eng, { freqStart: 180, freqEnd: 1150, duration: 0.44, gain: 0.36, q: 1.15, attack: 0.03 });
    playWarmVoice(eng, { freq: 130.81, freqEnd: 196, duration: 0.42, gain: 0.16, cutoff: 620, attack: 0.03 });
  } else {
    playMechanicalImpact(eng, { thumpHz: 76, clickHz: 2200, thumpGain: 0.42, clickGain: 0.2 });
    playFoleyNoise(eng, { freqStart: 950, freqEnd: 150, duration: 0.38, gain: 0.34, q: 1.15, attack: 0.02 });
    playWarmVoice(eng, { freq: 196, freqEnd: 110, duration: 0.38, gain: 0.16, cutoff: 540, attack: 0.02 });
  }
}

/** Editorial page detent + warm slide swell between slides 01..11 */
export function playSlideChange(): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng) return;

  playMechanicalImpact(eng, { thumpHz: 72, clickHz: 1900, thumpGain: 0.3, clickGain: 0.14 });
  playFoleyNoise(eng, { filterType: 'highpass', freqStart: 1200, freqEnd: 2600, duration: 0.16, gain: 0.16, q: 0.9, attack: 0.015 });
  playFoleyNoise(eng, { freqStart: 220, freqEnd: 740, duration: 0.36, gain: 0.26, q: 1.2, attack: 0.03 });
  playWarmVoice(eng, { freq: 220, duration: 0.38, gain: 0.12, cutoff: 820, attack: 0.03 });
  playWarmVoice(eng, { freq: 329.63, duration: 0.44, delay: 0.04, gain: 0.1, cutoff: 1050, attack: 0.04 });
}

/** Realistic broadsheet newspaper snap + wooden desk settle + warm editorial underscore */
export function playArchivalNewspaperCue(scenarioIdx: number): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng || eng.ctx.state !== 'running') return;

  const pitch = [130.81, 146.83, 164.81][(scenarioIdx - 1) % 3] || 130.81;

  // Crisp broadsheet paper snap + settle
  playFoleyNoise(eng, { filterType: 'highpass', freqStart: 1600, freqEnd: 950, duration: 0.26, gain: 0.26, q: 0.9, attack: 0.012 });
  playFoleyNoise(eng, { freqStart: 320, freqEnd: 180, duration: 0.42, delay: 0.04, gain: 0.28, q: 1.1, attack: 0.03 });
  playMechanicalImpact(eng, { thumpHz: 68, clickHz: 1500, delay: 0.06, thumpGain: 0.34, clickGain: 0.12 });
  // Deep warm editorial chord
  playWarmVoice(eng, { freq: pitch, duration: 1.35, gain: 0.16, cutoff: 540, attack: 0.14 });
  playWarmVoice(eng, { freq: pitch * 1.5, duration: 1.25, delay: 0.08, gain: 0.11, cutoff: 760, attack: 0.16 });
}

/** Stereo-panned 10-print photo-dump cascade matching physical photographs thrown onto the desk */
export function playArchivalDumpCue(): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng || eng.ctx.state !== 'running') return;

  // Staggered timing matching photoLayouts.ts 0..0.9s dump delays with alternating L/R stereo pan
  const hits = [
    { t: 0.04, pan: -0.65 },
    { t: 0.14, pan: 0.65 },
    { t: 0.24, pan: -0.15 },
    { t: 0.34, pan: 0.72 },
    { t: 0.45, pan: -0.72 },
    { t: 0.56, pan: 0.28 },
    { t: 0.67, pan: -0.42 },
    { t: 0.79, pan: 0.45 },
    { t: 0.91, pan: -0.3 },
    { t: 1.04, pan: 0.05 },
  ];

  hits.forEach(({ t, pan }, idx) => {
    // Air flutter before print lands
    playFoleyNoise(eng, {
      filterType: 'bandpass',
      freqStart: 620 + idx * 35,
      freqEnd: 240,
      duration: 0.18,
      delay: t,
      gain: 0.22,
      q: 1.3,
      attack: 0.015,
      pan,
      wetSend: 0.35,
    });
    // Cardstock slap onto broadsheet
    playMechanicalImpact(eng, {
      thumpHz: 78 + (idx % 4) * 8,
      clickHz: 1850 + (idx % 3) * 280,
      delay: t + 0.07,
      thumpGain: 0.26,
      clickGain: 0.14,
      pan,
    });
  });
}

/** Grand acoustic swell & crisp resolution chime into the HERO workspace */
export function playHeroRevealCue(): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng || eng.ctx.state !== 'running') return;

  playMechanicalImpact(eng, { thumpHz: 86, clickHz: 2400, thumpGain: 0.46, clickGain: 0.16 });
  playFoleyNoise(eng, { freqStart: 180, freqEnd: 1200, duration: 0.72, gain: 0.36, q: 1.0, attack: 0.05 });
  playWarmVoice(eng, { freq: 110, duration: 1.15, gain: 0.22, cutoff: 580, attack: 0.06 });
  playWarmVoice(eng, { freq: 164.81, duration: 1.05, delay: 0.04, gain: 0.16, cutoff: 820, attack: 0.07 });
  playWarmVoice(eng, { freq: 220, duration: 1.1, delay: 0.08, gain: 0.14, cutoff: 1100, attack: 0.08 });
  playWarmVoice(eng, { freq: 329.63, duration: 1.15, delay: 0.14, gain: 0.12, cutoff: 1450, attack: 0.1 });
}

/** Paper-gather swoosh + hollow wire-mesh dustbin catch + newsprint crinkle */
export function playDustbinThrowCue(): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng || eng.ctx.state !== 'running') return;

  // Rapid paper sweep off the desk
  playFoleyNoise(eng, {
    filterType: 'bandpass',
    freqStart: 950,
    freqEnd: 220,
    duration: 0.28,
    gain: 0.34,
    q: 1.15,
    attack: 0.02,
    wetSend: 0.35,
  });
  // Newsprint crinkle + wire basket rattle at impact
  playFoleyNoise(eng, {
    filterType: 'highpass',
    freqStart: 1850,
    freqEnd: 1100,
    duration: 0.2,
    delay: 0.18,
    gain: 0.24,
    q: 1.4,
    attack: 0.01,
    wetSend: 0.45,
  });
  playMechanicalImpact(eng, {
    thumpHz: 96,
    clickHz: 2700,
    delay: 0.18,
    thumpGain: 0.36,
    clickGain: 0.2,
  });
}

/** Crisp Swiss watchmaker micro-driver ratchet click during M2 screw threading */
export function playWatchmakerRatchetTick(screwIdx = 0): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng || eng.ctx.state !== 'running') return;

  const pan = screwIdx % 2 === 0 ? -0.28 : 0.28;
  playMechanicalImpact(eng, {
    thumpHz: 112 + (screwIdx % 4) * 14,
    clickHz: 3400 + (screwIdx % 4) * 320,
    thumpGain: 0.16,
    clickGain: 0.24,
    pan,
  });
}

/** Solid mechanical seat & anodized latch lock for micro-assembly stages */
export function playMicroAssemblySeatCue(stage: 'pcb' | 'heatsink' | 'shell'): void {
  if (!soundEnabled) return;
  const eng = getAudioEngine();
  if (!eng || eng.ctx.state !== 'running') return;

  if (stage === 'pcb') {
    playMechanicalImpact(eng, { thumpHz: 92, clickHz: 2200, thumpGain: 0.3, clickGain: 0.18 });
  } else if (stage === 'heatsink') {
    playMechanicalImpact(eng, { thumpHz: 108, clickHz: 2950, thumpGain: 0.34, clickGain: 0.22 });
    playWarmVoice(eng, { freq: 146.83, duration: 0.32, gain: 0.1, cutoff: 780, attack: 0.02 });
  } else {
    // Anodized aluminum top cover closing snap + gentle match-cut swell into Slide 01
    playMechanicalImpact(eng, { thumpHz: 78, clickHz: 3200, thumpGain: 0.44, clickGain: 0.24 });
    playFoleyNoise(eng, { filterType: 'bandpass', freqStart: 1200, freqEnd: 460, duration: 0.24, gain: 0.18, q: 1.5, attack: 0.01 });
    playWarmVoice(eng, { freq: 110, duration: 0.72, gain: 0.14, cutoff: 640, attack: 0.04 });
    playWarmVoice(eng, { freq: 220, duration: 0.68, delay: 0.04, gain: 0.11, cutoff: 980, attack: 0.05 });
  }
}
