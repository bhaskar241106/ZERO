import * as React from 'react';
import gsap from 'gsap';
import {
  getIntroScenarioAssets,
  preloadIntroAssets,
  type PreloadResult,
  type ScenarioAssetSet,
  type ScenarioId,
} from './assetManifest';
import {
  ScenarioController,
  buildScenarioTimeline,
  type ScenarioDomRefs,
} from './ScenarioController';
import { FinaleCollageStage } from './ArchivalCollageBoard';
import { DustbinTarget } from './DustbinTarget';
import { runHeroRevealTransition } from './HeroReveal';
import {
  playArchivalDumpCue,
  playArchivalNewspaperCue,
  playDustbinThrowCue,
  playHeroRevealCue,
} from '../../sound';

export interface HeroPreloaderProps {
  /** Called once the preloader has finished revealing the homepage and can unmount. */
  onComplete: () => void;
  /** Bypass immediately in automated screenshot capture mode (?capture=1). */
  bypass?: boolean;
}

const SCENARIOS_DURATION_SECONDS = 10.5;
const FINALE_COLLAGE_HOLD_SECONDS = 1.6;
const TOTAL_TIMELINE_SECONDS = SCENARIOS_DURATION_SECONDS + FINALE_COLLAGE_HOLD_SECONDS;

