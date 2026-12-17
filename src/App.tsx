import * as React from 'react';
import { Activity, AlertTriangle, ChevronLeft, ChevronRight, Grid, Maximize2, Newspaper, Volume2, VolumeX, X } from 'lucide-react';
import { ThemeProvider, useTheme } from './theme';
import { HeroPreloader } from './components/intro/HeroPreloader';
import { ArchivalCollageModal } from './components/intro/ArchivalCollageBoard';
import { getIntroScenarioAssets } from './components/intro/assetManifest';
import {
  initAudioUnlock,
  isSoundEnabled,
  playSlideChange,
  setSoundEnabled,
  subscribeSound,
} from './sound';
import { ThreeRoutersScene } from './components/three/ThreeRoutersScene';
import {
  EcosystemHierarchyScene,
  CommandWorkstationScene,
  SosDualPathScene,
  GisDispatchScene,
} from './components/three/EcosystemAndOpsScenes';
import {
  TechStackScene3D,
  DatabaseSyncScene,
  HardwareEngineeringScene,
  SecurityGhostEspScene,
  AuditGapsScene,
  UnifiedFutureScene,
} from './components/three/StackDataHardwareScenes';

interface SlideMeta {
  num: number;
  kicker: string;
  title: string;
  badge: string;
  short: string;
}

const SLIDES: SlideMeta[] = [
  { num: 1, kicker: '01 // INITIAL HARDWARE GATEWAYS', title: 'HERO: Multi-Router Edge & Operations Ecosystem', badge: 'TP-LINK · D-LINK · NETGEAR', short: '3 Real Routers' },
  { num: 2, kicker: '02 // UNIFIED ECOSYSTEM TOPOLOGY', title: 'The Complete HERO Ecosystem', badge: '7 REAL-WORLD SYSTEMS', short: 'Civic Campus' },
  { num: 3, kicker: '03 // COMMAND & FIELD INFRASTRUCTURE', title: 'Command and Field Operations', badge: 'EOC FLOOR + FIELD RIG', short: 'EOC & Field' },
  { num: 4, kicker: '04 // RESILIENT DUAL-PATH INGRESS', title: 'Citizen SOS and Emergency Communication', badge: '5G TOWER + GSM APPLIANCE', short: 'SOS Dual-Path' },
  { num: 5, kicker: '05 // CORRELATION, DISPATCH & GIS', title: 'Incident Intelligence, Dispatch and Escalation', badge: 'DISPATCH APPLIANCE · 1,088', short: 'GIS & Dispatch' },
  { num: 6, kicker: '06 // VERIFIED SOFTWARE STACK', title: 'Complete Technical Architecture', badge: '3D STACK + PYTHON LOGO', short: 'Tech Pipeline' },
  { num: 7, kicker: '07 // DATA FLOW & OFFLINE RESILIENCE', title: 'Database, Realtime, GIS and Offline Resilience', badge: 'REAL-TIME JS + 26 WAL', short: 'DB & Sync' },
  { num: 8, kicker: '08 // INDUSTRIAL & ARCHITECTURAL CAD', title: 'Engineering and 3D Infrastructure Design', badge: 'EXPLODABLE HARDWARE', short: '3D CAD Hardware' },
  { num: 9, kicker: '09 // DEFENSE-IN-DEPTH & SUBSYSTEM', title: 'Security Architecture and Restricted GhostESP', badge: 'VAULT 72% · GHOSTESP 28%', short: 'Security + GhostESP' },
  { num: 10, kicker: '10 // TRANSPARENT AUDIT MATRIX', title: 'Deployment, Validation and Engineering Gaps', badge: 'FLEET + DIAGNOSTIC BENCH', short: 'Audit & Gaps' },
  { num: 11, kicker: '11 // UNIFIED INFRASTRUCTURE VISION', title: 'HERO: A Connected Emergency Response Future', badge: 'SMART-CITY SYNTHESIS', short: 'Unified Future' },
];

