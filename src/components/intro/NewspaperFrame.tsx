import * as React from 'react';

export interface NewspaperFrameProps {
  imageUrl: string;
  title: string;
  folioCode: string;
  locationLine: string;
  frameRef: React.RefObject<HTMLDivElement>;
}

/**
 * Centered vintage newspaper cutting display with serrated newsprint trim,
 * corner archival tape accents, aspect-ratio preservation, and GSAP zoom ref.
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
      {/* Editorial Top Folio Tag (dark ink on light archival table) */}
      <div className="w-full flex items-center justify-between gap-3 px-1 pb-1.5 text-[10px] tracking-[0.18em] uppercase text-[#5A4D3E] font-mono font-semibold">
        <span>{folioCode}</span>
        <span className="hidden sm:inline truncate">{locationLine}</span>
      </div>

      {/* Physical Newspaper Cutting Surface with Subtle Corner Drafting Tape */}
      <div className="relative p-2 sm:p-3 bg-[#EDE4D2] border border-[#9E8B70]/65 shadow-[0_22px_50px_-14px_rgba(32,24,16,0.34),0_4px_14px_rgba(32,24,16,0.18)]">
        {/* Corner Archival Masking Tape Strips */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 -left-3 w-10 h-3.5 bg-[#DFD1B4]/85 border border-[#B5A07D]/45 -rotate-[22deg] shadow-sm"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 -right-3 w-10 h-3.5 bg-[#DFD1B4]/85 border border-[#B5A07D]/45 rotate-[22deg] shadow-sm"
        />

        {/* Serrated Newsprint Cutting Top Edge */}
        <div
          aria-hidden="true"
          className="w-full h-1.5 -mt-1 mb-1 opacity-55"
          style={{
            backgroundImage:
              'linear-gradient(135deg, #D5C6AA 50%, transparent 50%), linear-gradient(225deg, #D5C6AA 50%, transparent 50%)',
            backgroundSize: '8px 6px',
            backgroundRepeat: 'repeat-x',
          }}
        />

        {!imgError ? (
          <img
            src={imageUrl}
            alt={title}
            draggable={false}
            onError={() => setImgError(true)}
            className="block w-auto h-auto max-w-[min(78vw,500px)] max-h-[60vh] sm:max-h-[66vh] object-contain select-none sepia-[0.1] contrast-[1.03]"
          />
        ) : (
          <div className="w-[min(76vw,440px)] aspect-[3/4] bg-[#E8DFCE] border border-[#2B241D]/60 p-6 flex flex-col justify-between text-[#1F1A15]">
            <div className="border-b-2 border-[#1F1A15] pb-3 text-center">
              <div className="font-editorial text-2xl sm:text-3xl font-bold tracking-wider">{title}</div>
              <div className="font-mono text-[10px] tracking-widest text-[#5C5043] mt-1">{locationLine}</div>
            </div>
            <div className="my-auto text-center font-editorial italic text-lg text-[#3D3329]">
              Archival Press Cutting · HERO Infrastructure
            </div>
            <div className="border-t border-[#1F1A15]/40 pt-2 font-mono text-[10px] flex justify-between text-[#5C5043]">
              <span>{folioCode}</span>
              <span>INDIA EDITION</span>
            </div>
          </div>
        )}

        {/* Serrated Newsprint Cutting Bottom Edge */}
        <div
          aria-hidden="true"
          className="w-full h-1.5 mt-1 -mb-1 opacity-55"
          style={{
            backgroundImage:
              'linear-gradient(45deg, transparent 50%, #D5C6AA 50%), linear-gradient(-45deg, transparent 50%, #D5C6AA 50%)',
            backgroundSize: '8px 6px',
            backgroundRepeat: 'repeat-x',
          }}
        />
      </div>
    </div>
  );
};
