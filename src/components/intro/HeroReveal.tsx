import * as React from 'react';
import gsap from 'gsap';

export interface HeroRevealProps {
  overlayRef: React.RefObject<HTMLDivElement>;
}

/**
 * Coordinates the final smooth reveal into the already-loaded HERO homepage
 * at 10.5 seconds (or immediately on reduced-motion / skip / fallback).
 */
export function runHeroRevealTransition(
  overlayEl: HTMLDivElement | null,
  onDone: () => void
): gsap.core.Timeline | null {
  if (!overlayEl) {
    onDone();
    return null;
  }

  // Immediately allow pointer events to pass through to the live HERO homepage
  overlayEl.style.pointerEvents = 'none';

  const tl = gsap.timeline({
    onComplete: onDone,
  });

  tl.to(overlayEl, {
    autoAlpha: 0,
    scale: 1.025,
    duration: 0.72,
    ease: 'power3.inOut',
  });

  return tl;
}

export const HeroRevealBackdrop: React.FC<HeroRevealProps> = () => null;
