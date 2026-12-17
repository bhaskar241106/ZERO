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
import { runHeroRevealTransition } from './HeroReveal';
import {
  playArchivalDumpCue,
  playArchivalNewspaperCue,
  playHeroRevealCue,
} from '../../sound';

export interface HeroPreloaderProps {
  /** Called once the preloader has finished revealing the homepage and can unmount. */
  onComplete: () => void;
  /** Bypass immediately in automated screenshot capture mode (?capture=1). */
  bypass?: boolean;
}

const TOTAL_INTRO_SECONDS = 10.5;

export const HeroPreloader: React.FC<HeroPreloaderProps> = ({
  onComplete,
  bypass = false,
}) => {
  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const progressBarRef = React.useRef<HTMLDivElement | null>(null);
  const refsMap = React.useRef<Partial<Record<ScenarioId, ScenarioDomRefs>>>({});
  const masterTlRef = React.useRef<gsap.core.Timeline | null>(null);
  const revealTlRef = React.useRef<gsap.core.Timeline | null>(null);
  const finishedRef = React.useRef(false);

  const [scenarios] = React.useState<ScenarioAssetSet[]>(() => getIntroScenarioAssets());
  const [preloadState, setPreloadState] = React.useState<PreloadResult | null>(null);
  const [activePhase, setActivePhase] = React.useState<string>('PREPARING ARCHIVE');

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
        // Prioritize homepage reveal over infinite loading if critical assets stall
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

  // 3. Build and execute the single 10.5s GSAP Master Timeline once assets are decoded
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

      // Subtle 10.5s bottom editorial progress hairline
      if (progressBarRef.current) {
        master.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: TOTAL_INTRO_SECONDS, ease: 'none', transformOrigin: 'left center' },
          0
        );
      }

      // SCENARIO 01: 0.00s – 3.50s (0–2s newspaper_01, 2–3.5s photo_01_01..10)
      master.add(
        buildScenarioTimeline({
          scenarioId: 1,
          refs: r1,
          clearAfter: true,
          onNewspaperStart: () => {
            setActivePhase('SCENARIO 01 // MADRAS CHRONICLE');
            playArchivalNewspaperCue(1);
          },
          onPhotoDumpStart: () => {
            setActivePhase('SCENARIO 01 // FIELD ARCHIVE DUMP');
            playArchivalDumpCue();
          },
        }),
        0
      );

      // SCENARIO 02: 3.50s – 7.00s (3.5–5.5s newspaper_02, 5.5–7s photo_02_01..10)
      master.add(
        buildScenarioTimeline({
          scenarioId: 2,
          refs: r2,
          clearAfter: true,
          onNewspaperStart: () => {
            setActivePhase('SCENARIO 02 // BOMBAY HERALD');
            playArchivalNewspaperCue(2);
          },
          onPhotoDumpStart: () => {
            setActivePhase('SCENARIO 02 // MONSOON ARCHIVE DUMP');
            playArchivalDumpCue();
          },
        }),
        3.5
      );

      // SCENARIO 03: 7.00s – 10.50s (7–9s newspaper_03, 9–10.5s photo_03_01..10)
      master.add(
        buildScenarioTimeline({
          scenarioId: 3,
          refs: r3,
          clearAfter: false,
          onNewspaperStart: () => {
            setActivePhase('SCENARIO 03 // CALCUTTA GAZETTE');
            playArchivalNewspaperCue(3);
          },
          onPhotoDumpStart: () => {
            setActivePhase('SCENARIO 03 // FINAL ARCHIVE BURST');
            playArchivalDumpCue();
          },
        }),
        7.0
      );
    }, overlayRef);

    // Guaranteed failsafe: never leave visitor trapped past 12.5s even if browser throttles timers
    const failsafeId = window.setTimeout(() => {
      finishImmediately();
    }, 12500);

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
          'radial-gradient(circle at 50% 44%, #251F19 0%, #17130F 58%, #0E0B09 100%)',
      }}
      className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden select-none text-[#E8DFCE]"
    >
      {/* Subtle Archival Paper Vignette & Hairline Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-5 border border-[#C8B89E]/20"
      />

      {/* Top Minimal Editorial Masthead */}
      <header className="relative z-30 flex items-center justify-between px-6 sm:px-9 pt-5 sm:pt-7">
        <div className="flex items-center gap-3">
          <span className="inline-block w-2 h-2 bg-[#C8A97E]" />
          <span className="font-editorial text-lg sm:text-xl font-semibold tracking-[0.14em] text-[#EFE6D5]">
            HERO
          </span>
          <span className="hidden sm:inline font-mono text-[10px] tracking-[0.2em] text-[#A89880]">
            // INDIAN ARCHIVAL PROLOGUE
          </span>
        </div>

        <button
          type="button"
          onClick={finishImmediately}
          className="pointer-events-auto px-3 py-1 border border-[#C8B89E]/35 bg-[#1C1713]/80 hover:bg-[#2A231C] font-mono text-[10px] tracking-[0.16em] text-[#DFD2BC] transition-colors cursor-pointer"
        >
          SKIP INTRO [ESC]
        </button>
      </header>

      {/* Center Stage: 3 Isolated Scenarios */}
      <main className="relative flex-1 min-h-0 flex items-center justify-center">
        {!preloadState && (
          <div className="flex flex-col items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-[#B8A88E]">
            <span>DECODING ARCHIVAL PLATES</span>
            <div className="w-40 h-[1px] bg-[#C8B89E]/20 overflow-hidden">
              <div className="w-1/2 h-full bg-[#C8A97E] animate-pulse" />
            </div>
          </div>
        )}

        {scenarios.map((scenario) => (
          <ScenarioController
            key={scenario.scenarioId}
            scenario={scenario}
            failedUrls={preloadState?.failedUrls ?? new Set()}
            onRegisterRefs={handleRegisterRefs}
          />
        ))}
      </main>

      {/* Bottom Editorial Folio Status + 10.5s Progress Hairline */}
      <footer className="relative z-30 px-6 sm:px-9 pb-5 sm:pb-6 flex flex-col gap-2.5">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#B5A48B]">
          <span>{activePhase}</span>
          <span>10.5S ARCHIVAL SEQUENCE</span>
        </div>
        <div className="w-full h-[2px] bg-[#C8B89E]/15 overflow-hidden">
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0)' }}
            className="w-full h-full bg-[#C8A97E] origin-left"
          />
        </div>
      </footer>
    </div>
  );
};
