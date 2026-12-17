import type { ScenarioId } from './assetManifest';

export interface PhotoMotionSlot {
  /** Starting off-screen offset (CSS length e.g. '-115vw', '90vh') */
  fromX: string;
  fromY: string;
  /** Final resting offset from stage center (CSS length in vw/vh for full responsiveness) */
  toX: string;
  toY: string;
  fromRot: number;
  toRot: number;
  fromScale: number;
  toScale: number;
  /** Start time within the 1.50s photo dump phase (seconds, 0..0.95) */
  delay: number;
  /** Flight duration (seconds), delay + duration <= 1.50 */
  duration: number;
  zIndex: number;
}

/**
 * Three distinct, art-directed physical print compositions.
 * Each slot launches from left, right, top, bottom, or diagonal paths and lands
 * within the exact 1.50s dump window so every scenario finishes on beat.
 */
export const SCENARIO_PHOTO_LAYOUTS: Record<ScenarioId, PhotoMotionSlot[]> = {
  // SCENARIO 01 — Editorial Fan & Diagonal Scatter (2.0s – 3.08s, then dustbin sweep 3.12s – 3.5s)
  1: [
    { fromX: '-110vw', fromY: '-40vh', toX: '-21vw', toY: '-16vh', fromRot: -34, toRot: -11, fromScale: 1.42, toScale: 0.96, delay: 0.0, duration: 0.4, zIndex: 11 },
    { fromX: '110vw', fromY: '-35vh', toX: '22vw', toY: '-18vh', fromRot: 32, toRot: 9, fromScale: 1.38, toScale: 0.92, delay: 0.07, duration: 0.38, zIndex: 12 },
    { fromX: '-10vw', fromY: '-110vh', toX: '-4vw', toY: '-22vh', fromRot: 22, toRot: -4, fromScale: 1.48, toScale: 0.94, delay: 0.14, duration: 0.38, zIndex: 13 },
    { fromX: '115vw', fromY: '15vh', toX: '25vw', toY: '7vh', fromRot: -28, toRot: 14, fromScale: 1.36, toScale: 0.9, delay: 0.21, duration: 0.38, zIndex: 14 },
    { fromX: '-115vw', fromY: '25vh', toX: '-24vw', toY: '12vh', fromRot: 26, toRot: -13, fromScale: 1.4, toScale: 0.95, delay: 0.28, duration: 0.38, zIndex: 15 },
    { fromX: '20vw', fromY: '112vh', toX: '9vw', toY: '21vh', fromRot: -24, toRot: 6, fromScale: 1.46, toScale: 0.98, delay: 0.35, duration: 0.38, zIndex: 16 },
    { fromX: '-95vw', fromY: '95vh', toX: '-11vw', toY: '19vh', fromRot: 30, toRot: -7, fromScale: 1.38, toScale: 0.92, delay: 0.43, duration: 0.36, zIndex: 17 },
    { fromX: '95vw', fromY: '-95vh', toX: '14vw', toY: '-5vh', fromRot: -22, toRot: 5, fromScale: 1.44, toScale: 0.96, delay: 0.51, duration: 0.36, zIndex: 18 },
    { fromX: '-95vw', fromY: '-95vh', toX: '-13vw', toY: '-2vh', fromRot: 19, toRot: -5, fromScale: 1.35, toScale: 0.94, delay: 0.59, duration: 0.36, zIndex: 19 },
    { fromX: '15vw', fromY: '-112vh', toX: '2vw', toY: '4vh', fromRot: -18, toRot: 3, fromScale: 1.5, toScale: 1.02, delay: 0.68, duration: 0.38, zIndex: 20 },
  ],

  // SCENARIO 02 — Asymmetric Desk Toss & Monsoon Stack (5.5s – 6.58s, then dustbin sweep 6.62s – 7.0s)
  2: [
    { fromX: '112vw', fromY: '-50vh', toX: '19vw', toY: '-21vh', fromRot: 28, toRot: 12, fromScale: 1.44, toScale: 0.94, delay: 0.0, duration: 0.38, zIndex: 11 },
    { fromX: '-112vw', fromY: '45vh', toX: '-23vw', toY: '17vh', fromRot: -30, toRot: -9, fromScale: 1.4, toScale: 0.95, delay: 0.07, duration: 0.4, zIndex: 12 },
    { fromX: '18vw', fromY: '-112vh', toX: '4vw', toY: '-20vh', fromRot: -24, toRot: 5, fromScale: 1.48, toScale: 0.92, delay: 0.14, duration: 0.38, zIndex: 13 },
    { fromX: '-24vw', fromY: '112vh', toX: '-8vw', toY: '21vh', fromRot: 25, toRot: -12, fromScale: 1.38, toScale: 0.96, delay: 0.21, duration: 0.38, zIndex: 14 },
    { fromX: '-115vw', fromY: '-10vh', toX: '-20vw', toY: '-7vh', fromRot: 32, toRot: 7, fromScale: 1.34, toScale: 0.9, delay: 0.28, duration: 0.38, zIndex: 15 },
    { fromX: '115vw', fromY: '30vh', toX: '24vw', toY: '12vh', fromRot: -26, toRot: -8, fromScale: 1.42, toScale: 0.94, delay: 0.36, duration: 0.36, zIndex: 16 },
    { fromX: '-90vw', fromY: '-95vh', toX: '-11vw', toY: '-14vh', fromRot: -20, toRot: 11, fromScale: 1.46, toScale: 0.91, delay: 0.44, duration: 0.36, zIndex: 17 },
    { fromX: '92vw', fromY: '92vh', toX: '13vw', toY: '16vh', fromRot: 22, toRot: -6, fromScale: 1.36, toScale: 0.98, delay: 0.52, duration: 0.36, zIndex: 18 },
    { fromX: '-5vw', fromY: '-110vh', toX: '10vw', toY: '-3vh', fromRot: 16, toRot: 4, fromScale: 1.44, toScale: 0.95, delay: 0.6, duration: 0.36, zIndex: 19 },
    { fromX: '-98vw', fromY: '8vh', toX: '-3vw', toY: '5vh', fromRot: -15, toRot: -2.5, fromScale: 1.52, toScale: 1.03, delay: 0.68, duration: 0.38, zIndex: 20 },
  ],

  // SCENARIO 03 — Energetic Concentric Explosion & Final Collage (9.0s – 10.08s, then dustbin sweep 10.12s – 10.5s)
  3: [
    { fromX: '0vw', fromY: '-112vh', toX: '-16vw', toY: '-19vh', fromRot: -26, toRot: -8, fromScale: 1.45, toScale: 0.95, delay: 0.0, duration: 0.38, zIndex: 11 },
    { fromX: '0vw', fromY: '112vh', toX: '17vw', toY: '19vh', fromRot: 26, toRot: 10, fromScale: 1.45, toScale: 0.94, delay: 0.07, duration: 0.38, zIndex: 12 },
    { fromX: '-115vw', fromY: '0vh', toX: '-25vw', toY: '3vh', fromRot: 30, toRot: -14, fromScale: 1.38, toScale: 0.92, delay: 0.14, duration: 0.36, zIndex: 13 },
    { fromX: '115vw', fromY: '0vh', toX: '25vw', toY: '-4vh', fromRot: -30, toRot: 13, fromScale: 1.38, toScale: 0.92, delay: 0.21, duration: 0.36, zIndex: 14 },
    { fromX: '98vw', fromY: '-96vh', toX: '16vw', toY: '-18vh', fromRot: 22, toRot: -5, fromScale: 1.42, toScale: 0.96, delay: 0.28, duration: 0.36, zIndex: 15 },
    { fromX: '-98vw', fromY: '96vh', toX: '-17vw', toY: '18vh', fromRot: -22, toRot: 6, fromScale: 1.42, toScale: 0.96, delay: 0.35, duration: 0.36, zIndex: 16 },
    { fromX: '-96vw', fromY: '-96vh', toX: '-8vw', toY: '-8vh', fromRot: 18, toRot: 9, fromScale: 1.48, toScale: 0.93, delay: 0.43, duration: 0.36, zIndex: 17 },
    { fromX: '96vw', fromY: '96vh', toX: '10vw', toY: '9vh', fromRot: -18, toRot: -7, fromScale: 1.48, toScale: 0.95, delay: 0.51, duration: 0.36, zIndex: 18 },
    { fromX: '-25vw', fromY: '112vh', toX: '-3vw', toY: '15vh', fromRot: 14, toRot: -4, fromScale: 1.36, toScale: 0.98, delay: 0.59, duration: 0.36, zIndex: 19 },
    { fromX: '25vw', fromY: '-112vh', toX: '1vw', toY: '-1vh', fromRot: -16, toRot: 2.2, fromScale: 1.54, toScale: 1.04, delay: 0.68, duration: 0.38, zIndex: 20 },
  ],
};
