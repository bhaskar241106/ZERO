import * as React from 'react';
import type { ScenarioId, SupportingPhotoAsset } from './assetManifest';
import { SCENARIO_PHOTO_LAYOUTS } from './photoLayouts';

export interface PhotoDumpProps {
  scenarioId: ScenarioId;
  photos: SupportingPhotoAsset[];
  failedUrls: Set<string>;
  setPhotoRef: (index: number, el: HTMLDivElement | null) => void;
}

/**
 * Renders a scenario's supporting archival photographs as physical prints
 * ready to be thrown across the newspaper surface by GSAP.
 * Skips any failed photographs cleanly without breaking the timeline.
 */
export const PhotoDump: React.FC<PhotoDumpProps> = ({
  scenarioId,
  photos,
  failedUrls,
  setPhotoRef,
}) => {
  const layout = SCENARIO_PHOTO_LAYOUTS[scenarioId];
  const [runtimeFailed, setRuntimeFailed] = React.useState<Record<string, boolean>>({});

  const validPhotos = React.useMemo(
    () => photos.filter((p) => !failedUrls.has(p.url) && !runtimeFailed[p.key]),
    [photos, failedUrls, runtimeFailed]
  );

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
      {validPhotos.map((photo, idx) => {
        const slot = layout[idx % layout.length];
        return (
          <div
            key={photo.key}
            ref={(el) => setPhotoRef(idx, el)}
            style={{
              zIndex: slot.zIndex,
              willChange: 'transform, opacity, filter',
            }}
            className="absolute opacity-0 select-none"
          >
            <div className="relative p-1.5 sm:p-2 bg-[#FAF6EE] border border-[#B5A48B]/75 shadow-[0_14px_30px_-8px_rgba(32,24,16,0.32),0_3px_8px_rgba(32,24,16,0.16)]">
              <img
                src={photo.url}
                alt={photo.label}
                draggable={false}
                onError={() =>
                  setRuntimeFailed((prev) => ({
                    ...prev,
                    [photo.key]: true,
                  }))
                }
                className="block w-auto h-auto max-w-[min(42vw,230px)] sm:max-w-[min(28vw,300px)] max-h-[26vh] sm:max-h-[32vh] object-contain sepia-[0.14] contrast-[1.04]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/10"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