function AppShell({
  initialSlide,
  initialExplode,
  captureMode,
  onReplayIntro,
}: {
  initialSlide: number;
  initialExplode: boolean;
  captureMode: boolean;
  onReplayIntro: () => void;
}) {
  const { tokens } = useTheme();

  const [current, setCurrent] = React.useState<number>(initialSlide);
  const [gridOpen, setGridOpen] = React.useState(false);
  const [collageOpen, setCollageOpen] = React.useState(false);
  const [activeRouterId, setActiveRouterId] = React.useState<string>('tplink');
  const [soundOn, setSoundOn] = React.useState<boolean>(() => isSoundEnabled());
  const collageScenarios = React.useMemo(() => getIntroScenarioAssets(), []);

  React.useEffect(() => {
    const unsubUnlock = initAudioUnlock();
    const unsubSub = subscribeSound(setSoundOn);
    return () => {
      unsubUnlock();
      unsubSub();
    };
  }, []);

  const toggleSound = React.useCallback(() => {
    setSoundEnabled(!isSoundEnabled());
  }, []);

  const scenarioHops = React.useMemo(
    () => [
      {
        id: 'tplink',
        step: 'HOP 01',
        node: 'TP-LINK AX55 · EDGE INGRESS',
        packet: 'PKT: SOS_TLS + SHA-256 GPS',
        desc: 'Citizen SafeWalk app triggers SOS during corridor congestion; Wi-Fi 6 gateway buffers encrypted payload.',
        color: tokens.accentBlue,
      },
      {
        id: 'dlink',
        step: 'HOP 02',
        node: 'D-LINK DIR-825 · FAILOVER RELAY',
        packet: 'PKT: MESH + /receiver SMS',
        desc: 'Primary fiber drops—DIR-825 bridges local RF mesh & GSM SMS packets around dead cellular zones.',
        color: tokens.accentAmber,
      },
      {
        id: 'netgear',
        step: 'HOP 03',
        node: 'NETGEAR R7000 · COMMAND UPLINK',
        packet: 'PKT: QOS DISPATCH → 1,088',
        desc: 'Stealth relay prioritizes emergency traffic to APSAC DispatchService, routing the nearest police unit.',
        color: tokens.accentEmerald,
      },
    ],
    [tokens]
  );

  const goTo = React.useCallback(
    (n: number) => {
      const clamped = Math.max(1, Math.min(11, n));
      if (clamped !== current) {
        playSlideChange();
        setCurrent(clamped);
      }
    },
    [current]
  );

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') goTo(current + 1);
      else if (e.key === 'ArrowLeft') goTo(current - 1);
      else if (e.key.toLowerCase() === 'g') setGridOpen((v) => !v);
      else if (e.key.toLowerCase() === 'a') setCollageOpen((v) => !v);
      else if (e.key.toLowerCase() === 'm') toggleSound();
      else if (e.key.toLowerCase() === 'f') {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
      } else if (e.key === 'Escape') {
        setGridOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, goTo, toggleSound]);

  const meta = SLIDES[current - 1];

  return (
    <div
      className="w-screen h-screen flex flex-col select-none overflow-hidden cad-grid-bg-light"
      style={{ backgroundColor: tokens.appBg, color: tokens.textPrimary }}
    >
      {/* Top Progress Hairline */}
      <div className="w-full h-[3px] shrink-0" style={{ backgroundColor: tokens.border }}>
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${(current / 11) * 100}%`, backgroundColor: tokens.accentAmber }}
        />
      </div>

      {/* Top Navigation Chrome */}
      <header
        className="h-[46px] px-4 border-b flex items-center justify-between gap-4 shrink-0 transition-colors"
        style={{ borderColor: tokens.border, backgroundColor: tokens.headerBg }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-2.5 h-2.5 shrink-0" style={{ backgroundColor: tokens.accentAmber }} />
          <span className="font-display font-bold tracking-tight text-sm" style={{ color: tokens.textPrimary }}>
            HERO
          </span>
          <span className="font-mono text-[10px] truncate hidden sm:inline" style={{ color: tokens.textMuted }}>
            // HYBRID EMERGENCY RESPONSE &amp; OPERATIONS
          </span>
        </div>

        {/* 01..11 Slide Number Buttons */}
        <nav className="flex items-center gap-1">
          {SLIDES.map((s) => {
            const active = current === s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => goTo(s.num)}
                style={{
                  borderColor: active ? tokens.accentAmber : tokens.border,
                  backgroundColor: active ? tokens.accentAmber : tokens.cardBg,
                  color: active ? '#FFFFFF' : tokens.textSecondary,
                }}
                className="px-2 py-1 font-mono text-[10px] font-bold border transition-colors cursor-pointer"
              >
                {String(s.num).padStart(2, '0')}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setCollageOpen(true)}
            style={{
              borderColor: tokens.accentAmber,
              backgroundColor: 'rgba(180,83,9,0.08)',
              color: tokens.accentAmber,
            }}
            className="px-2.5 py-1 border font-mono text-[10px] font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#FEF3C7]"
            title="View All 3 Newspaper Cuttings & Documentary Collage [A]"
          >
            <Newspaper className="w-3 h-3" />
            <span>COLLAGE [A]</span>
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            style={{
              borderColor: soundOn ? tokens.accentEmerald : tokens.borderStrong,
              backgroundColor: soundOn ? 'rgba(15,118,110,0.08)' : tokens.cardBg,
              color: soundOn ? tokens.accentEmerald : tokens.textSecondary,
            }}
            className="px-2.5 py-1 border font-mono text-[10px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            title="Toggle Cinematic Transition Sound Effects [M]"
          >
            {soundOn ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>{soundOn ? 'SOUND [M]' : 'MUTED [M]'}</span>
          </button>
          <button
            type="button"
            onClick={() => setGridOpen(true)}
            style={{
              borderColor: tokens.borderStrong,
              backgroundColor: tokens.cardBg,
              color: tokens.textSecondary,
            }}
            className="px-2.5 py-1 border font-mono text-[10px] inline-flex items-center gap-1 cursor-pointer"
          >
            <Grid className="w-3 h-3" />
            <span>INDEX [G]</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
              else document.exitFullscreen?.();
            }}
            style={{
              borderColor: tokens.borderStrong,
              backgroundColor: tokens.cardBg,
              color: tokens.textSecondary,
            }}
            className="px-2.5 py-1 border font-mono text-[10px] inline-flex items-center gap-1 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            <span>FULL [F]</span>
          </button>
        </div>
      </header>

      {/* Main Slide Canvas */}
      <main className="flex-1 min-h-0 p-3 flex flex-col gap-2.5">
        {current === 1 ? (
          <div className="flex-1 min-h-0 grid grid-cols-12 gap-3">
            <aside
              className="col-span-3 min-h-0 border p-4 flex flex-col justify-between gap-3 overflow-y-auto transition-colors"
              style={{ borderColor: tokens.border, backgroundColor: tokens.panelBg }}
            >
              <div className="flex flex-col gap-3">
                <div>
                  <div
                    className="inline-block px-2 py-0.5 border font-mono text-[9.5px] font-semibold mb-2.5"
                    style={{
                      borderColor: tokens.accentCrimson,
                      backgroundColor: 'rgba(185,28,28,0.06)',
                      color: tokens.accentCrimson,
                    }}
                  >
                    ENGINEERING DOSSIER // 01 / 11
                  </div>
                  <h1 className="font-display font-bold text-4xl tracking-tight mb-1" style={{ color: tokens.textPrimary }}>
                    HERO
                  </h1>
                  <div className="font-display text-sm font-semibold mb-2" style={{ color: tokens.accentAmber }}>
                    Hybrid Emergency Response &amp; Operations
                  </div>
                  <p className="text-[11.5px] leading-relaxed" style={{ color: tokens.textSecondary }}>
                    Unified civic command, dual-path SOS ingress, and multi-router edge telemetry connecting Citizens, Stations, Districts, and State Oversight.
                  </p>
                </div>

                {/* Problem Statement Box */}
                <div
                  className="border p-2.5"
                  style={{
                    borderColor: tokens.accentCrimson,
                    backgroundColor: 'rgba(185,28,28,0.04)',
                  }}
                >
                  <div className="flex items-center gap-1.5 font-mono text-[9.5px] font-bold mb-1" style={{ color: tokens.accentCrimson }}>
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>PROBLEM // SINGLE-LINK BLACKOUTS</span>
                  </div>
                  <p className="text-[11px] leading-snug" style={{ color: tokens.textSecondary }}>
                    When storms or grid failures knock out cellular data or fiber backhaul, citizens cannot transmit SOS telemetry and stations lose real-time coordination.
                  </p>
                </div>

                {/* Interactive Live Scenario Hops */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between font-mono text-[9.5px] font-bold" style={{ color: tokens.accentAmber }}>
                    <span className="inline-flex items-center gap-1.5">
                      <Activity className="w-3 h-3" />
                      <span>SCENARIO // CYCLONE CORRIDOR</span>
                    </span>
                    <span style={{ color: tokens.textMuted }}>CLICK HOP</span>
                  </div>
                  {scenarioHops.map((hop) => {
                    const isActive = activeRouterId === hop.id;
                    return (
                      <button
                        key={hop.id}
                        type="button"
                        onClick={() => setActiveRouterId(hop.id)}
                        style={{
                          borderColor: isActive ? hop.color : tokens.border,
                          backgroundColor: isActive ? 'rgba(3,105,161,0.06)' : tokens.cardBg,
                        }}
                        className="border p-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="font-mono text-[9.5px] font-bold" style={{ color: hop.color }}>
                            {hop.step} // {hop.node}
                          </span>
                        </div>
                        <div className="font-mono text-[9px] font-semibold mb-0.5" style={{ color: tokens.textPrimary }}>
                          {hop.packet}
                        </div>
                        <div className="text-[10.5px] leading-snug" style={{ color: tokens.textSecondary }}>
                          {hop.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                <div
                  className="border-t border-b py-2 font-mono text-[10px] font-bold tracking-wider"
                  style={{ borderColor: tokens.border, color: tokens.accentAmber }}
                >
                  LIVE QUBIT MESH · EXPLODE TO INSPECT PCBS
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { k: 'GATEWAYS', v: '3 ROUTERS' },
                    { k: 'ECOSYSTEM', v: '7 APPS' },
                    { k: 'APSAC GIS', v: '1,088' },
                  ].map((item) => (
                    <div
                      key={item.k}
                      className="border p-2"
                      style={{ borderColor: tokens.border, backgroundColor: tokens.cardBg }}
                    >
                      <div className="font-mono text-[8.5px]" style={{ color: tokens.textMuted }}>
                        {item.k}
                      </div>
                      <div className="font-mono text-xs font-bold" style={{ color: tokens.textPrimary }}>
                        {item.v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            <section className="col-span-9 min-h-0">
              <ThreeRoutersScene
                initialExploded={initialExplode}
                initialShowPins={true}
                captureMode={captureMode}
                externalSelectedId={activeRouterId}
                onSelectPart={setActiveRouterId}
              />
            </section>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col gap-2">
            <div className="flex items-end justify-between gap-4 px-1 shrink-0">
              <div>
                <div className="font-mono text-[10px] font-bold tracking-wider" style={{ color: tokens.accentAmber }}>
                  {meta.kicker}
                </div>
                <h2 className="font-display font-bold text-2xl tracking-tight" style={{ color: tokens.textPrimary }}>
                  {meta.title}
                </h2>
              </div>
              <div
                className="px-2.5 py-1 border font-mono text-[10px] font-semibold"
                style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.accentBlue }}
              >
                {meta.badge}
              </div>
            </div>

            <div className="flex-1 min-h-0">
              {current === 2 && <EcosystemHierarchyScene />}
              {current === 3 && <CommandWorkstationScene />}
              {current === 4 && <SosDualPathScene />}
              {current === 5 && <GisDispatchScene />}
              {current === 6 && <TechStackScene3D />}
              {current === 7 && <DatabaseSyncScene />}
              {current === 8 && <HardwareEngineeringScene />}
              {current === 9 && <SecurityGhostEspScene />}
              {current === 10 && <AuditGapsScene />}
              {current === 11 && <UnifiedFutureScene />}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Engineering Folio Footer */}
      <footer
        className="h-[34px] px-4 border-t flex items-center justify-between font-mono text-[10px] shrink-0 transition-colors"
        style={{ borderColor: tokens.border, backgroundColor: tokens.headerBg, color: tokens.textMuted }}
      >
        <span>HERO // 3D ARCHITECTURE &amp; HARDWARE DOSSIER · CLICK ANY MODEL TO FOCUS · [C] CINEMATIC TOUR · [A] COLLAGE · [M] SOUND · [G] INDEX</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={current === 1}
            onClick={() => goTo(current - 1)}
            style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textPrimary }}
            className="px-2 py-0.5 border disabled:opacity-35 inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-3 h-3" />
            <span>PREV</span>
          </button>
          <span className="font-bold" style={{ color: tokens.textPrimary }}>
            {String(current).padStart(2, '0')} / 11
          </span>
          <button
            type="button"
            disabled={current === 11}
            onClick={() => goTo(current + 1)}
            style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textPrimary }}
            className="px-2 py-0.5 border disabled:opacity-35 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>NEXT</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </footer>

      {/* 11-Slide Overview Index Modal */}
      {gridOpen && (
        <div
          className="fixed inset-0 z-50 p-8 flex flex-col"
          style={{ backgroundColor: 'rgba(242,241,237,0.97)' }}
        >
          <div className="flex items-center justify-between border-b pb-3 mb-6" style={{ borderColor: tokens.border }}>
            <span className="font-mono text-xs font-bold tracking-wider" style={{ color: tokens.accentAmber }}>
              HERO // 11-SLIDE 3D DOSSIER INDEX
            </span>
            <button
              type="button"
              onClick={() => setGridOpen(false)}
              style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textPrimary }}
              className="px-2.5 py-1 border font-mono text-[10px] inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>CLOSE [ESC]</span>
            </button>
          </div>
          <div className="grid grid-cols-4 gap-4 overflow-y-auto">
            {SLIDES.map((s) => {
              const isCur = current === s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    goTo(s.num);
                    setGridOpen(false);
                  }}
                  style={{
                    borderColor: isCur ? tokens.accentAmber : tokens.border,
                    backgroundColor: isCur ? '#FEF3C7' : tokens.cardBg,
                  }}
                  className="p-3.5 border text-left transition-all cursor-pointer hover:bg-[#FAF6EE] flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="font-mono text-[10px] font-bold mb-1" style={{ color: tokens.accentAmber }}>
                      SLIDE {String(s.num).padStart(2, '0')} // {s.short}
                    </div>
                    <div className="font-display font-bold text-sm mb-1.5 leading-snug" style={{ color: tokens.textPrimary }}>
                      {s.title}
                    </div>
                  </div>
                  <div className="font-mono text-[9.5px] pt-2 border-t" style={{ borderColor: tokens.border, color: tokens.textMuted }}>
                    {s.badge}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {/* Permanent Press & Photo Collage Archive ("for further view also") */}
      {collageOpen && (
        <ArchivalCollageModal
          scenarios={collageScenarios}
          onClose={() => setCollageOpen(false)}
          onReplayIntro={() => {
            setCollageOpen(false);
            onReplayIntro();
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  const params = React.useMemo(() => new URLSearchParams(window.location.search), []);
  const initialSlide = Math.max(1, Math.min(11, Number(params.get('slide')) || 1));
  const initialExplode = params.get('explode') === '1';
  const captureMode = params.get('capture') === '1';
  const skipIntro = captureMode || params.get('intro') === '0';
  const [introDone, setIntroDone] = React.useState(skipIntro);
  const [replayKey, setReplayKey] = React.useState(0);

  const handleReplayIntro = React.useCallback(() => {
    setIntroDone(false);
    setReplayKey((k) => k + 1);
  }, []);

  return (
    <ThemeProvider>
      <AppShell
        initialSlide={initialSlide}
        initialExplode={initialExplode}
        captureMode={captureMode}
        onReplayIntro={handleReplayIntro}
      />
      {!introDone && (
        <HeroPreloader
          key={replayKey}
          bypass={skipIntro && replayKey === 0}
          onComplete={() => setIntroDone(true)}
        />
      )}
    </ThemeProvider>
  );
}
