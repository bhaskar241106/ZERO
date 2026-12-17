import * as React from 'react';

export interface DustbinTargetProps {
  binRef: React.RefObject<HTMLDivElement>;
  filledCount: number;
}

/**
 * Physical wire-mesh / steel desk wastepaper basket positioned at bottom-center
 * ("down under the paper") with subtle depth-of-field blur. Receives completed
 * newspaper cuttings and photo piles at the end of each scenario.
 */
export const DustbinTarget: React.FC<DustbinTargetProps> = ({ binRef, filledCount }) => {
  return (
    <div
      ref={binRef}
      data-dustbin="true"
      style={{ willChange: 'transform, filter, opacity' }}
      className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-[2] flex flex-col items-center blur-[1.4px] opacity-85 select-none"
    >
      <svg
        width="126"
        height="104"
        viewBox="0 0 126 104"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_10px_18px_rgba(32,24,16,0.28)]"
      >
        {/* Floor Contact Shadow */}
        <ellipse cx="63" cy="96" rx="34" ry="5.5" fill="#1F1A15" opacity="0.22" />

        {/* Back Rim & Dark Interior Cavity */}
        <ellipse cx="63" cy="22" rx="46" ry="11" fill="#2A241E" stroke="#4D4236" strokeWidth="2.2" />

        {/* Crumpled Archival Papers Accumulating Inside Basket */}
        {filledCount >= 1 && (
          <g opacity="0.92">
            <polygon points="35,23 50,11 64,21 44,27" fill="#E6DAC4" stroke="#8C7B63" strokeWidth="1" />
            <polygon points="56,22 72,9 88,20 69,26" fill="#EDE3D0" stroke="#8C7B63" strokeWidth="1" />
          </g>
        )}
        {filledCount >= 2 && (
          <g opacity="0.95">
            <polygon points="44,18 61,6 79,17 60,24" fill="#F3ECE0" stroke="#7A6A54" strokeWidth="1" />
            <polygon points="29,21 43,13 53,23 36,26" fill="#DFD2BC" stroke="#7A6A54" strokeWidth="1" />
          </g>
        )}
        {filledCount >= 3 && (
          <g opacity="0.98">
            <polygon points="68,18 85,8 97,20 77,25" fill="#F7F1E5" stroke="#7A6A54" strokeWidth="1" />
            <polygon points="48,20 65,10 74,23 54,26" fill="#EAE0CE" stroke="#7A6A54" strokeWidth="1" />
          </g>
        )}

        {/* Tapered Steel Wire-Mesh Wastebasket Body */}
        <path
          d="M17 22 L31 90 C32 95 94 95 95 90 L109 22"
          fill="#3E362E"
          fillOpacity="0.28"
          stroke="#4D4236"
          strokeWidth="2.2"
        />

        {/* Vertical Ribs */}
        {[27, 39, 51, 63, 75, 87, 99].map((tx, idx) => {
          const bx = 36 + idx * 9;
          return (
            <line
              key={tx}
              x1={tx}
              y1={idx === 0 || idx === 6 ? 25 : 31}
              x2={bx}
              y2={91}
              stroke="#5E5143"
              strokeWidth="1.25"
              opacity="0.72"
            />
          );
        })}

        {/* Diagonal Mesh Cross-Hatching */}
        {[34, 48, 62, 76].map((y, i) => {
          const inset = 4 + i * 3.5;
          return (
            <path
              key={y}
              d={`M${18 + inset} ${y} Q63 ${y + 9} ${108 - inset} ${y}`}
              stroke="#5E5143"
              strokeWidth="1.15"
              opacity="0.65"
              fill="none"
            />
          );
        })}

        {/* Front Rim Lip & Solid Steel Base Ring */}
        <path d="M17 22 Q63 33 109 22" stroke="#6E5F4F" strokeWidth="2.6" fill="none" />
        <path d="M31 90 Q63 97 95 90" stroke="#4D4236" strokeWidth="2.6" fill="none" />
      </svg>
      <span className="font-mono text-[8px] tracking-[0.2em] text-[#5C5144]/75 -mt-1">
        ARCHIVE BIN
      </span>
    </div>
  );
};
