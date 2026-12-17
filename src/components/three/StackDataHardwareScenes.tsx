import * as React from 'react';
import * as THREE from 'three';
import {
  CalloutPin,
  ChamferedBox,
  ConduitCurve,
  ConferenceTableSet,
  DatabaseDrum3D,
  ExplodableGroup,
  ExtrudedHeatsink,
  IcChip,
  InteriorWorkstationDesk,
  LaptopUnit,
  LatticeCommsTower,
  Python3DLogo,
  ReactAtom3D,
  RealisticTree,
  RfShieldCan,
  Rj45Port,
  SculptedPerson,
  SmartphoneModel,
  TexturedScreen,
  ToroidCoil,
  ZoneDivider,
} from './CadPrimitives';
import {
  AndroidRobot3D,
  CurvedTubeCable,
  SculptedDiagnosticModule,
  SculptedEmergencyVehicle,
  SculptedSecurityPortal,
  SculptedServerRack,
} from './SculptedModels';
import {
  getAsphaltAlbedo,
  getBrushedMetalBump,
  getConcreteBump,
  getFaradayMeshAlpha,
  getHoneycombMeshBump,
  getPolishedConcreteAlbedo,
} from './PbrMaterialMaps';
import {
  getCodeIdeTexture,
  getCommandDashboardTexture,
  getDiagnosticScopeTexture,
  getEarthGlobeTexture,
  getGisMapTexture,
  getLightVectorMapTexture,
  getOfficerMdtTexture,
  getPcbSilkscreenTexture,
  getSafeWalkPhoneTexture,
  getSpectrumTexture,
  getTopoContourTexture,
} from './ProceduralTextures';
import { CadViewportCanvas, CameraRig, SceneToolbar, SpecOverlayCard, useCinematicFocus, type CameraPreset, type FocusWaypoint } from './SceneShell';
import { useTheme } from '../../theme';

/* ============================================================================
   SLIDE 06 — COMPLETE TECHNICAL ARCHITECTURE (Matches ref_06.jpg 6 Brushed Pedestals!)
   ============================================================================ */
const STACK_STAGES = [
  { id: 0, code: '01', name: 'Citizen Mobile App (SafeWalk)', spec: 'Burgundy iPhone Pro in cyan orbital rings — React 18.3.1, Vite 5.4.19, TS 5.8.3, Tailwind 3.4.17, Capacitor 8.0.2.' },
  { id: 1, code: '02', name: 'Officer & Station Native Shells', spec: 'Android Robot + Studio Display — Capacitor 8.4.0 (Android MDT) & Electron 42.4.1 (Station Console).' },
  { id: 2, code: '03', name: 'Command Portals (Laptop + TypeScript)', spec: 'Open IDE Laptop + 3D TypeScript tile — Next.js 16.2.7, React 19.2.4, TS 5.9.3 powering /admin, /command, /city/*.' },
  { id: 3, code: '04', name: 'Backend Core (Python + Node + Server Blade)', spec: 'Python 3D emblem + Node emerald icosahedron + open-frame server blade chassis on Node.js 22.19.0 (:5001).' },
  { id: 4, code: '05', name: 'Dual GIS & Routing (Map Tablet + Earth Globe)', spec: 'Leaflet 1.9.4 vector map tablet (1,088 APSAC sites) paired with CesiumJS 1.147.0 3D Earth globe + OSRM.' },
  { id: 5, code: '06', name: 'Supabase Cloud + Blender 3D Pipeline', spec: 'Translucent emerald Postgres DB discs + glossy orange trefoil knot + RGB 3D XYZ coordinate gizmo.' },
];

const STACK_WAYPOINTS: Array<FocusWaypoint<number>> = [
  { id: 0, position: [-3.3, 2.15, 4.35], target: [-3.3, 1.05, 1.45] },
  { id: 1, position: [0.35, 2.15, 4.35], target: [0, 1.0, 1.45] },
  { id: 2, position: [3.6, 2.1, 4.3], target: [3.3, 0.9, 1.45] },
  { id: 3, position: [-2.6, 2.75, 1.55], target: [-3.3, 1.65, -1.55] },
  { id: 4, position: [0.4, 2.75, 1.55], target: [0, 1.65, -1.55] },
  { id: 5, position: [3.6, 2.75, 1.55], target: [3.3, 1.65, -1.55] },
];

export function TechStackScene3D() {
  const { tokens } = useTheme();
  const [preset, setPreset] = React.useState<CameraPreset>('ISOMETRIC');
  const [trigger, setTrigger] = React.useState(0);
  const [exploded, setExploded] = React.useState(false);
  const [pins, setPins] = React.useState(true);
  const [showGrid, setShowGrid] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(false);
  const {
    selectedId: activeIdx,
    setSelectedId: setActiveIdx,
    focused,
    cinematicTour,
    focusView,
    focusTrigger,
    resetToOverview,
    toggleCinematicTour,
    handleUserInteract,
  } = useCinematicFocus(STACK_WAYPOINTS, 3);

  const brushedBump = React.useMemo(() => getBrushedMetalBump(), []);
  const phoneTex = React.useMemo(() => getSafeWalkPhoneTexture(), []);
  const dashTex = React.useMemo(() => getCommandDashboardTexture(), []);
  const codeTex = React.useMemo(() => getCodeIdeTexture(), []);
  const mapTex = React.useMemo(() => getLightVectorMapTexture(), []);
  const earthTex = React.useMemo(() => getEarthGlobeTexture(), []);
  const exp = exploded ? 0.55 : 0;

  const tsTex = React.useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#2A6EC4';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 124px "Space Grotesk", sans-serif';
      ctx.fillText('TS', 72, 212);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  const pedestals: Array<{ idx: number; pos: [number, number, number]; h: number }> = [
    { idx: 0, pos: [-3.3, 0, 1.45], h: 0.42 },
    { idx: 1, pos: [0, 0, 1.45], h: 0.42 },
    { idx: 2, pos: [3.3, 0, 1.45], h: 0.42 },
    { idx: 3, pos: [-3.3, 0, -1.55], h: 1.15 },
    { idx: 4, pos: [0, 0, -1.55], h: 1.15 },
    { idx: 5, pos: [3.3, 0, -1.55], h: 1.15 },
  ];

  return (
    <div className="relative w-full h-full flex flex-col border" style={{ backgroundColor: tokens.canvasBg, borderColor: tokens.border }}>
      <SceneToolbar
        preset={preset}
        onPreset={(p) => { setPreset(p); setTrigger((n) => n + 1); }}
        showLabels={pins}
        onToggleLabels={() => setPins((v) => !v)}
        exploded={exploded}
        onToggleExploded={() => setExploded((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        cinematicTour={cinematicTour}
        onToggleCinematicTour={toggleCinematicTour}
        isFocused={focused}
        onResetOverview={resetToOverview}
        badge="STUDIO PEDESTALS · 3D TECH STACK"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[0, 4.6, 10.6]} fov={32} gridSize={34} studioTone="dark" studioFloorColor="#1E2228" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[0, 4.6, 10.6]}
            topPosition={[0.01, 14.2, 0.01]}
            elevationPosition={[0.01, 2.2, 12.0]}
            target={[0, 1.05, 0]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {pedestals.map(({ idx, pos, h }) => {
            const topY = h;
            return (
              <group key={idx} position={pos} onClick={(e) => { e.stopPropagation(); setActiveIdx(idx); }}>
                {/* Brushed Stainless-Aluminum Chamfered Pedestal (Matches ref_06.jpg!) */}
                <ChamferedBox
                  args={[2.45, h, 2.15]}
                  position={[0, h / 2, 0]}
                  color={activeIdx === idx ? '#AEB5BE' : '#969DA6'}
                  bumpMap={brushedBump}
                  bumpScale={0.006}
                  bevel={0.045}
                  metalness={0.86}
                  roughness={0.28}
                />

                <ExplodableGroup offset={[0, exp * (idx >= 3 ? 0.6 : 0.3), 0]}>
                  {/* Front-Left (0): Burgundy iPhone Pro + Glowing Cyan Orbital Rings */}
                  {idx === 0 && (
                    <group position={[0, topY + 0.72, 0]}>
                      <SmartphoneModel position={[0, 0, 0]} rotation={[-0.08, 0.25, 0]} scale={0.92} screenTexture={phoneTex} />
                      <ReactAtom3D position={[0, 0, 0]} scale={1.25} color="#7CE0F9" />
                    </group>
                  )}

                  {/* Front-Center (1): Glossy Green Android Robot + Studio Display Monitor */}
                  {idx === 1 && (
                    <group position={[0, topY, 0]}>
                      <AndroidRobot3D position={[-0.45, 0, 0.22]} scale={0.95} />
                      <group position={[0.42, 0.68, -0.15]} rotation={[0, -0.22, 0]}>
                        <ChamferedBox args={[1.28, 0.82, 0.045]} color="#C5CBD3" bevel={0.01} metalness={0.75} roughness={0.26} />
                        <TexturedScreen size={[1.18, 0.72]} position={[0, 0, 0.026]} texture={dashTex} emissiveIntensity={0.62} />
                        <mesh position={[0, -0.52, -0.05]}><boxGeometry args={[0.16, 0.32, 0.04]} /><meshStandardMaterial color="#B0B7C0" metalness={0.85} /></mesh>
                        <mesh position={[0, -0.66, 0.02]}><boxGeometry args={[0.42, 0.025, 0.26]} /><meshStandardMaterial color="#B0B7C0" metalness={0.85} /></mesh>
                      </group>
                    </group>
                  )}

                  {/* Front-Right (2): Sleek Open Laptop w/ VS Code IDE + 3D Beveled Blue TS Block */}
                  {idx === 2 && (
                    <group position={[0, topY, 0]}>
                      <group position={[-0.36, 0.04, 0.15]} rotation={[0, 0.18, 0]}>
                        <ChamferedBox args={[1.15, 0.04, 0.82]} color="#252932" bevel={0.008} metalness={0.65} roughness={0.32} />
                        <group position={[0, 0.38, -0.4]} rotation={[-0.18, 0, 0]}>
                          <ChamferedBox args={[1.15, 0.74, 0.03]} color="#1E222A" bevel={0.008} metalness={0.6} />
                          <TexturedScreen size={[1.08, 0.66]} position={[0, 0, 0.018]} texture={codeTex} emissiveIntensity={0.72} />
                        </group>
                      </group>
                      <group position={[0.62, 0.44, 0.08]} rotation={[0, -0.22, 0]}>
                        <ChamferedBox args={[0.78, 0.78, 0.18]} color="#2A6EC4" bevel={0.035} roughness={0.25} metalness={0.2} />
                        <TexturedScreen size={[0.68, 0.68]} position={[0, 0, 0.092]} texture={tsTex} emissiveIntensity={0.28} />
                      </group>
                    </group>
                  )}

                  {/* Back-Left (3): Glossy 3D Python Logo + Emerald Icosahedron + Open Server Blade Chassis */}
                  {idx === 3 && (
                    <group position={[0, topY, 0]}>
                      <Python3DLogo position={[-0.65, 0.62, 0.15]} scale={0.95} />
                      <mesh position={[0, 0.32, 0.38]} castShadow>
                        <icosahedronGeometry args={[0.28, 0]} />
                        <meshPhysicalMaterial color="#3DA64C" roughness={0.14} metalness={0.18} clearcoat={1} transparent opacity={0.86} />
                      </mesh>
                      <SculptedServerRack position={[0.56, 0, -0.2]} height={1.25} variant="open" accentColor="#10B981" />
                    </group>
                  )}

                  {/* Back-Center (4): Vector Map iPad Tablet + Realistic Earth Globe on Brass Stand */}
                  {idx === 4 && (
                    <group position={[0, topY, 0]}>
                      <group position={[-0.48, 0.36, 0.2]} rotation={[-0.36, 0.25, 0]}>
                        <ChamferedBox args={[1.08, 0.76, 0.04]} color="#1E222A" bevel={0.012} metalness={0.65} />
                        <TexturedScreen size={[1.0, 0.68]} position={[0, 0, 0.024]} texture={mapTex} emissiveIntensity={0.55} />
                      </group>
                      <group position={[0.55, 0.68, -0.15]}>
                        <mesh castShadow>
                          <sphereGeometry args={[0.48, 32, 24]} />
                          <meshStandardMaterial map={earthTex} roughness={0.38} metalness={0.12} />
                        </mesh>
                        <mesh rotation={[0.2, 0.4, 0]}>
                          <torusGeometry args={[0.54, 0.02, 10, 36, Math.PI * 1.15]} />
                          <meshStandardMaterial color="#9C8454" metalness={0.88} roughness={0.26} />
                        </mesh>
                        <mesh position={[0, -0.58, 0]}><cylinderGeometry args={[0.04, 0.22, 0.18, 18]} /><meshStandardMaterial color="#9C8454" metalness={0.88} roughness={0.26} /></mesh>
                      </group>
                    </group>
                  )}

                  {/* Back-Right (5): Translucent Emerald DB Stack + Glossy Orange Trefoil Knot + RGB XYZ Axes */}
                  {idx === 5 && (
                    <group position={[0, topY, 0]}>
                      <DatabaseDrum3D position={[-0.65, 0, 0.05]} color="#2A9D5C" ringColor="#86EFAC" scale={0.78} layers={4} translucent schemaVariant="postgres" />
                      <mesh position={[0.05, 0.42, 0.15]} castShadow>
                        <torusKnotGeometry args={[0.2, 0.068, 64, 14]} />
                        <meshPhysicalMaterial color="#EB6E1F" roughness={0.18} metalness={0.15} clearcoat={0.9} />
                      </mesh>
                      <group position={[0.68, 0.32, 0]}>
                        <mesh position={[0.22, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.44, 10]} /><meshStandardMaterial color="#DC2626" roughness={0.28} /></mesh>
                        <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.02, 0.02, 0.44, 10]} /><meshStandardMaterial color="#16A34A" roughness={0.28} /></mesh>
                        <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.44, 10]} /><meshStandardMaterial color="#2563EB" roughness={0.28} /></mesh>
                      </group>
                    </group>
                  )}
                </ExplodableGroup>
              </group>
            );
          })}

          {pins &&
            pedestals.map(({ idx, pos, h }) => (
              <CalloutPin
                key={idx}
                from={[pos[0], h + 0.95 + exp * 0.4, pos[2]]}
                to={[pos[0], h + 1.55 + exp * 0.4, pos[2] + (idx < 3 ? 0.35 : -0.35)]}
                label={`${STACK_STAGES[idx].code} · ${STACK_STAGES[idx].name.split(' (')[0]}`}
                color={['#38BDF8', '#10B981', '#2563EB', '#F59E0B', '#0EA5E9', '#EA580C'][idx]}
                active={activeIdx === idx}
                onClick={() => setActiveIdx(idx)}
              />
            ))}

          {/* Inter-Stack Packet Flow Conduits */}
          <group>
            <ConduitCurve start={[-3.3, 1.1 + exp * 0.3, 1.45]} end={[-3.3, 1.7 + exp * 0.6, -1.55]} lift={0.65} color="#38BDF8" speed={0.52} packetCount={3} />
            <ConduitCurve start={[0, 1.0 + exp * 0.3, 1.45]} end={[-3.0, 1.65 + exp * 0.6, -1.55]} lift={0.75} color="#10B981" speed={0.48} packetCount={3} />
            <ConduitCurve start={[3.3, 0.95 + exp * 0.3, 1.45]} end={[-2.75, 1.65 + exp * 0.6, -1.55]} lift={1.05} color="#2563EB" reverseColor="#38BDF8" speed={0.44} packetCount={3} bidirectional />
            <ConduitCurve start={[-2.75, 1.75 + exp * 0.6, -1.55]} end={[-0.5, 1.75 + exp * 0.6, -1.55]} lift={0.48} color="#F59E0B" reverseColor="#10B981" speed={0.55} packetCount={3} bidirectional />
            <ConduitCurve start={[0.5, 1.75 + exp * 0.6, -1.55]} end={[2.75, 1.75 + exp * 0.6, -1.55]} lift={0.48} color="#10B981" reverseColor="#EA580C" speed={0.55} packetCount={3} bidirectional />
          </group>
        </CadViewportCanvas>

        <SpecOverlayCard
          items={STACK_STAGES}
          activeId={activeIdx}
          onSelect={(id) => setActiveIdx(Number(id))}
          body={STACK_STAGES[activeIdx].spec}
          maxWidth={500}
        />
      </div>
    </div>
  );
}

