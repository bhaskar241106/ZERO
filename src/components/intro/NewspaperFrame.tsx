import * as React from 'react';

export interface NewspaperFrameProps {
  imageUrl: string;
  title: string;
  folioCode: string;
  locationLine: string;
  frameRef: React.RefObject<HTMLDivElement>;
}

/**
 * Centered vintage broadsheet display with aspect-ratio preservation,
 * warm archival newsprint framing, and GSAP zoom/entrance ref.
 */
export const NewspaperFrame: React.FC<NewspaperFrameProps> = ({
  imageUrl,
  title,
  folioCode,
  locationLine,
  frameRef,
}) => {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div
      ref={frameRef}
      style={{ willChange: 'transform, opacity' }}
      className="relative z-[5] flex flex-col items-center justify-center max-w-[84vw] sm:max-w-[min(72vw,540px)] opacity-0"
    >
      {/* Editorial Top Folio Tag */}
      <div className="w-full flex items-center justify-between gap-3 px-1 pb-1.5 text-[10px] tracking-[0.18em] uppercase text-[#C9B99F]/85 font-mono">
        <span>{folioCode}</span>
        <span className="hidden sm:inline truncate">{locationLine}</span>
      </div>

      {/* Physical Newsprint Cutting Surface */}
      <div
        className="relative p-2 sm:p-2.5 bg-[#E6DCC8] border border-[#9E8B70]/50 shadow-[0_28px_70px_-14px_rgba(0,0,0,0.88),0_4px_18px_rgba(0,0,0,0.5)]"
      >
        {!imgError ? (
          <img
            src={imageUrl}
            alt={title}
            draggable={false}
            onError={() => setImgError(true)}
            className="block w-auto h-auto max-w-[min(78vw,500px)] max-h-[62vh] sm:max-h-[68vh] object-contain select-none sepia-[0.12] contrast-[1.03]"
          />
        ) : (
          <div className="w-[min(76vw,440px)] aspect-[3/4] bg-[#E8DFCE] border border-[#2B241D]/60 p-6 flex flex-col justify-between text-[#1F1A15]">
            <div className="border-b-2 border-[#1F1A15] pb-3 text-center">
              <div className="font-editorial text-2xl sm:text-3xl font-bold tracking-wider">{title}</div>
              <div className="font-mono text-[10px] tracking-widest text-[#5C5043] mt-1">{locationLine}</div>
            </div>
            <div className="my-auto text-center font-editorial italic text-lg text-[#3D3329]">
              Archival Press Edition · HERO Emergency Infrastructure
            </div>
            <div className="border-t border-[#1F1A15]/40 pt-2 font-mono text-[10px] flex justify-between text-[#5C5043]">
              <span>{folioCode}</span>
              <span>INDIA EDITION</span>
            </div>
          </div>
        )}

        {/* Subtle Paper Grain & Fold Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/15 mix-blend-multiply"
        />
      </div>
    </div>
  );
};
