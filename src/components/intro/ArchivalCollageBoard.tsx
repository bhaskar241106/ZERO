import * as React from 'react';
import { RotateCcw, X, ZoomIn } from 'lucide-react';
import type { ScenarioAssetSet, ScenarioId } from './assetManifest';

interface FinaleCollageStageProps {
  scenarios: ScenarioAssetSet[];
  collageRef: React.RefObject<HTMLDivElement>;
}

/**
 * Finale collage displayed at the close of Scenario 03, bringing all 3 newspaper
 * cuttings and key documentary prints from every scenario together onto one desk.
 */
export const FinaleCollageStage: React.FC<FinaleCollageStageProps> = ({
  scenarios,
  collageRef,
}) => {
  const s1 = scenarios[0];
  const s2 = scenarios[1];
  const s3 = scenarios[2];

  const scatterPrints = React.useMemo(() => {
    const picks: Array<{ url: string; label: string; posClass: string; rot: string }> = [];
    const positions = [
      { posClass: 'left-[3%] top-[8%]', rot: '-rotate-12' },
      { posClass: 'right-[4%] top-[10%]', rot: 'rotate-9' },
      { posClass: 'left-[5%] bottom-[9%]', rot: 'rotate-6' },
      { posClass: 'right-[5%] bottom-[8%]', rot: '-rotate-10' },
      { posClass: 'left-[22%] top-[5%] hidden sm:block', rot: 'rotate-3' },
      { posClass: 'right-[22%] bottom-[6%] hidden sm:block', rot: '-rotate-4' },
    ];
    const pool = [
      s1?.photos[0],
      s2?.photos[0],
      s3?.photos[0],
      s1?.photos[3],
      s2?.photos[4],
      s3?.photos[2],
    ].filter(Boolean);

    pool.forEach((p, idx) => {
      if (!p) return;
      const slot = positions[idx % positions.length];
      picks.push({ url: p.url, label: p.label, ...slot });
    });
    return picks;
  }, [s1, s2, s3]);

  return (
    <div
      ref={collageRef}
      data-collage-finale="true"
      style={{ display: 'none', opacity: 0 }}
      className="absolute inset-0 flex items-center justify-center overflow-hidden px-4 py-8"
    >
      {/* Supporting prints tucked around the perimeter of the 3-paper spread */}
      {scatterPrints.map((p, i) => (
        <div
          key={`${p.label}-${i}`}
          data-collage-item="true"
          className={`pointer-events-none absolute ${p.posClass} ${p.rot} z-[4] p-1.5 bg-[#FAF6EE] border border-[#B5A48B]/75 shadow-[0_12px_28px_-8px_rgba(32,24,16,0.28)]`}
        >
          <img
            src={p.url}
            alt={p.label}
            draggable={false}
            className="block w-auto h-auto max-w-[min(28vw,175px)] max-h-[20vh] object-contain sepia-[0.12]"
          />
        </div>
      ))}

      {/* All 3 Newspaper Cuttings Fanned Together in Teak & Matboard Frames */}
      <div className="relative z-[12] flex items-center justify-center gap-2 sm:gap-5 max-w-[95vw]">
        {scenarios.map((sc, idx) => {
          const rotClass = idx === 0 ? '-rotate-6 translate-y-2' : idx === 1 ? 'rotate-0 -translate-y-2 z-20' : 'rotate-6 translate-y-2';
          return (
            <div
              key={sc.scenarioId}
              data-collage-item="true"
              style={{
                background: 'linear-gradient(135deg, #4B3523 0%, #372517 48%, #2B1C11 100%)',
                border: '1px solid #22160D',
                boxShadow:
                  'inset 0 1px 1px rgba(255,235,205,0.16), 0 22px 44px -12px rgba(24,18,12,0.42)',
              }}
              className={`relative ${rotClass} p-2 sm:p-2.5`}
            >
              <div className="border border-[#9A7A45]/75 p-[1.5px]">
                <div
                  className="p-1.5 sm:p-2.5 bg-[#EFE7D6]"
                  style={{ boxShadow: 'inset 0 2px 5px rgba(24,18,12,0.26)' }}
                >
                  <div className="p-1 bg-[#E2D6BE] border border-[#B5A386]">
                    <img
                      src={sc.newspaperUrl}
                      alt={sc.editionTitle}
                      draggable={false}
                      className="block w-auto h-auto max-w-[24vw] sm:max-w-[210px] max-h-[44vh] object-contain sepia-[0.08]"
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between font-mono text-[8px] sm:text-[9px] tracking-wider text-[#4A3E31]">
                    <span className="font-bold">0{sc.scenarioId}</span>
                    <span className="truncate ml-1">{sc.editionTitle}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface ArchivalCollageModalProps {
  scenarios: ScenarioAssetSet[];
  onClose: () => void;
  onReplayIntro: () => void;
}

/**
 * Permanent Interactive Archival Collage Desk accessible from the HERO header
 * ("for further view also") showing all 3 newspaper cuttings + all 30 photos.
 */
export const ArchivalCollageModal: React.FC<ArchivalCollageModalProps> = ({
  scenarios,
  onClose,
  onReplayIntro,
}) => {
  const [filter, setFilter] = React.useState<'all' | 'papers' | ScenarioId>('all');
  const [lightbox, setLightbox] = React.useState<{ url: string; title: string; subtitle: string } | null>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, onClose]);

  const filteredScenarios = React.useMemo(() => {
    if (filter === 'all' || filter === 'papers') return scenarios;
    return scenarios.filter((s) => s.scenarioId === filter);
  }, [scenarios, filter]);

  return (
    <div
      role="dialog"
      aria-label="HERO Press & Photo Collage Archive"
      className="fixed inset-0 z-50 bg-[#F3EFE6]/98 text-[#1C1814] flex flex-col overflow-hidden"
    >
      {/* Top Editorial Bar */}
      <header className="px-6 py-3.5 border-b border-[#D2C8B6] bg-[#FAF7F0] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-[#B45309]" />
          <div>
            <div className="font-editorial text-lg font-bold tracking-wide text-[#1C1814]">
              HERO // PRESS CUTTINGS &amp; ARCHIVE COLLAGE
            </div>
            <div className="font-mono text-[10px] text-[#6B5E4E] tracking-wider">
              ALL 3 NEWSPAPER BROADSHEETS + 30 DOCUMENTARY PLATES · DROP FILES IN intro-assets/
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap font-mono text-[10px]">
          {[
            { id: 'all' as const, label: 'ALL COLLAGE (33)' },
            { id: 'papers' as const, label: '3 NEWSPAPERS' },
            { id: 1 as const, label: 'FOLIO I' },
            { id: 2 as const, label: 'FOLIO II' },
            { id: 3 as const, label: 'FOLIO III' },
          ].map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={String(tab.id)}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-2.5 py-1 border font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[#B45309] bg-[#B45309] text-white'
                    : 'border-[#CFC4B2] bg-white text-[#4A4034] hover:bg-[#F5EFE4]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px]">
          <button
            type="button"
            onClick={onReplayIntro}
            className="px-2.5 py-1 border border-[#B45309] bg-[#FEF3C7]/60 hover:bg-[#FEF3C7] text-[#92400E] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>REPLAY 10.5S INTRO</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 border border-[#B5A895] bg-white hover:bg-[#F4EFE6] text-[#1C1814] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>CLOSE [ESC]</span>
          </button>
        </div>
      </header>

      {/* Scrollable Collage Table */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-10">
        {/* Section 1: Master Collage of All 3 Newspaper Cuttings */}
        <section>
          <div className="flex items-baseline justify-between border-b border-[#D6CCBA] pb-2 mb-5">
            <h3 className="font-editorial text-xl font-bold text-[#1C1814]">
              Broadsheet Newspaper Cuttings (01 – 03)
            </h3>
            <span className="font-mono text-[10px] text-[#6B5E4E]">
              RECOMMENDED CUTTING RATIO: 3:4 PORTRAIT (~1200 × 1560 PX)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {filteredScenarios.map((sc, idx) => {
              const tilt = idx === 0 ? '-rotate-1' : idx === 1 ? 'rotate-0.5' : '-rotate-0.5';
              return (
                <button
                  key={sc.scenarioId}
                  type="button"
                  onClick={() =>
                    setLightbox({
                      url: sc.newspaperUrl,
                      title: sc.editionTitle,
                      subtitle: `${sc.folioCode} · ${sc.locationLine}`,
                    })
                  }
                  style={{
                    background: 'linear-gradient(135deg, #4B3523 0%, #372517 48%, #2B1C11 100%)',
                    border: '1px solid #22160D',
                  }}
                  className={`group text-left p-2.5 shadow-[0_18px_36px_-12px_rgba(24,18,12,0.38)] hover:shadow-[0_22px_44px_-10px_rgba(24,18,12,0.45)] transition-all cursor-pointer ${tilt} hover:rotate-0`}
                >
                  <div className="border border-[#9A7A45]/75 p-[1.5px]">
                    <div
                      className="p-3 bg-[#EFE7D6]"
                      style={{ boxShadow: 'inset 0 2px 5px rgba(24,18,12,0.25)' }}
                    >
                      <div className="relative overflow-hidden p-1.5 bg-[#E2D6BE] border border-[#B5A386]">
                        <img
                          src={sc.newspaperUrl}
                          alt={sc.editionTitle}
                          className="w-full max-h-[340px] object-contain mx-auto sepia-[0.08]"
                        />
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-white/95 border border-[#8E7B60] font-mono text-[9px] text-[#1C1814] opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                          <ZoomIn className="w-2.5 h-2.5" />
                          INSPECT
                        </span>
                      </div>
                      <div className="mt-2.5 pt-2 border-t border-[#CBBFA8] flex items-center justify-between gap-2">
                        <div>
                          <div className="font-mono text-[9.5px] font-bold text-[#92400E]">{sc.folioCode}</div>
                          <div className="font-editorial text-base font-bold text-[#1C1814]">{sc.editionTitle}</div>
                        </div>
                        <span className="font-mono text-[9px] text-[#6B5E4E]">{sc.photos.length} PLATES</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Documentary Photo Collage Spreads */}
        {filter !== 'papers' &&
          filteredScenarios.map((sc) => (
            <section key={`photos-${sc.scenarioId}`}>
              <div className="flex items-baseline justify-between border-b border-[#D6CCBA] pb-2 mb-4">
                <h3 className="font-editorial text-lg font-bold text-[#1C1814]">
                  Scenario 0{sc.scenarioId} Supporting Collage — {sc.editionTitle}
                </h3>
                <span className="font-mono text-[10px] text-[#6B5E4E]">
                  {sc.photos.length} PHOTOGRAPHS · MIXED 4:3 / 3:4 / 1:1
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {sc.photos.map((photo, pIdx) => {
                  const rot = pIdx % 3 === 0 ? '-rotate-1' : pIdx % 3 === 1 ? 'rotate-1' : 'rotate-0';
                  return (
                    <button
                      key={photo.key}
                      type="button"
                      onClick={() =>
                        setLightbox({
                          url: photo.url,
                          title: photo.label,
                          subtitle: `SCENARIO 0${sc.scenarioId} // ${sc.editionTitle}`,
                        })
                      }
                      className={`group p-2 bg-[#FAF6EE] border border-[#C7B9A1] shadow-[0_8px_20px_-8px_rgba(32,24,16,0.24)] hover:shadow-[0_14px_26px_-8px_rgba(32,24,16,0.34)] transition-all cursor-pointer text-left ${rot} hover:rotate-0`}
                    >
                      <div className="aspect-[4/3] bg-[#EDE5D5] overflow-hidden flex items-center justify-center">
                        <img
                          src={photo.url}
                          alt={photo.label}
                          className="w-full h-full object-contain sepia-[0.1]"
                        />
                      </div>
                      <div className="mt-1.5 font-mono text-[9px] text-[#5A4D3E] truncate">
                        {photo.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
      </div>

      {/* Clean Lightbox Inspection Sheet */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[60] bg-[#1C1814]/70 p-6 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[90vh] bg-[#FAF6EE] border border-[#B5A895] p-4 shadow-2xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#D8CEBC] pb-2">
              <div>
                <div className="font-mono text-[10px] font-bold text-[#92400E]">{lightbox.subtitle}</div>
                <div className="font-editorial text-xl font-bold text-[#1C1814]">{lightbox.title}</div>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="px-2.5 py-1 border border-[#B5A895] bg-white font-mono text-[10px] cursor-pointer"
              >
                CLOSE [ESC]
              </button>
            </div>
            <div className="flex-1 min-h-0 flex items-center justify-center bg-[#EDE4D2] p-3">
              <img
                src={lightbox.url}
                alt={lightbox.title}
                className="max-w-full max-h-[72vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