/* ============================================================================
   SLIDE 07 — REALTIME SYNC, OPEN SERVER CAGE & GLASS CLOUD (Matches ref_07.jpg!)
   ============================================================================ */
const DB_PARTS = [
  { id: 'edge', code: 'DB-01', name: '4 Edge Offline Terminals (Phone/MDT/PC/Router)', spec: 'Tiered slate pedestals: SafeWalk iPhone, rugged MDT tablet, station PC tower & 4-antenna GSM router.' },
  { id: 'wal', code: 'DB-02', name: 'Open Aluminum Server Cage + Glowing Emerald WAL DBs', spec: 'Center open aluminum-extrusion rack with bundled cyan/amber optical cables & glowing green SQLite WAL disc stacks.' },
  { id: 'cloud', code: 'DB-03', name: 'Supabase Cloud Cluster + Frosted Glass 3D Cloud', spec: 'Brushed-steel racks under a translucent frosted glass 3D cloud feeding PostgreSQL (14+2 tables).' },
  { id: 'gis', code: 'GIS-01', name: 'Dual GIS Desk: Topographic Map + Earth Globe', spec: 'Leaflet 2D station tiling paired with CesiumJS 3D Earth globe & OSRM telemetry.' },
];

const DB_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'edge', position: [-2.2, 2.25, 3.8], target: [-3.6, 1.05, 0] },
  { id: 'wal', position: [1.3, 2.2, 3.4], target: [0, 1.35, 0] },
  { id: 'cloud', position: [4.6, 2.9, 2.8], target: [3.4, 1.7, -0.75] },
  { id: 'gis', position: [4.8, 1.95, 3.7], target: [3.7, 0.9, 1.05] },
];

