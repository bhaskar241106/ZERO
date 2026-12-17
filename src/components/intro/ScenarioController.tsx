import * as React from 'react';
import gsap from 'gsap';
import type { ScenarioAssetSet, ScenarioId } from './assetManifest';
import { NewspaperFrame } from './NewspaperFrame';
import { PhotoDump } from './PhotoDump';
import { SCENARIO_PHOTO_LAYOUTS } from './photoLayouts';

export interface ScenarioDomRefs {
  stage: HTMLDivElement | null;
  newspaper: HTMLDivElement | null;
  photos: Array<HTMLDivElement | null>;
}

export interface ScenarioControllerProps {
  scenario: ScenarioAssetSet;
  failedUrls: Set<string>;
  onRegisterRefs: (scenarioId: ScenarioId, refs: ScenarioDomRefs) => void;
}

/**
 * Independent scenario stage holding one initial NewspaperFrame and its
 * isolated set of ~10 PhotoDump photographs.
 */
export const ScenarioController: React.FC<ScenarioControllerProps> = ({
  scenario,
  failedUrls,
  onRegisterRefs,
}) => {
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const newspaperRef = React.useRef<HTMLDivElement | null>(null);
  const photoRefs = React.useRef<Array<HTMLDivElement | null>>([]);

  const setPhotoRef = React.useCallback((index: number, el: HTMLDivElement | null) => {
    photoRefs.current[index] = el;
  }, []);

  React.useLayoutEffect(() => {
    onRegisterRefs(scenario.scenarioId, {
      stage: stageRef.current,
      newspaper: newspaperRef.current,
      photos: photoRefs.current,
    });
  }, [scenario.scenarioId, onRegisterRefs]);

  return (
    <div
      ref={stageRef}
      data-scenario={scenario.scenarioId}
      style={{ display: 'none', opacity: 0 }}
      className="absolute inset-0 flex items-center justify-center overflow-hidden px-4 py-8"
    >
      <NewspaperFrame
        imageUrl={scenario.newspaperUrl}
        title={scenario.editionTitle}
        folioCode={scenario.folioCode}
        locationLine={scenario.locationLine}
        frameRef={newspaperRef}
      />
      <PhotoDump
        scenarioId={scenario.scenarioId}
        photos={scenario.photos}
        failedUrls={failedUrls}
        setPhotoRef={setPhotoRef}
      />
    </div>
  );
};

/**
 * Builds an isolated, strictly 3.50-second GSAP sub-timeline for a single scenario:
 *  - 0.00s -> 2.00s: Initial newspaper appearance + subtle cinematic zoom
 *  - 2.00s -> 3.50s: Staggered multidirectional photo dump onto the newspaper
 */
export function buildScenarioTimeline({
  scenarioId,
  refs,
  dustbinEl,
  clearAfter,
  onNewspaperStart,
  onPhotoDumpStart,
  onDustbinThrow,
  onComplete,
}: {
  scenarioId: ScenarioId;
  refs: ScenarioDomRefs;
  dustbinEl?: HTMLDivElement | null;
  clearAfter: boolean;
  onNewspaperStart?: () => void;
  onPhotoDumpStart?: () => void;
  onDustbinThrow?: () => void;
  onComplete?: () => void;
}): gsap.core.Timeline {
  const tl = gsap.timeline({
    onComplete,
  });

  const layout = SCENARIO_PHOTO_LAYOUTS[scenarioId];
  const { stage, newspaper, photos } = refs;

  if (!stage) {
    tl.to({}, { duration: 3.5 });
    return tl;
  }

  // Activate current scenario cleanly at t=0 (keep 3D CAD bin invisible until scenario completes, preserving WebGL buffer size)
  tl.set(stage, { display: 'flex', autoAlpha: 1 }, 0);
  if (dustbinEl) {
    tl.set(dustbinEl, { autoAlpha: 0, y: 44, scaleX: 1, scaleY: 1 }, 0);
  }
  if (onNewspaperStart) {
    tl.call(onNewspaperStart, undefined, 0.01);
  }

  // 0.00s – 2.00s: Initial Newspaper Frame entrance + subtle cinematic zoom
  if (newspaper) {
    tl.fromTo(
      newspaper,
      { autoAlpha: 0, scale: 0.92, y: 18, x: 0, rotation: 0 },
      { autoAlpha: 1, scale: 0.98, y: 0, duration: 0.55, ease: 'power3.out' },
      0
    );
    tl.to(
      newspaper,
      { scale: 1.055, duration: 2.0, ease: 'power1.inOut' },
      0
    );
  }

  // 2.00s – 3.08s: Multidirectional Staggered Photo Dump
  if (onPhotoDumpStart) {
    tl.call(onPhotoDumpStart, undefined, 2.0);
  }

  photos.forEach((photoEl, idx) => {
    if (!photoEl) return;
    const slot = layout[idx % layout.length];
    tl.fromTo(
      photoEl,
      {
        autoAlpha: 0,
        x: slot.fromX,
        y: slot.fromY,
        rotation: slot.fromRot,
        scale: slot.fromScale,
        filter: 'blur(4px)',
      },
      {
        autoAlpha: 1,
        x: slot.toX,
        y: slot.toY,
        rotation: slot.toRot,
        scale: slot.toScale,
        filter: 'blur(0px)',
        duration: slot.duration,
        ease: 'power3.out',
        clearProps: 'filter',
      },
      2.0 + slot.delay
    );
  });

  // 3.04s: Reveal the 3D AutoCAD dustbin ONLY after the scenario completes
  if (dustbinEl) {
    tl.fromTo(
      dustbinEl,
      { autoAlpha: 0, y: 44 },
      { autoAlpha: 0.92, y: 0, duration: 0.16, ease: 'power2.out' },
      3.04
    );
  }

  // 3.12s – 3.48s: Sweep & throw everything (newspaper + all photos) into the 3D CAD dustbin
  const throwStart = 3.12;
  if (onDustbinThrow) {
    tl.call(onDustbinThrow, undefined, throwStart);
  }

  photos.forEach((photoEl, idx) => {
    if (!photoEl) return;
    const spin = idx % 2 === 0 ? -38 : 38;
    tl.to(
      photoEl,
      {
        x: 0,
        y: '44vh',
        scale: 0.12,
        rotation: spin,
        filter: 'blur(3.5px)',
        autoAlpha: 0,
        duration: 0.34,
        ease: 'power2.in',
      },
      throwStart + idx * 0.008
    );
  });

  if (newspaper) {
    tl.to(
      newspaper,
      {
        x: 0,
        y: '44vh',
        scale: 0.11,
        rotation: scenarioId % 2 === 0 ? 18 : -18,
        filter: 'blur(3.5px)',
        autoAlpha: 0,
        duration: 0.35,
        ease: 'power2.in',
      },
      throwStart + 0.03
    );
  }

  // Subtle recoil catch on the 3D CAD dustbin, then hide cleanly before next scenario
  if (dustbinEl) {
    tl.to(
      dustbinEl,
      {
        scaleX: 1.08,
        scaleY: 0.92,
        duration: 0.11,
        ease: 'power2.out',
      },
      throwStart + 0.22
    ).to(
      dustbinEl,
      {
        scaleX: 1,
        scaleY: 1,
        autoAlpha: 0,
        y: 28,
        duration: 0.15,
        ease: 'power2.in',
      },
      throwStart + 0.33
    );
  }

  // Pin exact 3.50s scenario boundary
  if (clearAfter) {
    tl.set(stage, { autoAlpha: 0, display: 'none' }, 3.5);
  } else {
    tl.set({}, {}, 3.5);
  }

  return tl;
}