export const HeroPreloader: React.FC<HeroPreloaderProps> = ({
  onComplete,
  bypass = false,
}) => {
  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const progressBarRef = React.useRef<HTMLDivElement | null>(null);
  const collageRef = React.useRef<HTMLDivElement | null>(null);
  const dustbinRef = React.useRef<HTMLDivElement | null>(null);
  const refsMap = React.useRef<Partial<Record<ScenarioId, ScenarioDomRefs>>>({});
  const masterTlRef = React.useRef<gsap.core.Timeline | null>(null);
  const revealTlRef = React.useRef<gsap.core.Timeline | null>(null);
  const finishedRef = React.useRef(false);

  const [scenarios] = React.useState<ScenarioAssetSet[]>(() => getIntroScenarioAssets());
  const [preloadState, setPreloadState] = React.useState<PreloadResult | null>(null);
  const [activePhase, setActivePhase] = React.useState<string>('PREPARING ARCHIVE');
  const [binFilledCount, setBinFilledCount] = React.useState<number>(0);

  const handleRegisterRefs = React.useCallback((id: ScenarioId, refs: ScenarioDomRefs) => {
    refsMap.current[id] = refs;
  }, []);

  const finishImmediately = React.useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    masterTlRef.current?.kill();
    revealTlRef.current?.kill();
    playHeroRevealCue();
    revealTlRef.current = runHeroRevealTransition(overlayRef.current, onComplete);
  }, [onComplete]);

  // 1. Check bypass / reduced-motion and run preload + decode with max timeout
  React.useEffect(() => {
    if (bypass) {
      onComplete();
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const id = window.setTimeout(() => {
        finishImmediately();
      }, 150);
      return () => window.clearTimeout(id);
    }

    let cancelled = false;
    preloadIntroAssets(3500).then((result) => {
      if (cancelled) return;
      if (!result.readyForPlayback) {
        finishImmediately();
        return;
      }
      setPreloadState(result);
    });

    return () => {
      cancelled = true;
    };
  }, [bypass, onComplete, finishImmediately]);

  // 2. Keyboard Escape shortcut to skip intro cleanly
  React.useEffect(() => {
    if (bypass) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishImmediately();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bypass, finishImmediately]);

  // 3. Build and execute the single GSAP Master Timeline once assets are decoded
  React.useEffect(() => {
    if (bypass || !preloadState || finishedRef.current) return;

    const r1 = refsMap.current[1];
    const r2 = refsMap.current[2];
    const r3 = refsMap.current[3];
    if (!r1 || !r2 || !r3) {
      finishImmediately();
      return;
    }

    let localStarted = true;
    const ctx = gsap.context(() => {
      const master = gsap.timeline({
        onComplete: () => {
          if (!localStarted || finishedRef.current) return;
          finishImmediately();
        },
      });
      masterTlRef.current = master;

      if (progressBarRef.current) {
        master.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: TOTAL_TIMELINE_SECONDS, ease: 'none', transformOrigin: 'left center' },
          0
        );
      }

      // SCENARIO 01: 0.00s – 3.50s (0–2s newspaper_01, 2–3.08s dump, 3.12–3.5s throw to dustbin)
      master.add(
        buildScenarioTimeline({
          scenarioId: 1,
          refs: r1,
          dustbinEl: dustbinRef.current,
          clearAfter: true,
          onNewspaperStart: () => {
            setActivePhase('SCENARIO 01 // MADRAS CHRONICLE');
            playArchivalNewspaperCue(1);
          },
          onPhotoDumpStart: () => {
            setActivePhase('SCENARIO 01 // FIELD ARCHIVE DUMP');
            playArchivalDumpCue();
          },
          onDustbinThrow: () => {
            setActivePhase('SCENARIO 01 // ARCHIVING TO BIN');
            setBinFilledCount(1);
            playDustbinThrowCue();
          },
        }),
        0
      );

      // SCENARIO 02: 3.50s – 7.00s (3.5–5.5s newspaper_02, 5.5–6.58s dump, 6.62–7s throw to dustbin)
      master.add(
        buildScenarioTimeline({
          scenarioId: 2,
          refs: r2,
          dustbinEl: dustbinRef.current,
          clearAfter: true,
          onNewspaperStart: () => {
            setActivePhase('SCENARIO 02 // BOMBAY HERALD');
            playArchivalNewspaperCue(2);
          },
          onPhotoDumpStart: () => {
            setActivePhase('SCENARIO 02 // MONSOON ARCHIVE DUMP');
            playArchivalDumpCue();
          },
          onDustbinThrow: () => {
            setActivePhase('SCENARIO 02 // ARCHIVING TO BIN');
            setBinFilledCount(2);
            playDustbinThrowCue();
          },
        }),
        3.5
      );

      // SCENARIO 03: 7.00s – 10.50s (7–9s newspaper_03, 9–10.08s dump, 10.12–10.5s throw to dustbin)
      master.add(
        buildScenarioTimeline({
          scenarioId: 3,
          refs: r3,
          dustbinEl: dustbinRef.current,
          clearAfter: true,
          onNewspaperStart: () => {
            setActivePhase('SCENARIO 03 // CALCUTTA GAZETTE');
            playArchivalNewspaperCue(3);
          },
          onPhotoDumpStart: () => {
            setActivePhase('SCENARIO 03 // FINAL ARCHIVE BURST');
            playArchivalDumpCue();
          },
          onDustbinThrow: () => {
            setActivePhase('SCENARIO 03 // ARCHIVING TO BIN');
            setBinFilledCount(3);
            playDustbinThrowCue();
          },
        }),
        7.0
      );

      // 10.50s FINALE: Hide dustbin & reveal Unified Collage of All 3 Newspaper Cuttings + Prints
      if (collageRef.current) {
        const collageItems = collageRef.current.querySelectorAll('[data-collage-item="true"]');
        if (dustbinRef.current) {
          master.to(
            dustbinRef.current,
            { autoAlpha: 0, duration: 0.25, ease: 'power2.out' },
            SCENARIOS_DURATION_SECONDS
          );
        }
        master.set(collageRef.current, { display: 'flex', autoAlpha: 1 }, SCENARIOS_DURATION_SECONDS);
        master.call(
          () => {
            setActivePhase('FINAL ARCHIVE // ALL 3 PRESS CUTTINGS');
            playArchivalNewspaperCue(3);
          },
          undefined,
          SCENARIOS_DURATION_SECONDS + 0.01
        );
        master.fromTo(
          collageItems,
          { autoAlpha: 0, scale: 0.88, y: 24 },
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.045,
            ease: 'power3.out',
          },
          SCENARIOS_DURATION_SECONDS
        );
        master.set({}, {}, TOTAL_TIMELINE_SECONDS);
      }
    }, overlayRef);

    // Guaranteed failsafe so visitor is never trapped
    const failsafeId = window.setTimeout(() => {
      finishImmediately();
    }, 14500);

    return () => {
      localStarted = false;
      window.clearTimeout(failsafeId);
      masterTlRef.current = null;
      ctx.revert();
    };
  }, [bypass, preloadState, finishImmediately]);

  if (bypass) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-label="HERO Editorial Introduction"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #F6F1E7 0%, #EAE1D0 60%, #DDD1BC 100%)',
      }}
      className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden select-none text-[#1F1A15]"
    >
      {/* Subtle Archival Paper Hairline Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-5 border border-[#8E7D65]/30"
      />

      {/* Top Minimal Light Editorial Masthead */}
      <header className="relative z-30 flex items-center justify-between px-6 sm:px-9 pt-5 sm:pt-7">
        <div className="flex items-center gap-3">
          <span className="inline-block w-2 h-2 bg-[#B45309]" />
          <span className="font-editorial text-lg sm:text-xl font-bold tracking-[0.14em] text-[#1F1A15]">
            HERO
          </span>
          <span className="hidden sm:inline font-mono text-[10px] tracking-[0.2em] text-[#6B5E4E]">
            // INDIAN ARCHIVAL PROLOGUE
          </span>
        </div>

        <button
          type="button"
          onClick={finishImmediately}
          className="pointer-events-auto px-3 py-1 border border-[#9E8B70] bg-[#FAF6EE]/90 hover:bg-white font-mono text-[10px] font-semibold tracking-[0.16em] text-[#2C241B] transition-colors cursor-pointer shadow-sm"
        >
          SKIP INTRO [ESC]
        </button>
      </header>

      {/* Center Stage: 3 Isolated Scenarios + Final 3-Newspaper Collage */}
      <main className="relative flex-1 min-h-0 flex items-center justify-center">
        {!preloadState && (
          <div className="flex flex-col items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-[#5C5144]">
            <span>DECODING ARCHIVAL PLATES</span>
            <div className="w-40 h-[1px] bg-[#9E8B70]/30 overflow-hidden">
              <div className="w-1/2 h-full bg-[#B45309] animate-pulse" />
            </div>
          </div>
        )}

        <DustbinTarget binRef={dustbinRef} filledCount={binFilledCount} />

        {scenarios.map((scenario) => (
          <ScenarioController
            key={scenario.scenarioId}
            scenario={scenario}
            failedUrls={preloadState?.failedUrls ?? new Set()}
            onRegisterRefs={handleRegisterRefs}
          />
        ))}

        <FinaleCollageStage scenarios={scenarios} collageRef={collageRef} />
      </main>

      {/* Bottom Editorial Folio Status + Progress Hairline */}
      <footer className="relative z-30 px-6 sm:px-9 pb-5 sm:pb-6 flex flex-col gap-2.5">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#5C5144] font-semibold">
          <span>{activePhase}</span>
          <span>3 PRESS CUTTINGS · 10.5S SEQUENCE</span>
        </div>
        <div className="w-full h-[2px] bg-[#9E8B70]/25 overflow-hidden">
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0)' }}
            className="w-full h-full bg-[#B45309] origin-left"
          />
        </div>
      </footer>
    </div>
  );
};