export function DatabaseSyncScene() {
  const { tokens } = useTheme();
  const [preset, setPreset] = React.useState<CameraPreset>('ISOMETRIC');
  const [trigger, setTrigger] = React.useState(0);
  const [exploded, setExploded] = React.useState(false);
  const [pins, setPins] = React.useState(true);
  const [showGrid, setShowGrid] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(false);
  const {
    selectedId: sel,
    setSelectedId: setSel,
    focused,
    cinematicTour,
    focusView,
    focusTrigger,
    resetToOverview,
    toggleCinematicTour,
    handleUserInteract,
  } = useCinematicFocus(DB_WAYPOINTS, 'wal');
  const info = DB_PARTS.find((p) => p.id === sel) || DB_PARTS[0];

  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const phoneTex = React.useMemo(() => getSafeWalkPhoneTexture(), []);
  const mdtTex = React.useMemo(() => getOfficerMdtTexture(), []);
  const codeTex = React.useMemo(() => getCodeIdeTexture(), []);
  const topoTex = React.useMemo(() => getTopoContourTexture(), []);
  const earthTex = React.useMemo(() => getEarthGlobeTexture(), []);
  const exp = exploded ? 0.55 : 0;

  return (
    <div className="relative w-full h-full flex flex-col border" style={{ backgroundColor: tokens.canvasBg, borderColor: tokens.border }}>
      <SceneToolbar
        preset={preset}
        onPreset={(p) => { setPreset(p); setTrigger((n) => n + 1); }}
        showLabels={pins}
        onToggleLabels={() => setPins((v) => !v)}
        exploded={exploded}
        onToggleExploded={() => setExploded((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        cinematicTour={cinematicTour}
        onToggleCinematicTour={toggleCinematicTour}
        isFocused={focused}
        onResetOverview={resetToOverview}
        badge="REAL-TIME SYNC + SQLITE WAL + GLASS CLOUD"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[5.4, 4.2, 10.2]} fov={32} gridSize={38} studioTone="light" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[5.4, 4.2, 10.2]}
            topPosition={[0.01, 14.5, 0.01]}
            elevationPosition={[0.01, 2.4, 11.8]}
            target={[0, 1.05, 0]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Brushed-Aluminum & Concrete Plinth with Recessed Warm LED Underglow Strip (Matches ref_07.jpg!) */}
          <ChamferedBox args={[11.8, 0.14, 5.2]} position={[0, 0.07, 0]} color="#40454E" bevel={0.015} roughness={0.65} />
          <mesh position={[0, 0.16, 0]}><boxGeometry args={[11.55, 0.04, 4.95]} /><meshStandardMaterial color="#FFE9B5" emissive="#FCD34D" emissiveIntensity={1.15} /></mesh>
          <ChamferedBox args={[11.8, 0.16, 5.2]} position={[0, 0.26, 0]} color="#A8AEB6" bumpMap={concreteBump} bumpScale={0.008} bevel={0.02} metalness={0.55} roughness={0.45} />

          {/* LEFT: Tiered Dark Slate Pedestals with 4 Edge Terminals */}
          <group position={[-3.6, 0.34, 0]} onClick={(e) => { e.stopPropagation(); setSel('edge'); }}>
            {/* Upper Rear Tier */}
            <ChamferedBox args={[3.2, 0.62, 1.4]} position={[0, 0.31, -0.85]} color="#353A44" bevel={0.02} roughness={0.65} />
            <SmartphoneModel position={[-0.9, 1.28, -0.85]} rotation={[-0.12, 0.25, 0]} scale={0.68} screenTexture={phoneTex} />
            {/* Ruggedized Field Tablet */}
            <group position={[0.45, 0.96, -0.85]} rotation={[-0.22, -0.1, 0]}>
              <ChamferedBox args={[1.22, 0.78, 0.09]} color="#222730" bevel={0.018} roughness={0.68} />
              <TexturedScreen size={[1.04, 0.62]} position={[0, 0, 0.05]} texture={mdtTex} emissiveIntensity={0.55} />
            </group>

            {/* Lower Front Tier */}
            <ChamferedBox args={[3.2, 0.24, 1.9]} position={[0, 0.12, 0.95]} color="#3A404B" bevel={0.02} roughness={0.65} />
            <ChamferedBox args={[0.38, 0.72, 0.78]} position={[-1.05, 0.6, 0.9]} color="#2A2F38" bevel={0.015} metalness={0.5} />
            <group position={[-0.22, 0.68, 0.88]} rotation={[0, 0.12, 0]}>
              <ChamferedBox args={[0.92, 0.62, 0.04]} color="#1C2028" bevel={0.01} />
              <TexturedScreen size={[0.84, 0.54]} position={[0, 0, 0.024]} texture={codeTex} emissiveIntensity={0.55} />
            </group>
            {/* Live Field Operator + Laptop Syncing Offline Queue */}
            <LaptopUnit position={[0.35, 0.24, 0.92]} rotationY={-0.28} scale={0.55} />
            <SculptedPerson position={[0.18, 0.04, 1.48]} rotationY={Math.PI} pose="seated" role="operator" scale={0.52} />
            {/* Rugged 4-Antenna Industrial Router */}
            <group position={[0.95, 0.36, 1.0]}>
              <ChamferedBox args={[0.72, 0.24, 0.58]} color="#262B34" bevel={0.012} metalness={0.55} />
              {[-0.22, 0.22].map((ax, i) => (
                <mesh key={i} position={[ax, 0.42, -0.18]}><cylinderGeometry args={[0.018, 0.024, 0.68, 10]} /><meshStandardMaterial color="#181C22" /></mesh>
              ))}
            </group>
          </group>

          {/* Frameless Glass Partition 1 */}
          <ZoneDivider position={[-1.55, 0.34, 0]} length={4.2} height={2.35} />

          {/* CENTER: Open Aluminum-Extrusion Server Cage + Glowing Emerald WAL DBs */}
          <ExplodableGroup offset={[0, exp * 0.4, 0]}>
            <group position={[0, 0.34, 0]} onClick={(e) => { e.stopPropagation(); setSel('wal'); }}>
              <SculptedServerRack position={[0, 0, 0]} height={2.35} variant="open" accentColor="#10B981" />
              <DatabaseDrum3D position={[-0.22, 0.08, -0.15]} color="#10B981" ringColor="#A7F3D0" scale={0.44} layers={5} glowColor="#10B981" schemaVariant="sqlite_wal" />
              <DatabaseDrum3D position={[0.24, 0.08, 0.15]} color="#10B981" ringColor="#A7F3D0" scale={0.44} layers={5} glowColor="#10B981" schemaVariant="sqlite_wal" />
            </group>
          </ExplodableGroup>

          {/* Frameless Glass Partition 2 */}
          <ZoneDivider position={[1.55, 0.34, 0]} length={4.2} height={2.35} />

          {/* RIGHT: Brushed-Steel Racks + Frosted Glass 3D Cloud + Topo Map + Earth Globe (Matches ref_07.jpg!) */}
          <group position={[3.6, 0.34, 0]}>
            <group position={[-0.2, 0, -0.75]} onClick={(e) => { e.stopPropagation(); setSel('cloud'); }}>
              <SculptedServerRack position={[-0.55, 0, 0]} height={1.85} accentColor="#10B981" />
              <SculptedServerRack position={[0.55, 0, 0]} height={1.85} accentColor="#38BDF8" />
              <DatabaseDrum3D position={[0, 0.08, 0.28]} color="#0284C7" ringColor="#BAE6FD" scale={0.46} layers={4} translucent schemaVariant="postgres" />
              {/* Frosted Translucent Glass 3D Cloud Sculpture */}
              <ExplodableGroup offset={[0, exp * 0.5, 0]}>
                <group position={[0, 2.38, 0]}>
                  {[
                    [0, 0.18, 0, 0.46],
                    [-0.45, 0.04, 0, 0.34],
                    [0.45, 0.04, 0, 0.36],
                    [-0.22, 0.25, 0.08, 0.32],
                    [0.24, 0.22, -0.06, 0.3],
                  ].map(([cx, cy, cz, cr], i) => (
                    <mesh key={i} position={[cx, cy, cz]}>
                      <sphereGeometry args={[cr, 24, 18]} />
                      <meshPhysicalMaterial color="#D9EAEF" roughness={0.22} metalness={0.12} clearcoat={0.9} transparent opacity={0.62} />
                    </mesh>
                  ))}
                </group>
              </ExplodableGroup>
            </group>

            <group position={[0.1, 0, 1.05]} onClick={(e) => { e.stopPropagation(); setSel('gis'); }}>
              <group position={[-0.55, 0.48, 0]} rotation={[-0.32, 0.15, 0]}>
                <ChamferedBox args={[1.18, 0.78, 0.045]} color="#1E222A" bevel={0.01} />
                <TexturedScreen size={[1.1, 0.7]} position={[0, 0, 0.026]} texture={topoTex} emissiveIntensity={0.45} />
              </group>
              <group position={[0.72, 0.62, 0]}>
                <mesh castShadow><sphereGeometry args={[0.45, 32, 24]} /><meshStandardMaterial map={earthTex} roughness={0.36} /></mesh>
                <mesh position={[0, -0.52, 0]}><cylinderGeometry args={[0.035, 0.18, 0.14, 16]} /><meshStandardMaterial color="#9CA3AF" metalness={0.85} /></mesh>
              </group>
            </group>
          </group>

          {pins && (
            <group>
              <CalloutPin from={[-3.6, 1.6, -0.8]} to={[-3.6, 2.45, -0.8]} label="4 EDGE OFFLINE TERMINALS" sub="LOCALSTORAGE · IDB · QUEUE" color="#DC2626" onClick={() => setSel('edge')} />
              <CalloutPin from={[0, 2.6 + exp * 0.4, 0]} to={[0, 3.3 + exp * 0.4, 0]} label="OPEN WAL SERVER CAGE" sub="NODE :5001 · SQLITE WAL (26)" color="#059669" onClick={() => setSel('wal')} />
              <CalloutPin from={[3.4, 2.7 + exp * 0.5, -0.75]} to={[3.4, 3.45 + exp * 0.5, -0.75]} label="SUPABASE GLASS CLOUD" sub="POSTGRES (14+2) · RLS" color="#0284C7" onClick={() => setSel('cloud')} />
              <CalloutPin from={[3.7, 1.15, 1.05]} to={[4.1, 1.85, 1.45]} label="TOPO MAP + EARTH GLOBE" sub="LEAFLET 2D ≠ CESIUMJS 3D" color="#D97706" onClick={() => setSel('gis')} />
            </group>
          )}

          {/* Edge Queue -> SQLite WAL -> Supabase Postgres -> GIS Sync Streams */}
          <group>
            <ConduitCurve start={[-2.75, 1.25, -0.85]} end={[-0.45, 1.55 + exp * 0.4, -0.15]} lift={0.55} color="#10B981" reverseColor="#38BDF8" speed={0.54} packetCount={3} bidirectional />
            <ConduitCurve start={[-2.65, 0.85, 1.0]} end={[-0.45, 1.15 + exp * 0.4, 0.2]} lift={0.45} color="#F59E0B" speed={0.5} packetCount={3} />
            <ConduitCurve start={[0.45, 1.65 + exp * 0.4, -0.1]} end={[3.2, 2.15 + exp * 0.25, -0.75]} lift={0.62} color="#38BDF8" reverseColor="#10B981" speed={0.56} packetCount={3} bidirectional />
            <ConduitCurve start={[3.4, 1.55, -0.75]} end={[3.75, 1.05, 1.05]} lift={0.45} color="#D97706" speed={0.48} packetCount={2} />
          </group>
        </CadViewportCanvas>

        <SpecOverlayCard items={DB_PARTS} activeId={sel} onSelect={(id) => setSel(String(id))} body={info.spec} />
      </div>
    </div>
  );
}

/* ============================================================================
   SLIDE 08 — BRUSHED ALUMINUM 4U COMMAND NODE & GATEWAY (Matches ref_08.jpg!)
   ============================================================================ */
const HW_PARTS = [
  { id: 'chassis', code: 'HW-01', name: 'Local Command Node 4U Server Chassis', spec: 'Brushed-aluminum 4U rackmount enclosure with broad hexagonal perforated intake, cast rack handles, 7 hot-swap NVMe/SAS trays & explodable dual-CPU motherboard.' },
  { id: 'gateway', code: 'HW-02', name: 'Field Receiver / SMS Gateway Node', spec: 'Low-profile anodized field gateway with OLED spectrum window, twin RP-SMA antennas, and serviceable FR4 gateway PCB.' },
];

const HW_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'chassis', position: [2.8, 1.85, 4.1], target: [1.25, 0.72, 0.35] },
  { id: 'gateway', position: [-1.8, 1.35, 3.1], target: [-2.6, 0.45, 0.25] },
];

