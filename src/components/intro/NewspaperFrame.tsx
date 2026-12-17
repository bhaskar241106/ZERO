import * as React from 'react';

export interface NewspaperFrameProps {
  imageUrl: string;
  title: string;
  folioCode: string;
  locationLine: string;
  frameRef: React.RefObject<HTMLDivElement>;
}

/**
 * Centered vintage newspaper cutting mounted inside a realistic dark-teak
 * hardwood & bevel-cut cotton matboard museum frame (no AI glow).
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
      className="relative z-[5] flex flex-col items-center justify-center max-w-[84vw] sm:max-w-[min(74vw,540px)] opacity-0"
    >
      {/* Editorial Top Folio Tag */}
      <div className="w-full flex items-center justify-between gap-3 px-1 pb-1.5 text-[10px] tracking-[0.18em] uppercase text-[#5A4D3E] font-mono font-semibold">
        <span>{folioCode}</span>
        <span className="hidden sm:inline truncate">{locationLine}</span>
      </div>

      {/* Realistic Seasoned Teak Hardwood Outer Frame */}
      <div
        className="relative p-[10px] sm:p-[13px] shadow-[0_24px_48px_-14px_rgba(24,18,12,0.42),0_6px_16px_rgba(24,18,12,0.22)]"
        style={{
          background:
            'linear-gradient(135deg, #4B3523 0%, #372517 48%, #2B1C11 100%)',
          border: '1px solid #22160D',
          boxShadow:
            'inset 0 1px 1px rgba(255,235,205,0.16), inset 0 -2px 3px rgba(0,0,0,0.45), 0 24px 48px -14px rgba(24,18,12,0.42), 0 6px 16px rgba(24,18,12,0.22)',
        }}
      >
        {/* Subtle Mitered Wood Grain Lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] border border-[#6C4F37]/35"
        />

        {/* Aged Brass Inner Fillet Inlay */}
        <div className="border border-[#9A7A45]/80 p-[2px] bg-[#6E5329]/30">
          {/* Bevel-Cut Off-White Cotton Rag Matboard */}
          <div
            className="relative p-2.5 sm:p-4 bg-[#EFE7D6]"
            style={{
              boxShadow: 'inset 0 2px 6px rgba(24,18,12,0.28), inset 0 0 0 1px rgba(120,104,84,0.3)',
            }}
          >
            {/* Sunken Newspaper Cutting Window */}
            <div
              className="relative p-1.5 bg-[#E2D6BE] border border-[#B5A386]"
              style={{
                boxShadow: 'inset 0 1px 4px rgba(20,15,10,0.28)',
              }}
            >
              {/* Archival Linen Corner Photo Mounts */}
              <span aria-hidden="true" className="pointer-events-none absolute -top-0.5 -left-0.5 w-3 h-3 border-t-2 border-l-2 border-[#7A674D]" />
              <span aria-hidden="true" className="pointer-events-none absolute -top-0.5 -right-0.5 w-3 h-3 border-t-2 border-r-2 border-[#7A674D]" />
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-0.5 -left-0.5 w-3 h-3 border-b-2 border-l-2 border-[#7A674D]" />
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-3 h-3 border-b-2 border-r-2 border-[#7A674D]" />

              {/* Serrated Newsprint Cutting Top Edge */}
              <div
                aria-hidden="true"
                className="w-full h-1 mb-0.5 opacity-55"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, #CFC0A3 50%, transparent 50%), linear-gradient(225deg, #CFC0A3 50%, transparent 50%)',
                  backgroundSize: '7px 5px',
                  backgroundRepeat: 'repeat-x',
                }}
              />

              {!imgError ? (
                <img
                  src={imageUrl}
                  alt={title}
                  draggable={false}
                  onError={() => setImgError(true)}
                  className="block w-auto h-auto max-w-[min(70vw,460px)] max-h-[54vh] sm:max-h-[60vh] object-contain select-none sepia-[0.08] contrast-[1.03]"
                />
              ) : (
                <div className="w-[min(68vw,420px)] aspect-[3/4] bg-[#E8DFCE] border border-[#2B241D]/60 p-6 flex flex-col justify-between text-[#1F1A15]">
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
                className="w-full h-1 mt-0.5 opacity-55"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, transparent 50%, #CFC0A3 50%), linear-gradient(-45deg, transparent 50%, #CFC0A3 50%)',
                  backgroundSize: '7px 5px',
                  backgroundRepeat: 'repeat-x',
                }}
              />
            </div>

            {/* Subtle Museum Glass Diagonal Glare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(126deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 34%, transparent 48%)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