export function HardwareEngineeringScene() {
  const { tokens } = useTheme();
  const [preset, setPreset] = React.useState<CameraPreset>('ISOMETRIC');
  const [trigger, setTrigger] = React.useState(0);
  const [exploded, setExploded] = React.useState(false);
  const [pins, setPins] = React.useState(true);
  const [showGrid, setShowGrid] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(false);
  const {
    selectedId: sel,
    setSelectedId: setSel,
    focused,
    cinematicTour,
    focusView,
    focusTrigger,
    resetToOverview,
    toggleCinematicTour,
    handleUserInteract,
  } = useCinematicFocus(HW_WAYPOINTS, 'chassis');
  const info = HW_PARTS.find((p) => p.id === sel) || HW_PARTS[0];

  const specTex = React.useMemo(() => getSpectrumTexture(), []);
  const pcbTex = React.useMemo(() => getPcbSilkscreenTexture('#15532E'), []);
  const brushedBump = React.useMemo(() => getBrushedMetalBump(), []);
  const meshBump = React.useMemo(() => getHoneycombMeshBump(), []);
  const exp = exploded ? 0.95 : 0;

  return (
    <div className="relative w-full h-full flex flex-col border" style={{ backgroundColor: tokens.canvasBg, borderColor: tokens.border }}>
      <SceneToolbar
        preset={preset}
        onPreset={(p) => { setPreset(p); setTrigger((n) => n + 1); }}
        showLabels={pins}
        onToggleLabels={() => setPins((v) => !v)}
        exploded={exploded}
        onToggleExploded={() => setExploded((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        cinematicTour={cinematicTour}
        onToggleCinematicTour={toggleCinematicTour}
        isFocused={focused}
        onResetOverview={resetToOverview}
        badge="INDUSTRIAL 4U SERVER CHASSIS + GATEWAY"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[3.8, 2.2, 6.8]} fov={31} gridSize={30} studioTone="light" studioFloorColor="#D8D6D0" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[3.8, 2.2, 6.8]}
            topPosition={[0.01, 10.5, 0.01]}
            elevationPosition={[0.01, 1.4, 8.2]}
            target={[0.3, 0.72, 0]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Hero Unit: Brushed Aluminum 4U Command Node Server Chassis (Matches ref_08.jpg!) */}
          <group position={[1.25, 0, 0]} onClick={(e) => { e.stopPropagation(); setSel('chassis'); }}>
            {/* Lower Chassis Tub + Internal Micro-Detailed Dual-Socket Motherboard */}
            <ChamferedBox args={[3.4, 0.14, 2.9]} position={[0, 0.07, 0]} color="#8C929A" bumpMap={brushedBump} bevel={0.015} metalness={0.85} roughness={0.28} />
            <mesh position={[-0.25, 0.18, 0]} receiveShadow><boxGeometry args={[2.4, 0.04, 2.2]} /><meshStandardMaterial map={pcbTex} roughness={0.34} metalness={0.08} /></mesh>
            {/* Etched Silicon CPU Dies with Gold Wire-Bonds beside/beneath Copper Heatsinks */}
            <IcChip position={[-0.55, 0.21, -0.2]} size={[0.56, 0.032, 0.56]} pinsPerSide={12} showDie />
            <IcChip position={[0.35, 0.21, -0.2]} size={[0.56, 0.032, 0.56]} pinsPerSide={12} showDie />
            <ExtrudedHeatsink position={[-0.55, 0.38, -0.2]} size={[0.68, 0.22, 0.68]} fins={8} color="#C76D45" />
            <ExtrudedHeatsink position={[0.35, 0.38, -0.2]} size={[0.68, 0.22, 0.68]} fins={8} color="#C76D45" />
            {/* ECC DDR4 DIMMs with Gold Contact Fingers & Micro 0402 DRAM ICs */}
            {[0.25, 0.37, 0.49, 0.61].map((dz, i) => (
              <group key={i} position={[-0.55, 0.27, dz]}>
                <mesh><boxGeometry args={[0.75, 0.11, 0.028]} /><meshStandardMaterial color="#1E40AF" metalness={0.5} /></mesh>
                <mesh position={[0, -0.058, 0]}><boxGeometry args={[0.72, 0.012, 0.032]} /><meshStandardMaterial color="#D4A037" metalness={0.92} roughness={0.2} /></mesh>
              </group>
            ))}
            {/* Dual M.2 NVMe SSD Blades + Controller Silicon */}
            {[-0.65, -0.84].map((mz, i) => (
              <group key={i} position={[0.32, 0.215, mz]}>
                <mesh><boxGeometry args={[0.48, 0.016, 0.12]} /><meshStandardMaterial color="#111827" roughness={0.4} /></mesh>
                <IcChip position={[-0.14, 0.014, 0]} size={[0.09, 0.014, 0.09]} pinsPerSide={4} showDie />
              </group>
            ))}
            <ChamferedBox args={[0.78, 0.56, 1.22]} position={[1.05, 0.42, -0.65]} color="#4B5563" bevel={0.02} metalness={0.65} />

            {/* Brushed Aluminum Side/Top Enclosure Shell */}
            <ExplodableGroup offset={[0, exp * 1.15, 0]}>
              <ChamferedBox
                args={[3.38, 1.12, 2.86]}
                position={[0, 0.72, 0]}
                color="#BFC4CA"
                bumpMap={brushedBump}
                bumpScale={0.008}
                bevel={0.02}
                metalness={0.88}
                roughness={0.24}
                transparent={exploded}
                opacity={exploded ? 0.55 : 1}
              />
            </ExplodableGroup>

            {/* Front Brushed Aluminum Faceplate, Hex Mesh Grille, 7 Drive Bays & Cast Handles */}
            <ExplodableGroup offset={[0, 0, exp * 0.65]}>
              <ChamferedBox
                args={[3.72, 1.26, 0.14]}
                position={[0, 0.66, 1.48]}
                color="#C6CACF"
                bumpMap={brushedBump}
                bumpScale={0.008}
                bevel={0.022}
                metalness={0.9}
                roughness={0.22}
              />
              {/* Broad Hexagonal Perforated Cooling Intake Grille */}
              <mesh position={[-0.44, 0.62, 1.56]} castShadow>
                <boxGeometry args={[1.92, 0.88, 0.025]} />
                <meshStandardMaterial color="#6D747E" map={meshBump} bumpMap={meshBump} bumpScale={0.045} metalness={0.72} roughness={0.36} />
              </mesh>
              {/* Machined Power Button + Amber/Green LEDs */}
              <mesh position={[-1.22, 1.14, 1.56]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.048, 0.048, 0.025, 20]} />
                <meshStandardMaterial color="#D8DDE2" metalness={0.95} roughness={0.14} />
              </mesh>
              <mesh position={[-1.06, 1.14, 1.56]}><sphereGeometry args={[0.015, 8, 8]} /><meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.5} /></mesh>
              <mesh position={[-0.98, 1.14, 1.56]}><sphereGeometry args={[0.015, 8, 8]} /><meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.5} /></mesh>

              {/* 7 Vertically Stacked Hot-Swap Drive Trays */}
              {Array.from({ length: 7 }, (_, b) => (
                <group key={b} position={[1.02, 0.24 + b * 0.138, 1.565]}>
                  <ChamferedBox args={[0.84, 0.115, 0.05]} color="#353A42" bevel={0.008} metalness={0.58} roughness={0.36} />
                  <mesh position={[-0.31, 0, 0.032]}><boxGeometry args={[0.11, 0.055, 0.022]} /><meshStandardMaterial color="#1D2229" /></mesh>
                  <mesh position={[0.32, 0, 0.032]}><sphereGeometry args={[0.012, 8, 8]} /><meshStandardMaterial color={b === 2 ? '#F59E0B' : '#22C55E'} emissive={b === 2 ? '#F59E0B' : '#22C55E'} emissiveIntensity={1.2} /></mesh>
                </group>
              ))}

              {/* Rack Ear Mounting Holes & Cast Dark Contoured Handles */}
              {[-1.58, 1.58].map((hx, i) => (
                <group key={i} position={[hx, 0.66, 1.62]}>
                  <ChamferedBox args={[0.11, 0.94, 0.18]} color="#4B525C" bevel={0.025} metalness={0.82} roughness={0.28} />
                </group>
              ))}
            </ExplodableGroup>
          </group>

          {/* Left Companion: Field Receiver / SMS Gateway Node */}
          <group position={[-2.6, 0, 0.25]} onClick={(e) => { e.stopPropagation(); setSel('gateway'); }}>
            <ChamferedBox args={[1.95, 0.12, 1.5]} position={[0, 0.06, 0]} color="#3A404A" bevel={0.015} metalness={0.75} />
            <mesh position={[0, 0.15, 0]}><boxGeometry args={[1.7, 0.04, 1.25]} /><meshStandardMaterial map={pcbTex} roughness={0.34} metalness={0.08} /></mesh>
            <IcChip position={[-0.25, 0.19, 0]} size={[0.38, 0.035, 0.38]} pinsPerSide={8} showDie />
            {[-0.12, -0.04, 0.04, 0.12].map((rz, idx) => (
              <mesh key={idx} position={[0.06, 0.182, rz]}>
                <boxGeometry args={[0.045, 0.012, 0.024]} />
                <meshStandardMaterial color="#D4A037" metalness={0.88} roughness={0.22} />
              </mesh>
            ))}
            <RfShieldCan position={[0.42, 0.2, -0.1]} size={[0.5, 0.08, 0.48]} />
            <ToroidCoil position={[-0.65, 0.2, 0.35]} radius={0.07} />
            <Rj45Port position={[-0.4, 0.2, -0.58]} accentColor="#B8BDC4" />
            <ExplodableGroup offset={[0, exp * 0.85, 0]}>
              <ChamferedBox args={[1.92, 0.34, 1.46]} position={[0, 0.36, 0]} color="#B8BDC4" bumpMap={brushedBump} bevel={0.022} metalness={0.86} roughness={0.25} />
              <TexturedScreen size={[0.62, 0.2]} position={[0, 0.36, 0.735]} texture={specTex} emissiveIntensity={0.6} />
              {[-0.55, 0.55].map((ax, i) => (
                <group key={i} position={[ax, 0.55, -0.55]}>
                  <mesh><cylinderGeometry args={[0.04, 0.04, 0.1, 12]} /><meshStandardMaterial color="#D4A037" metalness={0.92} /></mesh>
                  <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.022, 0.032, 0.76, 12]} /><meshStandardMaterial color="#181C22" /></mesh>
                </group>
              ))}
            </ExplodableGroup>
          </group>

          {pins && (
            <group>
              <CalloutPin from={[1.25, 1.32 + exp * 1.15, 0]} to={[1.25, 2.05 + exp * 1.15, 0]} label="COMMAND NODE 4U" sub="BRUSHED AL · HEX INTAKE" color="#0284C7" onClick={() => setSel('chassis')} />
              <CalloutPin from={[2.27, 0.65, 1.58 + exp * 0.65]} to={[2.9, 1.3, 2.1 + exp * 0.65]} label="7× HOT-SWAP NVME BAYS" sub="LATCH TRAYS + TELEMETRY LEDS" color="#059669" onClick={() => setSel('chassis')} />
              <CalloutPin from={[-2.6, 0.65 + exp * 0.85, 0.25]} to={[-2.7, 1.55 + exp * 0.85, 0.35]} label="FIELD SMS GATEWAY" sub="DUAL RP-SMA + OLED" color="#D97706" onClick={() => setSel('gateway')} />
            </group>
          )}

          {/* Gateway <-> 4U Command Node Ethernet & Telemetry Backhaul */}
          <group>
            <ConduitCurve start={[-2.05, 0.72 + exp * 0.6, -0.25]} end={[-0.35, 0.68, -0.25]} lift={0.45} color="#0284C7" reverseColor="#F59E0B" speed={0.58} packetCount={3} bidirectional />
            <ConduitCurve start={[-1.75, 0.35, 0.3]} end={[-0.35, 0.35, 0.3]} lift={0.28} color="#10B981" speed={0.52} packetCount={2} />
          </group>
        </CadViewportCanvas>

        <SpecOverlayCard items={HW_PARTS} activeId={sel} onSelect={(id) => setSel(String(id))} body={info.spec} />
      </div>
    </div>
  );
}

/* ============================================================================
   SLIDE 09 — SECURITY ARCHES LAB + COPPER FARADAY GHOSTESP LAB (Matches ref_09.jpg!)
   ============================================================================ */
const SEC_PARTS = [
  { id: 'implemented', code: 'SEC-L1..L5', name: 'L1–L5 Active Security Arches + Laser Data Vault', spec: 'Brushed-aluminum U-arches with emerald inner glow & laser beam authenticating Edge TLS → JWT → RBAC → Socket → SHA-256 RLS.' },
  { id: 'proposed', code: 'SEC-L6..L7', name: 'L6–L7 Proposed Zero-Trust & Hardware MFA Arches', spec: 'Amber-lit roadmap security arches for Zero-Trust KMS key rotation and tamper-evident hardware MFA audit.' },
  { id: 'ghostesp', code: 'SUB-GESP', name: 'Red-Framed RF Lab: Copper Faraday Cage + GhostESP', spec: 'Isolated lab behind red steel-framed glass housing a copper-mesh Faraday cage, GhostESP tactical unit & coax RF bench.' },
];

const SEC_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'implemented', position: [-1.6, 2.4, 3.9], target: [-2.8, 1.15, -0.3] },
  { id: 'proposed', position: [-0.8, 2.3, 3.5], target: [-2.05, 1.15, -0.3] },
  { id: 'ghostesp', position: [5.6, 2.25, 3.85], target: [5.15, 1.35, 0.45] },
];

export function SecurityGhostEspScene() {
  const { tokens } = useTheme();
  const [preset, setPreset] = React.useState<CameraPreset>('ISOMETRIC');
  const [trigger, setTrigger] = React.useState(0);
  const [exploded, setExploded] = React.useState(false);
  const [pins, setPins] = React.useState(true);
  const [showGrid, setShowGrid] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(false);
  const {
    selectedId: sel,
    setSelectedId: setSel,
    focused,
    cinematicTour,
    focusView,
    focusTrigger,
    resetToOverview,
    toggleCinematicTour,
    handleUserInteract,
  } = useCinematicFocus(SEC_WAYPOINTS, 'implemented');
  const info = SEC_PARTS.find((p) => p.id === sel) || SEC_PARTS[0];

  const floorTex = React.useMemo(() => getPolishedConcreteAlbedo(true), []);
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const faradayAlpha = React.useMemo(() => getFaradayMeshAlpha(), []);
  const specTex = React.useMemo(() => getSpectrumTexture(), []);
  const exp = exploded ? 0.55 : 0;

  const gates = [
    { x: -5.0, c: '#34D399', prop: false },
    { x: -4.1, c: '#34D399', prop: false },
    { x: -3.2, c: '#34D399', prop: false },
    { x: -2.3, c: '#F59E0B', prop: true },
    { x: -1.4, c: '#F59E0B', prop: true },
    { x: -0.5, c: '#34D399', prop: false },
    { x: 0.4, c: '#34D399', prop: false },
  ];

  return (
    <div className="relative w-full h-full flex flex-col border" style={{ backgroundColor: tokens.canvasBg, borderColor: tokens.border }}>
      <SceneToolbar
        preset={preset}
        onPreset={(p) => { setPreset(p); setTrigger((n) => n + 1); }}
        showLabels={pins}
        onToggleLabels={() => setPins((v) => !v)}
        exploded={exploded}
        onToggleExploded={() => setExploded((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        cinematicTour={cinematicTour}
        onToggleCinematicTour={toggleCinematicTour}
        isFocused={focused}
        onResetOverview={resetToOverview}
        badge="SECURITY LAB + COPPER FARADAY GHOSTESP"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[2.4, 4.6, 10.2]} fov={33} gridSize={42} studioTone="dark" studioFloorColor="#15171C" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[2.4, 4.6, 10.2]}
            topPosition={[0.01, 15.8, 0.01]}
            elevationPosition={[0.01, 2.4, 12.2]}
            target={[0.6, 1.15, 0]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Cutaway Lab Concrete Floor & Walls */}
          <mesh position={[0.4, 0.05, 0]} receiveShadow>
            <boxGeometry args={[14.2, 0.1, 7.6]} />
            <meshStandardMaterial map={floorTex} bumpMap={concreteBump} bumpScale={0.006} roughness={0.38} metalness={0.16} />
          </mesh>
          <mesh position={[0.4, 1.9, -3.7]} receiveShadow><boxGeometry args={[14.2, 3.6, 0.18]} /><meshStandardMaterial color="#3A3F47" bumpMap={concreteBump} roughness={0.86} /></mesh>
          <mesh position={[-6.6, 1.9, 0]} receiveShadow><boxGeometry args={[0.18, 3.6, 7.6]} /><meshStandardMaterial color="#353A42" bumpMap={concreteBump} roughness={0.86} /></mesh>
          <mesh position={[7.4, 1.9, 0]} receiveShadow><boxGeometry args={[0.18, 3.6, 7.6]} /><meshStandardMaterial color="#464B54" bumpMap={concreteBump} roughness={0.86} /></mesh>

          {/* Acoustic Wall Panels & Overhead Steel Trusses */}
          {[-4.8, -3.3, -1.8, -0.3].map((ax, i) => (
            <mesh key={i} position={[ax, 1.95, -3.56]}><boxGeometry args={[1.05, 1.6, 0.08]} /><meshStandardMaterial color="#23272E" roughness={0.94} /></mesh>
          ))}
          <ExplodableGroup offset={[0, exp * 0.8, 0]}>
            {[-2.2, 0, 2.2].map((tz, i) => (
              <mesh key={i} position={[0.4, 3.65, tz]}><boxGeometry args={[14.0, 0.1, 0.1]} /><meshStandardMaterial color="#5A616C" metalness={0.78} roughness={0.35} /></mesh>
            ))}
          </ExplodableGroup>

          {/* LEFT (72%): Twin Steel Floor Rails + 7 Curved Brushed-Aluminum U-Arches + Laser Beam -> Server Rack */}
          <group position={[-0.2, 0.1, -0.3]}>
            <mesh position={[-2.2, 0.04, -0.85]}><boxGeometry args={[6.8, 0.06, 0.12]} /><meshStandardMaterial color="#7C8591" metalness={0.85} /></mesh>
            <mesh position={[-2.2, 0.04, 0.85]}><boxGeometry args={[6.8, 0.06, 0.12]} /><meshStandardMaterial color="#7C8591" metalness={0.85} /></mesh>

            {gates.map((g, i) => (
              <ExplodableGroup key={i} offset={[0, exp * (g.prop ? 0.5 : 0.15), 0]}>
                <SculptedSecurityPortal
                  position={[g.x, 0.06, 0]}
                  accentColor={g.c}
                  proposed={g.prop}
                  onClick={(e) => { e.stopPropagation(); setSel(g.prop ? 'proposed' : 'implemented'); }}
                />
              </ExplodableGroup>
            ))}

            {/* Glowing Central Laser Emitter & Beam through all 7 Arches into Vault Rack */}
            <mesh position={[-5.7, 0.72, 0]}><boxGeometry args={[0.32, 0.28, 0.28]} /><meshStandardMaterial color="#252A33" metalness={0.75} /></mesh>
            <mesh position={[-1.9, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 7.6, 12]} />
              <meshStandardMaterial color="#A5F3FC" emissive="#67E8F9" emissiveIntensity={2.2} />
            </mesh>

            {/* Rear Armored Data Vault Server Rack */}
            <SculptedServerRack position={[2.25, 0, -1.6]} height={2.35} accentColor="#10B981" onClick={(e) => { e.stopPropagation(); setSel('implemented'); }} />
          </group>

          {/* Red-Framed Steel & Glass Security Dividing Wall (Matches ref_09.jpg!) */}
          <group position={[2.75, 0.1, 0]}>
            <mesh position={[0, 1.75, 0]}>
              <boxGeometry args={[0.035, 3.4, 7.2]} />
              <meshPhysicalMaterial color="#B5CED6" roughness={0.05} metalness={0.14} clearcoat={1} transparent opacity={0.22} />
            </mesh>
            {[-3.5, -1.2, 1.1, 3.5].map((mz, i) => (
              <mesh key={i} position={[0, 1.75, mz]}><boxGeometry args={[0.075, 3.45, 0.075]} /><meshStandardMaterial color="#8B262A" metalness={0.62} roughness={0.34} /></mesh>
            ))}
            {[0.06, 3.44].map((my, i) => (
              <mesh key={i} position={[0, my, 0]}><boxGeometry args={[0.075, 0.075, 7.2]} /><meshStandardMaterial color="#8B262A" metalness={0.62} roughness={0.34} /></mesh>
            ))}
          </group>

          {/* RIGHT (28%): RF Telemetry Lab — Bench + Copper-Mesh Faraday Cage + GhostESP Handheld */}
          <group position={[5.15, 0.1, 0.45]} onClick={(e) => { e.stopPropagation(); setSel('ghostesp'); }}>
            {/* Lab Workbench */}
            <ChamferedBox args={[3.6, 0.09, 2.5]} position={[0, 0.85, 0]} color="#22262E" bevel={0.012} roughness={0.55} />
            {[[-1.6, -1.05], [1.6, -1.05], [-1.6, 1.05], [1.6, 1.05]].map(([lx, lz], i) => (
              <mesh key={i} position={[lx, 0.42, lz]}><boxGeometry args={[0.08, 0.84, 0.08]} /><meshStandardMaterial color="#7C8591" metalness={0.85} /></mesh>
            ))}

            {/* Copper-Mesh Faraday Cage Cube (Matches ref_09.jpg!) */}
            <group position={[-0.15, 0.9, 0]}>
              {/* Copper Mesh Panels */}
              {[
                { pos: [0, 0.65, -0.62] as [number, number, number], rot: [0, 0, 0] as [number, number, number], size: [1.32, 1.3] as [number, number] },
                { pos: [-0.66, 0.65, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number], size: [1.24, 1.3] as [number, number] },
                { pos: [0.66, 0.65, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number], size: [1.24, 1.3] as [number, number] },
                { pos: [0, 1.3, 0] as [number, number, number], rot: [Math.PI / 2, 0, 0] as [number, number, number], size: [1.32, 1.24] as [number, number] },
              ].map((p, i) => (
                <mesh key={i} position={p.pos} rotation={p.rot}>
                  <planeGeometry args={p.size} />
                  <meshStandardMaterial color="#B87333" alphaMap={faradayAlpha} alphaTest={0.35} side={THREE.DoubleSide} metalness={0.88} roughness={0.28} />
                </mesh>
              ))}
              {/* Hinged Open Front Faraday Door */}
              <group position={[-0.66, 0.65, 0.62]} rotation={[0, -0.65, 0]}>
                <mesh position={[0.66, 0, 0]}>
                  <planeGeometry args={[1.32, 1.3]} />
                  <meshStandardMaterial color="#B87333" alphaMap={faradayAlpha} alphaTest={0.35} side={THREE.DoubleSide} metalness={0.88} roughness={0.28} />
                </mesh>
                <mesh position={[0.66, 0.65, 0]}><boxGeometry args={[1.34, 0.04, 0.04]} /><meshStandardMaterial color="#B87333" metalness={0.85} /></mesh>
                <mesh position={[0.66, -0.65, 0]}><boxGeometry args={[1.34, 0.04, 0.04]} /><meshStandardMaterial color="#B87333" metalness={0.85} /></mesh>
                <mesh position={[1.32, 0, 0]}><boxGeometry args={[0.04, 1.3, 0.04]} /><meshStandardMaterial color="#B87333" metalness={0.85} /></mesh>
              </group>
              {/* Copper Structural Frame Edges */}
              {[[-0.66, -0.62], [0.66, -0.62], [-0.66, 0.62], [0.66, 0.62]].map(([fx, fz], i) => (
                <mesh key={i} position={[fx, 0.65, fz]}><boxGeometry args={[0.045, 1.32, 0.045]} /><meshStandardMaterial color="#B87333" metalness={0.85} roughness={0.26} /></mesh>
              ))}

              {/* Rugged GhostESP Handheld Tactical Device inside Faraday Cage */}
              <ExplodableGroup offset={[0, exp * 0.45, 0]}>
                <group position={[0, 0.54, 0]} rotation={[-0.25, -0.2, 0]}>
                  <ChamferedBox args={[0.36, 0.72, 0.14]} color="#5A6169" bevel={0.02} metalness={0.45} roughness={0.42} />
                  <TexturedScreen size={[0.28, 0.34]} position={[0, 0.12, 0.075]} texture={specTex} emissiveIntensity={0.8} />
                  <mesh position={[0.1, 0.62, -0.02]}><cylinderGeometry args={[0.015, 0.024, 0.58, 10]} /><meshStandardMaterial color="#181C22" /></mesh>
                  <mesh position={[0, -0.46, -0.05]}><boxGeometry args={[0.26, 0.05, 0.24]} /><meshStandardMaterial color="#8B929B" metalness={0.85} /></mesh>
                </group>
              </ExplodableGroup>
            </group>

            {/* Coaxial Test Cables on Bench */}
            <mesh position={[-1.25, 0.92, 0.68]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.22, 0.018, 8, 24]} />
              <meshStandardMaterial color="#1D2229" roughness={0.6} />
            </mesh>
            <mesh position={[1.15, 0.92, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.24, 0.018, 8, 24]} />
              <meshStandardMaterial color="#1D2229" roughness={0.6} />
            </mesh>
          </group>

          {pins && (
            <group>
              <CalloutPin from={[-3.4, 2.05, -0.3]} to={[-3.4, 2.75, -0.3]} label="L1–L5 SECURITY ARCHES" sub="TLS · JWT · RBAC · SOCKET · RLS" color="#10B981" onClick={() => setSel('implemented')} />
              <CalloutPin from={[-2.05, 2.05, -0.3]} to={[-2.05, 2.85, -0.3]} label="L6–L7 ZERO-TRUST ARCHES" sub="KMS + HARDWARE MFA ROADMAP" color="#F59E0B" onClick={() => setSel('proposed')} />
              <CalloutPin from={[5.0, 2.25, 0.45]} to={[5.0, 2.95, 0.45]} label="COPPER FARADAY + GHOSTESP" sub="ISOLATED RF TELEMETRY LAB" color="#EF4444" onClick={() => setSel('ghostesp')} />
            </group>
          )}

          {/* Authenticated Packet Stream through L1-L7 Arches into Armored Vault + Isolated Faraday RF Probe */}
          <group>
            <ConduitCurve start={[-5.7, 0.82, -0.3]} end={[1.6, 0.82, -0.3]} lift={0.04} color="#34D399" speed={0.62} packetCount={4} packetRadius={0.055} />
            <ConduitCurve start={[1.6, 0.82, -0.3]} end={[2.05, 1.45, -1.9]} lift={0.35} color="#38BDF8" speed={0.55} packetCount={2} />
            <ConduitCurve start={[5.0, 1.48 + exp * 0.45, 0.45]} end={[6.25, 1.04, 1.15]} lift={0.28} color="#EF4444" speed={0.5} packetCount={2} />
          </group>
        </CadViewportCanvas>

        <SpecOverlayCard items={SEC_PARTS} activeId={sel} onSelect={(id) => setSel(String(id))} body={info.spec} />
      </div>
    </div>
  );
}

/* ============================================================================
   SLIDE 10 — DIAGNOSTIC TEST BENCH + GLASS LAB WALL (Matches ref_10.jpg!)
   ============================================================================ */
const AUDIT_GAPS = [
  { id: 'g1', code: 'GAP-01', name: 'CORS PATCH Omission', spec: 'KNOWN GAP · API CORS allowlist omits PATCH method for partial updates.' },
  { id: 'g2', code: 'GAP-02', name: 'State Cloud Service Parity Gaps', spec: 'KNOWN GAP · Local Backend (:5001) and Supabase workflows diverge.' },
  { id: 'g3', code: 'GAP-03', name: 'Socket.IO Evidence Validation Gap', spec: 'KNOWN GAP · HTTP size/MIME validation not mirrored on Socket.IO payloads.' },
  { id: 'g4', code: 'GAP-04', name: 'Station Portal Socket Event Mismatch', spec: 'KNOWN GAP · Event naming mismatch between backend emitters & /station listeners.' },
  { id: 'g5', code: 'GAP-05/06', name: 'Electron & Next.js Route Limits', spec: 'KNOWN GAP · Electron 42.4.1 packaging + Next.js 16.2.7 dynamic route constraints.' },
  { id: 'g6', code: 'GAP-07/08', name: 'SafeWalk Ping + Dev Gateway Key + Scans', spec: 'KNOWN GAP (SafeWalk persistence, hardcoded dev key) · npm audit & pentest: NOT VERIFIED.' },
];

const AUDIT_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'g1', position: [-1.6, 2.05, 3.6], target: [-2.25, 1.05, 1.1] },
  { id: 'g2', position: [4.8, 2.5, 1.2], target: [4.45, 1.4, -2.2] },
  { id: 'g3', position: [0.4, 2.35, 0.8], target: [0.25, 1.4, -2.2] },
  { id: 'g4', position: [-3.2, 2.45, 1.1], target: [-4.5, 1.4, -2.2] },
  { id: 'g5', position: [0.6, 2.4, 1.2], target: [0.1, 1.3, -2.2] },
  { id: 'g6', position: [3.2, 2.1, 4.1], target: [2.65, 1.35, 1.5] },
];

export function AuditGapsScene() {
  const { tokens } = useTheme();
  const [preset, setPreset] = React.useState<CameraPreset>('ISOMETRIC');
  const [trigger, setTrigger] = React.useState(0);
  const [exploded, setExploded] = React.useState(false);
  const [pins, setPins] = React.useState(true);
  const [showGrid, setShowGrid] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(false);
  const {
    selectedId: sel,
    setSelectedId: setSel,
    focused,
    cinematicTour,
    focusView,
    focusTrigger,
    resetToOverview,
    toggleCinematicTour,
    handleUserInteract,
  } = useCinematicFocus(AUDIT_WAYPOINTS, 'g1');
  const info = AUDIT_GAPS.find((p) => p.id === sel) || AUDIT_GAPS[0];

  const floorTex = React.useMemo(() => getPolishedConcreteAlbedo(true), []);
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const codeTex = React.useMemo(() => getCodeIdeTexture(), []);
  const phoneTex = React.useMemo(() => getSafeWalkPhoneTexture(), []);
  const mdtTex = React.useMemo(() => getOfficerMdtTexture(), []);
  const scopeTex = React.useMemo(() => getDiagnosticScopeTexture(), []);
  const exp = exploded ? 0.45 : 0;

  return (
    <div className="relative w-full h-full flex flex-col border" style={{ backgroundColor: tokens.canvasBg, borderColor: tokens.border }}>
      <SceneToolbar
        preset={preset}
        onPreset={(p) => { setPreset(p); setTrigger((n) => n + 1); }}
        showLabels={pins}
        onToggleLabels={() => setPins((v) => !v)}
        exploded={exploded}
        onToggleExploded={() => setExploded((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        cinematicTour={cinematicTour}
        onToggleCinematicTour={toggleCinematicTour}
        isFocused={focused}
        onResetOverview={resetToOverview}
        badge="DIAGNOSTIC LAB BENCH + DEPLOYMENT FLEET"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[3.2, 3.6, 8.8]} fov={33} gridSize={34} studioTone="dark" studioFloorColor="#15171C" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[3.2, 3.6, 8.8]}
            topPosition={[0.01, 13.5, 0.01]}
            elevationPosition={[0.01, 2.2, 10.6]}
            target={[0.2, 1.1, 0.1]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Concrete Lab Floor & Back Walls */}
          <mesh position={[0, 0.05, 0]} receiveShadow>
            <boxGeometry args={[13.6, 0.1, 7.6]} />
            <meshStandardMaterial map={floorTex} bumpMap={concreteBump} bumpScale={0.005} roughness={0.34} metalness={0.18} />
          </mesh>
          <mesh position={[0, 1.9, -3.7]} receiveShadow><boxGeometry args={[13.6, 3.6, 0.18]} /><meshStandardMaterial color="#343840" bumpMap={concreteBump} roughness={0.86} /></mesh>

          {/* BACK ROW (Behind Glass Wall): Tall Rack, IDE PC, Dual Phones, 4U Server, Emerald DB Column */}
          <group position={[0, 0.1, -2.2]}>
            <SculptedServerRack position={[-4.5, 0, 0]} height={2.55} accentColor="#38BDF8" />
            {/* Developer Workstation Table + Seated Engineer + Laptop */}
            <group position={[-2.2, 0, 0]}>
              <ChamferedBox args={[2.1, 0.06, 0.95]} position={[0, 0.85, 0]} color="#252932" bevel={0.01} />
              <ChamferedBox args={[1.25, 0.78, 0.04]} position={[-0.25, 1.38, -0.15]} color="#161A20" bevel={0.01} />
              <TexturedScreen size={[1.18, 0.7]} position={[-0.25, 1.38, -0.12]} texture={codeTex} emissiveIntensity={0.68} />
              <ChamferedBox args={[0.38, 0.68, 0.68]} position={[0.68, 1.2, -0.15]} color="#1D222B" bevel={0.015} metalness={0.6} />
              <LaptopUnit position={[0.25, 0.88, 0.16]} rotationY={-0.25} scale={0.62} />
              <SculptedPerson position={[-0.22, 0, 0.6]} rotationY={Math.PI} pose="seated" role="commander" scale={0.55} />
            </group>
            {/* Dual Smartphone Test Stands */}
            <group position={[0.25, 0, 0]}>
              <ChamferedBox args={[1.6, 0.06, 0.9]} position={[0, 0.95, 0]} color="#252932" bevel={0.01} />
              <SmartphoneModel position={[-0.36, 1.48, 0]} rotation={[-0.12, 0.1, 0]} scale={0.58} screenTexture={phoneTex} />
              <SmartphoneModel position={[0.36, 1.48, 0]} rotation={[-0.12, -0.1, 0]} scale={0.58} screenTexture={mdtTex} />
            </group>
            {/* 4U Rackmount Server on Table */}
            <group position={[2.45, 0, 0]}>
              <ChamferedBox args={[1.85, 0.06, 1.05]} position={[0, 0.98, 0]} color="#252932" bevel={0.01} />
              <ChamferedBox args={[1.45, 0.42, 0.88]} position={[0, 1.24, 0]} color="#4A515C" bevel={0.015} metalness={0.78} />
            </group>
            {/* Glowing Emerald Cylindrical Database Column */}
            <group position={[4.45, 0, 0]}>
              <ChamferedBox args={[1.4, 0.06, 1.1]} position={[0, 0.78, 0]} color="#252932" bevel={0.01} />
              <DatabaseDrum3D position={[0, 0.82, 0]} color="#10B981" ringColor="#A7F3D0" scale={0.78} layers={6} translucent glowColor="#10B981" schemaVariant="er_core" />
            </group>
          </group>

          {/* 4 Modular Frameless Glass Partition Panels (Matches ref_10.jpg!) */}
          <ZoneDivider position={[-2.9, 0.1, -0.85]} rotationY={Math.PI / 2} length={2.5} height={2.55} />
          <ZoneDivider position={[0, 0.1, -0.85]} rotationY={Math.PI / 2} length={2.5} height={2.55} />
          <ZoneDivider position={[2.9, 0.1, -0.85]} rotationY={Math.PI / 2} length={2.5} height={2.55} />

          {/* FOREGROUND: Aluminum-Extrusion ESD Diagnostic Test Bench (8 Modules + Oscilloscope) */}
          <group position={[0.2, 0.1, 1.45]}>
            {/* Aluminum Extrusion Legs + Dark ESD Bench Mat */}
            {[[-3.4, -1.0], [3.4, -1.0], [-3.4, 1.0], [3.4, 1.0]].map(([lx, lz], i) => (
              <mesh key={i} position={[lx, 0.42, lz]}><boxGeometry args={[0.09, 0.84, 0.09]} /><meshStandardMaterial color="#8E96A0" metalness={0.85} /></mesh>
            ))}
            <ChamferedBox args={[7.2, 0.08, 2.35]} position={[0, 0.86, 0]} color="#2C313A" bevel={0.015} roughness={0.62} />
            <mesh position={[0, 0.905, 0]}><boxGeometry args={[6.9, 0.02, 2.1]} /><meshStandardMaterial color="#181B20" roughness={0.85} /></mesh>

            {/* 8 Brushed-Aluminum Sloped Diagnostic Instruments (4x2) */}
            {Array.from({ length: 8 }, (_, idx) => {
              const col = idx % 4;
              const row = Math.floor(idx / 4);
              const x = -2.45 + col * 1.18;
              const z = -0.35 + row * 0.92;
              const mapped = AUDIT_GAPS[Math.min(idx, 5)].id;
              return (
                <SculptedDiagnosticModule
                  key={idx}
                  position={[x, 0.92 + exp * (row + 0.25), z]}
                  statusColor={idx < 4 ? '#10B981' : '#F59E0B'}
                  onClick={(e) => { e.stopPropagation(); setSel(mapped); }}
                />
              );
            })}

            {/* Digital Dual-Channel Oscilloscope (Right Front) */}
            <group position={[2.45, 0.92 + exp * 0.4, 0.05]} rotation={[0, -0.25, 0]} onClick={(e) => { e.stopPropagation(); setSel('g6'); }}>
              <ChamferedBox args={[1.45, 0.88, 0.72]} position={[0, 0.44, 0]} color="#232830" bevel={0.025} metalness={0.5} roughness={0.4} />
              <TexturedScreen size={[0.92, 0.56]} position={[-0.18, 0.46, 0.365]} texture={scopeTex} emissiveIntensity={0.85} />
              {[0.25, 0.45, 0.65].map((ky, i) => (
                <mesh key={i} position={[0.45, ky, 0.365]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.042, 0.042, 0.045, 16]} />
                  <meshStandardMaterial color="#B8C0C8" metalness={0.9} roughness={0.2} />
                </mesh>
              ))}
            </group>
          </group>

          {pins && (
            <group>
              <CalloutPin from={[-4.5, 2.7, -2.2]} to={[-4.5, 3.25, -2.2]} label="VERCEL + BACKEND RACK" color="#38BDF8" />
              <CalloutPin from={[4.45, 2.05, -2.2]} to={[4.15, 2.38, -1.85]} label="SUPABASE DB COLUMN" color="#10B981" />
              <CalloutPin from={[-1.2, 1.35 + exp * 0.4, 1.45]} to={[-1.8, 2.15 + exp * 0.4, 1.9]} label="8× AUDIT DIAGNOSTIC UNITS" sub="G-01..G-08 FAULT MODULES" color="#EF4444" onClick={() => setSel('g1')} />
              <CalloutPin from={[2.65, 1.85 + exp * 0.4, 1.45]} to={[2.9, 2.55 + exp * 0.4, 1.8]} label="NPM AUDIT / PENTEST SCOPE" sub="NOT VERIFIED" color="#F59E0B" onClick={() => setSel('g6')} />
            </group>
          )}

          {/* Diagnostic Probe & Service Parity Audit Streams */}
          <group>
            <ConduitCurve start={[-4.5, 1.85, -2.2]} end={[-2.2, 1.45, -2.2]} lift={0.45} color="#38BDF8" reverseColor="#F59E0B" speed={0.5} packetCount={2} bidirectional />
            <ConduitCurve start={[-2.2, 1.45, -2.2]} end={[0.25, 1.5, -2.2]} lift={0.45} color="#38BDF8" speed={0.52} packetCount={2} />
            <ConduitCurve start={[0.25, 1.5, -2.2]} end={[2.45, 1.35, -2.2]} lift={0.45} color="#F59E0B" speed={0.52} packetCount={2} />
            <ConduitCurve start={[2.45, 1.35, -2.2]} end={[4.45, 1.65, -2.2]} lift={0.45} color="#10B981" reverseColor="#EF4444" speed={0.48} packetCount={3} bidirectional />
            <ConduitCurve start={[2.45, 1.3, -2.2]} end={[2.65, 1.45 + exp * 0.4, 1.5]} lift={0.65} color="#EF4444" speed={0.54} packetCount={3} />
          </group>
        </CadViewportCanvas>

        <SpecOverlayCard items={AUDIT_GAPS} activeId={sel} onSelect={(id) => setSel(String(id))} body={info.spec} accentColor={tokens.accentCrimson} />
      </div>
    </div>
  );
}

/* ============================================================================
   SLIDE 11 — DARK BRUTALIST SMART-CITY COMMAND CAMPUS (Matches ref_11.jpg!)
   ============================================================================ */
const FUTURE_PARTS = [
  { id: 'hq', code: 'CMD-01', name: 'State Command HQ (/admin)', spec: 'Brutalist twin-wing concrete command center with satellite uplink & state-level incident oversight.' },
  { id: 'district', code: 'CMD-02', name: 'District EOC Facility (/command)', spec: 'West brutalist wing coordinating regional multi-station escalations and resource allocation.' },
  { id: 'city', code: 'CMD-03', name: 'City Dispatch Hub (/city/*)', spec: 'East dispatch wing linking 1,088 APSAC sites with OSRM live street routing.' },
  { id: 'precinct', code: 'CMD-04', name: 'Precinct Garage + 5G Tower (/station · /officer)', spec: 'South response garage, rapid-deploy ambulance/interceptor units, and 5G + /receiver SMS tower.' },
];

const FUTURE_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'hq', position: [3.4, 4.1, 1.6], target: [0, 2.0, -2.75] },
  { id: 'district', position: [-5.6, 3.2, 3.2], target: [-3.65, 1.5, -0.45] },
  { id: 'city', position: [5.8, 3.2, 3.2], target: [3.65, 1.5, -0.45] },
  { id: 'precinct', position: [2.8, 2.8, 6.2], target: [0.5, 1.4, 2.55] },
];

export function UnifiedFutureScene() {
  const { tokens } = useTheme();
  const [preset, setPreset] = React.useState<CameraPreset>('ISOMETRIC');
  const [trigger, setTrigger] = React.useState(0);
  const [exploded, setExploded] = React.useState(false);
  const [pins, setPins] = React.useState(true);
  const [showGrid, setShowGrid] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(false);
  const {
    selectedId: sel,
    setSelectedId: setSel,
    focused,
    cinematicTour,
    focusView,
    focusTrigger,
    resetToOverview,
    toggleCinematicTour,
    handleUserInteract,
  } = useCinematicFocus(FUTURE_WAYPOINTS, 'hq');
  const info = FUTURE_PARTS.find((p) => p.id === sel) || FUTURE_PARTS[0];

  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const asphaltTex = React.useMemo(() => getAsphaltAlbedo(), []);
  const exp = exploded ? 0.55 : 0;

  return (
    <div className="relative w-full h-full flex flex-col border" style={{ backgroundColor: tokens.canvasBg, borderColor: tokens.border }}>
      <SceneToolbar
        preset={preset}
        onPreset={(p) => { setPreset(p); setTrigger((n) => n + 1); }}
        showLabels={pins}
        onToggleLabels={() => setPins((v) => !v)}
        exploded={exploded}
        onToggleExploded={() => setExploded((v) => !v)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        cinematicTour={cinematicTour}
        onToggleCinematicTour={toggleCinematicTour}
        isFocused={focused}
        onResetOverview={resetToOverview}
        badge="BRUTALIST SMART-CITY COMMAND CAMPUS"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[9.2, 6.8, 9.8]} fov={32} gridSize={36} studioTone="dark" studioFloorColor="#17191D" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[9.2, 6.8, 9.8]}
            topPosition={[0.01, 15.5, 0.01]}
            elevationPosition={[0.01, 2.6, 12.6]}
            target={[0, 1.25, 0]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Multi-Tiered Stepped Dark Basalt/Concrete Campus Plinths (Matches ref_11.jpg!) */}
          <ChamferedBox args={[11.6, 0.36, 11.6]} position={[0, 0.18, 0]} color="#2A2D33" bumpMap={concreteBump} bumpScale={0.012} bevel={0.03} roughness={0.86} />
          <ChamferedBox args={[10.4, 0.42, 10.4]} position={[0, 0.57, 0]} color="#353941" bumpMap={concreteBump} bumpScale={0.012} bevel={0.025} roughness={0.86} />
          {/* Elevated Upper Command Plazas (North + West + East Wings) */}
          <mesh position={[0, 0.98, -2.55]} receiveShadow castShadow><boxGeometry args={[6.2, 0.42, 4.4]} /><meshStandardMaterial color="#444952" bumpMap={concreteBump} roughness={0.84} /></mesh>
          <mesh position={[-3.65, 0.88, 0.15]} receiveShadow castShadow><boxGeometry args={[2.8, 0.24, 5.2]} /><meshStandardMaterial color="#3F444D" bumpMap={concreteBump} roughness={0.84} /></mesh>
          <mesh position={[3.65, 0.88, 0.15]} receiveShadow castShadow><boxGeometry args={[2.8, 0.24, 5.2]} /><meshStandardMaterial color="#3F444D" bumpMap={concreteBump} roughness={0.84} /></mesh>

          {/* Sunken Central Amphitheater Stairs & Zig-Zag ADA Ramp */}
          {Array.from({ length: 6 }, (_, s) => (
            <mesh key={s} position={[0, 0.8 + s * 0.06, -0.35 - s * 0.18]} receiveShadow>
              <boxGeometry args={[3.4, 0.06, 0.18]} />
              <meshStandardMaterial color="#555A64" roughness={0.84} />
            </mesh>
          ))}
          <mesh position={[1.15, 0.96, -0.65]} rotation={[0.25, 0, 0]} receiveShadow>
            <boxGeometry args={[0.95, 0.08, 1.4]} />
            <meshStandardMaterial color="#686E78" roughness={0.84} />
          </mesh>

          {/* Perimeter Asphalt Ring Road */}
          <mesh position={[0, 0.79, 4.45]} receiveShadow><boxGeometry args={[9.8, 0.02, 0.85]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>
          <mesh position={[-4.45, 0.79, 1.5]} receiveShadow><boxGeometry args={[0.85, 0.02, 6.2]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>
          <mesh position={[4.45, 0.79, 1.5]} receiveShadow><boxGeometry args={[0.85, 0.02, 6.2]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>

          {/* NORTH HQ: Brutalist Twin-Wing Glass & Concrete Command Center w/ Live Furnished Interiors */}
          <ExplodableGroup offset={[0, exp * 0.85, 0]}>
            <group position={[0, 1.19, -2.75]} onClick={(e) => { e.stopPropagation(); setSel('hq'); }}>
              {/* Central Concrete Elevator Core + Visible Server Drum */}
              <mesh position={[0, 0.95, -0.25]} castShadow receiveShadow>
                <boxGeometry args={[1.3, 1.9, 1.35]} />
                <meshStandardMaterial color="#8E908E" bumpMap={concreteBump} bumpScale={0.014} roughness={0.85} />
              </mesh>
              {/* Left & Right Angled Architectural Glazed Wings (Zoom Inside to See Ops & War Room) */}
              {[-1.38, 1.38].map((wx, i) => (
                <group key={i} position={[wx, 0.78, 0]} rotation={[0, i === 0 ? -0.18 : 0.18, 0]}>
                  {/* Concrete Floor Slab, Mid Mezzanine & Roof Canopy */}
                  <mesh position={[0, -0.74, 0]} receiveShadow><boxGeometry args={[1.95, 0.08, 1.18]} /><meshStandardMaterial color="#A3A6A4" roughness={0.82} /></mesh>
                  <mesh position={[0, 0.0, 0]} receiveShadow><boxGeometry args={[1.88, 0.05, 1.12]} /><meshStandardMaterial color="#B5B8B6" roughness={0.78} /></mesh>
                  <mesh position={[0, 0.75, 0]} castShadow><boxGeometry args={[1.98, 0.08, 1.2]} /><meshStandardMaterial color="#7C7E7C" bumpMap={concreteBump} roughness={0.85} /></mesh>
                  {/* Structural End Columns & Louver Fins */}
                  {[-0.92, 0.92].map((cx, k) => (
                    <mesh key={k} position={[cx, 0, -0.52]}><boxGeometry args={[0.12, 1.52, 0.14]} /><meshStandardMaterial color="#7C7E7C" roughness={0.84} /></mesh>
                  ))}
                  {[0.25, 0, -0.25, -0.5].map((ly, j) => (
                    <mesh key={j} position={[0, ly, 0.61]}><boxGeometry args={[1.78, 0.04, 0.06]} /><meshStandardMaterial color="#585B60" roughness={0.8} /></mesh>
                  ))}
                  {/* Wing Interior Life: Conference War Room (Left) / Dual-Monitor Ops + DB (Right) */}
                  {i === 0 ? (
                    <group>
                      <ConferenceTableSet position={[0, -0.7, 0.02]} scale={0.34} />
                      <SculptedPerson position={[-0.36, -0.7, 0.24]} rotationY={2.4} pose="seated" role="commander" scale={0.34} />
                      <SculptedPerson position={[0.36, -0.7, -0.22]} rotationY={-0.6} pose="seated" role="operator" scale={0.34} />
                      <InteriorWorkstationDesk position={[-0.25, 0.03, 0]} rotationY={0} scale={0.34} dualMonitor withPerson role="commander" />
                      <LaptopUnit position={[0.42, 0.03, 0.15]} rotationY={-0.3} scale={0.34} />
                    </group>
                  ) : (
                    <group>
                      <InteriorWorkstationDesk position={[-0.35, -0.7, 0]} rotationY={0} scale={0.34} dualMonitor withPerson role="operator" />
                      <DatabaseDrum3D position={[0.48, -0.7, 0.05]} color="#10B981" ringColor="#86EFAC" scale={0.28} layers={4} translucent schemaVariant="er_core" />
                      <InteriorWorkstationDesk position={[0.15, 0.03, 0]} rotationY={0} scale={0.34} dualMonitor withPerson role="commander" />
                    </group>
                  )}
                  {/* Clear Architectural Glazing Envelope (rendered after interiors) */}
                  <mesh position={[0, 0, 0]}>
                    <boxGeometry args={[1.9, 1.48, 1.14]} />
                    <meshPhysicalMaterial color="#DBEAFE" roughness={0.08} metalness={0.05} transparent opacity={0.2} depthWrite={false} clearcoat={0.9} />
                  </mesh>
                </group>
              ))}
              {/* Twin Parabolic Satellite Dishes on HQ Rooftop */}
              {[0.95, 1.45].map((dx, i) => (
                <mesh key={i} position={[dx, 1.72, -0.1]} rotation={[-0.65, -0.3, 0]} castShadow>
                  <cylinderGeometry args={[0.2, 0.05, 0.1, 20]} />
                  <meshStandardMaterial color="#D1D5DB" roughness={0.35} metalness={0.4} />
                </mesh>
              ))}
            </group>
          </ExplodableGroup>

          {/* WEST & EAST FLANKING WINGS: Glazed Facilities w/ Interior Operators, Computers & DB Schemas */}
          {[-3.65, 3.65].map((fx, i) => (
            <group key={i} position={[fx, 1.0, -0.45]} onClick={(e) => { e.stopPropagation(); setSel(i === 0 ? 'district' : 'city'); }}>
              <mesh position={[0, 0.03, 0]} receiveShadow><boxGeometry args={[1.85, 0.06, 1.42]} /><meshStandardMaterial color="#9CA3AF" roughness={0.82} /></mesh>
              <mesh position={[0, 1.1, 0]} castShadow><boxGeometry args={[1.88, 0.08, 1.46]} /><meshStandardMaterial color="#6B7280" bumpMap={concreteBump} roughness={0.84} /></mesh>
              <mesh position={[0, 0.56, 0.15]} castShadow><boxGeometry args={[0.42, 1.14, 1.48]} /><meshStandardMaterial color="#2C3037" metalness={0.48} roughness={0.42} /></mesh>
              <InteriorWorkstationDesk position={[-0.48, 0.06, 0.1]} rotationY={0.2} scale={0.34} dualMonitor withPerson role={i === 0 ? 'commander' : 'operator'} />
              <DatabaseDrum3D
                position={[0.52, 0.06, -0.12]}
                color={i === 0 ? '#0284C7' : '#10B981'}
                ringColor={i === 0 ? '#BAE6FD' : '#A7F3D0'}
                scale={0.28}
                layers={4}
                translucent
                schemaVariant={i === 0 ? 'postgres' : 'sqlite_wal'}
              />
              <LaptopUnit position={[0.48, 0.06, 0.36]} rotationY={-0.3} scale={0.36} />
              <mesh position={[0, 0.56, 0]}>
                <boxGeometry args={[1.82, 1.04, 1.38]} />
                <meshPhysicalMaterial color="#E0F2FE" roughness={0.08} transparent opacity={0.2} depthWrite={false} clearcoat={0.9} />
              </mesh>
            </group>
          ))}

          {/* SOUTH FOREGROUND: Glazed Police/Dispatch Garage + Response Van + Officers + Lattice Comms Tower */}
          <group position={[0, 0.79, 2.55]} onClick={(e) => { e.stopPropagation(); setSel('precinct'); }}>
            <mesh position={[-0.75, 0.42, 0]} castShadow receiveShadow><boxGeometry args={[1.45, 0.84, 1.15]} /><meshStandardMaterial color="#7C7E80" bumpMap={concreteBump} roughness={0.85} /></mesh>
            <mesh position={[0.68, 0.03, 0.15]} receiveShadow><boxGeometry args={[1.42, 0.06, 0.96]} /><meshStandardMaterial color="#9CA3AF" roughness={0.78} /></mesh>
            <mesh position={[0.68, 0.66, 0.15]} castShadow><boxGeometry args={[1.44, 0.06, 0.98]} /><meshStandardMaterial color="#2A2E35" roughness={0.65} /></mesh>
            <InteriorWorkstationDesk position={[0.55, 0.06, 0.12]} rotationY={0} scale={0.32} withPerson role="officer" />
            <LaptopUnit position={[1.05, 0.06, 0.28]} rotationY={-0.4} scale={0.32} />
            <mesh position={[0.68, 0.34, 0.15]}>
              <boxGeometry args={[1.38, 0.58, 0.92]} />
              <meshPhysicalMaterial color="#FEE2E2" roughness={0.08} transparent opacity={0.2} depthWrite={false} clearcoat={0.9} />
            </mesh>
            <SculptedEmergencyVehicle position={[-0.75, 0, 0.75]} rotationY={0.22} variant="ambulance" scale={0.78} />
            <SculptedPerson position={[-0.1, 0, 0.92]} rotationY={-0.5} pose="standing" role="officer" scale={0.34} />
            <LatticeCommsTower position={[2.15, 0, -0.35]} height={2.5} scale={0.88} />
          </group>

          {/* Realistic Dark-Olive Architectural Trees & Warm Amber Bollard Lights */}
          {[
            [-4.6, 1.0, -2.1], [-4.6, 1.0, 1.3], [4.6, 1.0, -2.1], [4.6, 1.0, 1.3],
            [-1.7, 0.79, 2.9], [1.6, 0.79, 2.9], [-2.5, 1.19, -3.5], [2.5, 1.19, -3.5],
          ].map(([tx, ty, tz], i) => (
            <RealisticTree key={i} position={[tx, ty, tz]} scale={0.74} variant="dark" />
          ))}
          {[
            [-2.4, 0.83, 3.85], [-1.2, 0.83, 3.85], [1.2, 0.83, 3.85], [2.4, 0.83, 3.85],
            [-3.9, 1.04, 1.8], [3.9, 1.04, 1.8],
          ].map(([bx, by, bz], i) => (
            <mesh key={i} position={[bx, by, bz]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#FDBA74" emissive="#F59E0B" emissiveIntensity={1.6} />
            </mesh>
          ))}

          {pins && (
            <group>
              <CalloutPin from={[0, 3.05 + exp * 0.85, -2.75]} to={[0, 3.75 + exp * 0.85, -2.75]} label="STATE COMMAND HQ (/admin)" sub="BRUTALIST CONCRETE · SATELLITE UPLINK" color="#F59E0B" onClick={() => setSel('hq')} />
              <CalloutPin from={[-3.65, 2.15, -0.45]} to={[-4.2, 2.95, -0.45]} label="DISTRICT EOC (/command)" color="#38BDF8" onClick={() => setSel('district')} />
              <CalloutPin from={[3.65, 2.15, -0.45]} to={[4.2, 2.95, -0.45]} label="CITY DISPATCH (/city/*)" color="#10B981" onClick={() => setSel('city')} />
              <CalloutPin from={[0, 1.65, 2.55]} to={[-0.6, 2.55, 3.25]} label="PRECINCT GARAGE + 5G TOWER" sub="/station · /officer · /receiver" color="#EF4444" onClick={() => setSel('precinct')} />
            </group>
          )}

          {/* Unified Smart-City Campus Packet & Satellite Uplink Conduits */}
          <group>
            <ConduitCurve start={[2.15, 2.75, 2.2]} end={[0, 2.75 + exp * 0.85, -2.75]} lift={1.25} color="#EF4444" reverseColor="#F59E0B" speed={0.44} packetCount={3} bidirectional />
            <ConduitCurve start={[0, 2.35 + exp * 0.85, -2.75]} end={[-3.65, 1.75, -0.45]} lift={0.75} color="#38BDF8" reverseColor="#F59E0B" speed={0.5} packetCount={3} bidirectional />
            <ConduitCurve start={[0, 2.35 + exp * 0.85, -2.75]} end={[3.65, 1.75, -0.45]} lift={0.75} color="#10B981" reverseColor="#F59E0B" speed={0.5} packetCount={3} bidirectional />
            <ConduitCurve start={[-3.65, 1.65, -0.45]} end={[0, 1.35, 2.55]} lift={0.7} color="#38BDF8" speed={0.54} packetCount={2} />
            <ConduitCurve start={[3.65, 1.65, -0.45]} end={[0, 1.35, 2.55]} lift={0.7} color="#10B981" speed={0.54} packetCount={2} />
          </group>
        </CadViewportCanvas>

        <SpecOverlayCard items={FUTURE_PARTS} activeId={sel} onSelect={(id) => setSel(String(id))} body={info.spec} />
      </div>
    </div>
  );
}
