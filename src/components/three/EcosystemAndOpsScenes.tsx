import * as React from 'react';
import * as THREE from 'three';
import {
  CalloutPin,
  ChamferedBox,
  ConduitCurve,
  DatabaseDrum3D,
  ExplodableGroup,
  IcChip,
  LatticeCommsTower,
  LaptopUnit,
  PcbViaArray,
  RealisticTree,
  RfShieldCan,
  SculptedPerson,
  TexturedScreen,
  ZoneDivider,
} from './CadPrimitives';
import {
  CurvedStreetLamp,
  RoadBarricadeProp,
  SculptedEmergencyVehicle,
  SculptedOperatorChair,
  SculptedServerRack,
  TrafficSignalGantry,
} from './SculptedModels';
import {
  CitizenUrbanBlock,
  CityRotundaHub,
  DispatchEngineAppliance,
  DistrictEocFacility,
  GlassServerPavilion,
  PolicePrecinctStation,
  StateCapitolTower,
} from './ArchitecturalSectors';
import {
  getAsphaltAlbedo,
  getConcreteBump,
  getGrassAlbedo,
  getPolishedConcreteAlbedo,
  getStonePaverAlbedo,
  getWaterRippleBump,
} from './PbrMaterialMaps';
import {
  getBatteryLabelTexture,
  getCommandDashboardTexture,
  getGisMapTexture,
  getOfficerMdtTexture,
  getPcbSilkscreenTexture,
  getRadarAnalyticsTexture,
  getSafeWalkPhoneTexture,
} from './ProceduralTextures';
import { CadViewportCanvas, CameraRig, SceneToolbar, SpecOverlayCard, useCinematicFocus, type CameraPreset, type FocusWaypoint } from './SceneShell';
import { useTheme } from '../../theme';

/* ============================================================================
   SLIDE 02 — COMPLETE HERO ECOSYSTEM (Matches ref_02.jpg Civic Campus!)
   ============================================================================ */
const ECO_PARTS = [
  { id: 'state', code: 'APP-01', name: 'State Command HQ (/admin)', spec: 'Steel-exoskeleton glass skyscraper with rooftop helipad overseeing all regional emergency hubs.' },
  { id: 'district', code: 'APP-02', name: 'District Terraced EOC (/command)', spec: 'Stepped concrete operations facility with solar PV arrays, terrace greenery & multi-agency coordination.' },
  { id: 'city', code: 'APP-03', name: 'City Glass Rotunda (/city/*)', spec: 'Circular glass atrium running DispatchService and live APSAC station routing.' },
  { id: 'station', code: 'APP-04', name: 'Police Station Precinct (/station)', spec: 'Neighborhood precinct with roll-up motor pool garage bays & interceptor fleet.' },
  { id: 'officer', code: 'APP-05', name: 'HERO Police Field Cruisers (/officer)', spec: 'Patrol SUVs patrolling city avenues with Android MDT units & OSRM telemetry.' },
  { id: 'ingress', code: 'APP-06/07', name: 'Brick Citizen Block + 5G + Backend Pavilion', spec: 'Urban citizen street block, lattice 5G cell tower & glass data-center server pavilion.' },
];

const ECO_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'state', position: [-3.6, 4.15, 1.2], target: [-1.4, 2.0, -2.55] },
  { id: 'district', position: [3.8, 3.15, 0.8], target: [1.4, 1.15, -2.55] },
  { id: 'city', position: [4.35, 2.75, 4.45], target: [1.9, 1.05, 1.7] },
  { id: 'station', position: [-2.6, 2.1, 5.15], target: [-1.15, 0.85, 2.2] },
  { id: 'officer', position: [-4.5, 1.65, 6.2], target: [-2.9, 0.65, 4.1] },
  { id: 'ingress', position: [6.0, 2.95, 1.6], target: [3.35, 1.3, -1.1] },
];

export function EcosystemHierarchyScene() {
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
  } = useCinematicFocus(ECO_WAYPOINTS, 'state');
  const info = ECO_PARTS.find((p) => p.id === sel) || ECO_PARTS[0];

  const asphaltTex = React.useMemo(() => getAsphaltAlbedo(), []);
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const grassTex = React.useMemo(() => getGrassAlbedo(), []);
  const exp = exploded ? 0.65 : 0;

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
        badge="7 REAL-WORLD ARCHITECTURAL SYSTEMS"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[10.4, 8.2, 11.4]} fov={32} gridSize={32} studioTone="light" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[10.4, 8.2, 11.4]}
            topPosition={[0.01, 16.5, 0.01]}
            elevationPosition={[0.01, 2.8, 13.5]}
            target={[0, 1.35, 0]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Architectural Scale-Model Concrete Base Plinth */}
          <ChamferedBox args={[11.8, 0.34, 10.2]} position={[0, 0.17, 0]} color="#D6D8DC" bumpMap={concreteBump} bumpScale={0.01} bevel={0.03} roughness={0.82} metalness={0.05} />
          <mesh position={[0, 0.345, 0]} receiveShadow>
            <boxGeometry args={[11.2, 0.02, 9.6]} />
            <meshStandardMaterial color="#C8CBD0" bumpMap={concreteBump} bumpScale={0.008} roughness={0.85} />
          </mesh>

          {/* Realistic Asphalt Perimeter Loop + Cross Streets */}
          <mesh position={[0, 0.36, 4.1]} receiveShadow><boxGeometry args={[10.8, 0.02, 0.92]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>
          <mesh position={[0, 0.36, -0.35]} receiveShadow><boxGeometry args={[10.8, 0.02, 0.88]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>
          <mesh position={[-4.85, 0.36, 0]} receiveShadow><boxGeometry args={[0.92, 0.02, 9.1]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>
          <mesh position={[4.85, 0.36, 0]} receiveShadow><boxGeometry args={[0.92, 0.02, 9.1]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>
          <mesh position={[0.4, 0.36, 1.9]} receiveShadow><boxGeometry args={[0.88, 0.02, 4.6]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>

          {/* Subtle Glowing Cyan/Emerald Optical Data Traces inlaid in Road Surface (Matches ref_02!) */}
          <mesh position={[0, 0.372, 4.1]}><boxGeometry args={[9.6, 0.005, 0.03]} /><meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.1} /></mesh>
          <mesh position={[0, 0.372, -0.35]}><boxGeometry args={[9.6, 0.005, 0.03]} /><meshStandardMaterial color="#34D399" emissive="#34D399" emissiveIntensity={1.0} /></mesh>
          <mesh position={[0.4, 0.372, 1.9]}><boxGeometry args={[0.03, 0.005, 4.3]} /><meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.1} /></mesh>

          {/* Zebra Crosswalks */}
          {[-0.65, -0.45, -0.25, -0.05].map((cx, i) => (
            <React.Fragment key={i}>
              <mesh position={[0.4 + cx * 0.65, 0.373, 3.55]}><boxGeometry args={[0.08, 0.004, 0.34]} /><meshStandardMaterial color="#ECEEF1" roughness={0.7} /></mesh>
              <mesh position={[0.4 + cx * 0.65, 0.373, 0.25]}><boxGeometry args={[0.08, 0.004, 0.34]} /><meshStandardMaterial color="#ECEEF1" roughness={0.7} /></mesh>
            </React.Fragment>
          ))}

          {/* Landscaped Grass Lawns & Architectural Trees */}
          <mesh position={[-3.3, 0.36, 3.1]} receiveShadow><boxGeometry args={[1.6, 0.025, 1.1]} /><meshStandardMaterial map={grassTex} roughness={0.92} /></mesh>
          <mesh position={[3.3, 0.36, 3.1]} receiveShadow><boxGeometry args={[1.6, 0.025, 1.1]} /><meshStandardMaterial map={grassTex} roughness={0.92} /></mesh>
          {[
            [-3.9, 0.37, 3.2], [-2.7, 0.37, 3.1], [2.9, 0.37, 3.2],
            [-4.1, 0.37, -1.3], [4.1, 0.37, -1.3], [-1.3, 0.37, -1.1],
            [2.0, 0.37, -1.1], [0.1, 0.37, 2.2],
          ].map(([tx, ty, tz], i) => (
            <RealisticTree key={i} position={[tx, ty, tz]} scale={0.72} variant={i % 2 === 0 ? 'lush' : 'olive'} />
          ))}

          {/* APP-01: State Command HQ Skyscraper (Back Left-Center) */}
          <ExplodableGroup offset={[0, exp * 0.9, -exp * 0.3]}>
            <StateCapitolTower position={[-1.4, 0.36, -2.55]} scale={0.92} onClick={(e) => { e.stopPropagation(); setSel('state'); }} />
          </ExplodableGroup>

          {/* Far Left: Glass Data Center Server Pavilion */}
          <ExplodableGroup offset={[-exp * 0.6, exp * 0.4, 0]}>
            <GlassServerPavilion position={[-3.25, 0.36, 1.45]} scale={0.9} onClick={(e) => { e.stopPropagation(); setSel('ingress'); }} />
          </ExplodableGroup>

          {/* APP-02: District Terraced Concrete EOC w/ Solar Panels (Top Right-Center) */}
          <ExplodableGroup offset={[0, exp * 0.5, -exp * 0.3]}>
            <DistrictEocFacility position={[1.4, 0.36, -2.55]} scale={0.9} onClick={(e) => { e.stopPropagation(); setSel('district'); }} />
          </ExplodableGroup>

          {/* APP-03: City Glass Rotunda w/ Cyan Halo (Right Front-Center) */}
          <ExplodableGroup offset={[exp * 0.5, exp * 0.45, 0]}>
            <CityRotundaHub position={[1.9, 0.36, 1.7]} scale={0.86} onClick={(e) => { e.stopPropagation(); setSel('city'); }} />
          </ExplodableGroup>

          {/* APP-04: Police Station Precinct + Cruisers (Front Left-Center) */}
          <PolicePrecinctStation position={[-1.15, 0.36, 2.2]} scale={0.88} variant="compact" onClick={(e) => { e.stopPropagation(); setSel('station'); }} />

          {/* APP-06/07: Citizen Brick Corner Block + Lattice 5G Tower (Right Mid) */}
          <group position={[3.35, 0.36, -1.65]} onClick={(e) => { e.stopPropagation(); setSel('ingress'); }}>
            <CitizenUrbanBlock position={[0, 0, 1.1]} scale={0.78} />
            <LatticeCommsTower position={[0.4, 0, -1.25]} height={2.35} scale={0.82} />
          </group>

          {/* APP-05: Active Ford Police Interceptor SUVs on Roads */}
          <SculptedEmergencyVehicle position={[-2.9, 0.37, 4.1]} rotationY={Math.PI / 2} variant="police" scale={0.82} onClick={(e) => { e.stopPropagation(); setSel('officer'); }} />
          <SculptedEmergencyVehicle position={[2.8, 0.37, 4.1]} rotationY={-Math.PI / 2} variant="police" scale={0.82} onClick={(e) => { e.stopPropagation(); setSel('officer'); }} />
          <SculptedEmergencyVehicle position={[-1.6, 0.37, -0.35]} rotationY={Math.PI / 2} variant="police" scale={0.82} onClick={(e) => { e.stopPropagation(); setSel('officer'); }} />

          {/* Live Civic Packet Transfer & Escalation Conduits */}
          <group>
            {/* Citizen 5G Tower -> Backend :5001 Pavilion */}
            <ConduitCurve start={[3.65, 2.05, -2.6]} end={[-3.25 - exp * 0.6, 1.45 + exp * 0.4, 1.45]} lift={1.25} color="#EF4444" speed={0.44} packetCount={3} />
            {/* Backend :5001 <-> City Glass Rotunda */}
            <ConduitCurve start={[-3.25 - exp * 0.6, 1.35 + exp * 0.4, 1.45]} end={[1.9 + exp * 0.5, 1.5 + exp * 0.45, 1.7]} lift={0.85} color="#38BDF8" reverseColor="#10B981" speed={0.52} packetCount={3} bidirectional />
            {/* City Rotunda -> Police Precinct -> Patrol SUVs */}
            <ConduitCurve start={[1.9 + exp * 0.5, 1.35 + exp * 0.45, 1.7]} end={[-1.15, 1.05, 2.2]} lift={0.55} color="#2563EB" speed={0.58} packetCount={2} />
            <ConduitCurve start={[-1.15, 0.95, 2.2]} end={[-2.9, 0.72, 4.1]} lift={0.5} color="#10B981" speed={0.62} packetCount={2} />
            <ConduitCurve start={[-1.15, 0.95, 2.2]} end={[2.8, 0.72, 4.1]} lift={0.65} color="#10B981" speed={0.52} packetCount={2} />
            {/* Authority Escalation: City -> District EOC -> State Capitol HQ */}
            <ConduitCurve start={[1.9 + exp * 0.5, 1.65 + exp * 0.45, 1.7]} end={[1.4, 1.85 + exp * 0.5, -2.55]} lift={0.95} color="#F59E0B" speed={0.45} packetCount={3} />
            <ConduitCurve start={[1.4, 1.9 + exp * 0.5, -2.55]} end={[-1.4, 2.85 + exp * 0.9, -2.55]} lift={0.85} color="#DC2626" reverseColor="#F59E0B" speed={0.48} packetCount={3} bidirectional />
          </group>

          {pins && (
            <group>
              <CalloutPin from={[-1.4, 3.85 + exp * 0.9, -2.55]} to={[-2.95, 3.8 + exp * 0.9, -2.55]} label="STATE CAPITOL HQ" sub="/admin · HELIPAD + STEEL EXOSKELETON" color="#DC2626" onClick={() => setSel('state')} />
              <CalloutPin from={[1.4, 2.1 + exp * 0.5, -2.55]} to={[1.6, 2.95 + exp * 0.5, -2.7]} label="DISTRICT TERRACED EOC" sub="/command · SOLAR PV + TERRACES" color="#D97706" onClick={() => setSel('district')} />
              <CalloutPin from={[1.9, 1.9 + exp * 0.45, 1.7]} to={[2.5, 2.8 + exp * 0.45, 1.9]} label="CITY GLASS ROTUNDA" sub="/city/* · DISPATCHSERVICE" color="#0284C7" onClick={() => setSel('city')} />
              <CalloutPin from={[-1.15, 1.25, 2.2]} to={[-1.15, 2.15, 2.95]} label="POLICE PRECINCT" sub="/station · MOTOR POOL" color="#2563EB" onClick={() => setSel('station')} />
              <CalloutPin from={[-3.25 - exp * 0.6, 1.6 + exp * 0.4, 1.45]} to={[-3.7 - exp * 0.6, 2.45 + exp * 0.4, 1.7]} label="BACKEND :5001 PAVILION" sub="GLASS SERVER HALL · SUPABASE" color="#059669" onClick={() => setSel('ingress')} />
              <CalloutPin from={[3.4, 1.7, -0.5]} to={[3.9, 2.65, -0.3]} label="CITIZEN STREET + 5G" sub="BRICK BLOCK + SAFEWALK" color="#DC2626" onClick={() => setSel('ingress')} />
            </group>
          )}
        </CadViewportCanvas>

        <SpecOverlayCard items={ECO_PARTS} activeId={sel} onSelect={(id) => setSel(String(id))} body={info.spec} />
      </div>
    </div>
  );
}

/* ============================================================================
   SLIDE 03 — FULL ARCHITECTURAL EOC ROOM + GARAGE BAY (Matches ref_03.jpg!)
   ============================================================================ */
const OPS_PARTS = [
  { id: 'monitors', code: 'OPS-01', name: '2×4 Panoramic GIS & Radar Video Wall', spec: '8-screen ultra-thin-bezel EOC display wall showing citywide GIS street maps, radar sweeps & incident analytics.' },
  { id: 'console', code: 'OPS-02', name: '3-Bay Ergonomic Dispatch Console + Mesh Chairs', spec: 'Aluminum-frame dispatch desk with dual monitors per operator, keyboards, desk phones, gooseneck mics & mesh chairs.' },
  { id: 'station-node', code: 'OPS-03', name: 'Enclosed 42U Local Server Rack (Electron 42.4.1)', spec: 'Glass-front server cabinet with fiber patch panels running Police Station Workspace (/station) & SQLite WAL.' },
  { id: 'field-unit', code: 'OPS-04', name: 'Glass-Walled Garage Bay: Interceptor SUV + Pelican Case', spec: 'Adjacent operations bay behind steel-mullion glass wall housing a Ford Police Interceptor SUV & rugged orange Pelican case.' },
];

const OPS_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'monitors', position: [-0.8, 2.45, 1.2], target: [-1.0, 2.15, -3.55] },
  { id: 'console', position: [1.6, 2.3, 2.6], target: [-0.95, 1.05, -0.95] },
  { id: 'station-node', position: [-2.4, 2.15, 0.4], target: [-4.75, 1.35, -2.55] },
  { id: 'field-unit', position: [6.2, 2.15, 3.2], target: [4.2, 0.9, -0.6] },
];

export function CommandWorkstationScene() {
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
  } = useCinematicFocus(OPS_WAYPOINTS, 'monitors');
  const info = OPS_PARTS.find((p) => p.id === sel) || OPS_PARTS[0];

  const floorTex = React.useMemo(() => getPolishedConcreteAlbedo(true), []);
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const gisTex = React.useMemo(() => getGisMapTexture(), []);
  const radarTex = React.useMemo(() => getRadarAnalyticsTexture(), []);
  const dashTex = React.useMemo(() => getCommandDashboardTexture(), []);
  const mdtTex = React.useMemo(() => getOfficerMdtTexture(), []);
  const exp = exploded ? 0.75 : 0;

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
        badge="ARCHITECTURAL EOC FLOOR + GARAGE BAY"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[6.2, 4.6, 11.8]} fov={34} gridSize={32} studioTone="dark" studioFloorColor="#15171C" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[6.2, 4.6, 11.8]}
            topPosition={[0.01, 13.5, 0.01]}
            elevationPosition={[0.01, 2.2, 10.6]}
            target={[0.2, 1.45, -0.3]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Polished Concrete EOC & Garage Room Slab */}
          <mesh position={[0.4, 0.05, 0]} receiveShadow>
            <boxGeometry args={[12.4, 0.1, 7.6]} />
            <meshStandardMaterial map={floorTex} bumpMap={concreteBump} bumpScale={0.005} roughness={0.36} metalness={0.18} envMapIntensity={1.2} />
          </mesh>

          {/* Architectural Back Concrete Wall & Left Wall */}
          <mesh position={[0.4, 2.3, -3.7]} receiveShadow>
            <boxGeometry args={[12.4, 4.4, 0.18]} />
            <meshStandardMaterial color="#B8BCC2" bumpMap={concreteBump} bumpScale={0.008} roughness={0.86} />
          </mesh>
          <mesh position={[-5.7, 2.3, 0]} receiveShadow>
            <boxGeometry args={[0.18, 4.4, 7.6]} />
            <meshStandardMaterial color="#9EA3AA" bumpMap={concreteBump} bumpScale={0.008} roughness={0.86} />
          </mesh>

          {/* Overhead Exposed Steel Roof Trusses & Linear LED Ceiling Fixtures (Matches ref_03!) */}
          <ExplodableGroup offset={[0, exp * 0.9, 0]}>
            {[-2.4, -0.6, 1.2].map((tz, i) => (
              <group key={i} position={[0.4, 4.28, tz]}>
                <mesh castShadow><boxGeometry args={[12.2, 0.14, 0.12]} /><meshStandardMaterial color="#5A616B" metalness={0.75} roughness={0.38} /></mesh>
                <mesh position={[0, -0.18, 0.55]}>
                  <boxGeometry args={[6.4, 0.04, 0.08]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#F8FAFC" emissiveIntensity={1.8} />
                </mesh>
              </group>
            ))}
          </ExplodableGroup>

          {/* Left: Enclosed 42U Server Rack */}
          <SculptedServerRack
            position={[-4.75, 0.1, -2.55]}
            height={2.65}
            accentColor="#10B981"
            onClick={(e) => { e.stopPropagation(); setSel('station-node'); }}
          />

          {/* Center-Rear: 2x4 Ultra-Thin-Bezel Panoramic GIS Video Wall */}
          <ExplodableGroup offset={[0, exp * 0.3, -exp * 0.4]}>
            <group position={[-1.0, 2.25, -3.55]} onClick={(e) => { e.stopPropagation(); setSel('monitors'); }}>
              <mesh position={[0, 0, -0.04]}><boxGeometry args={[5.95, 2.55, 0.06]} /><meshStandardMaterial color="#0F1318" roughness={0.4} /></mesh>
              {[0, 1, 2, 3].map((col) =>
                [0, 1].map((row) => {
                  const sx = -2.18 + col * 1.45;
                  const sy = row === 0 ? 0.62 : -0.62;
                  const tex = col < 2 ? gisTex : col === 2 ? radarTex : dashTex;
                  return (
                    <TexturedScreen key={`${col}-${row}`} size={[1.41, 1.18]} position={[sx, sy, 0.01]} texture={tex} emissiveIntensity={0.72} />
                  );
                })
              )}
            </group>
          </ExplodableGroup>

          {/* Center Foreground: 3-Bay Aluminum-Frame Ergonomic Dispatch Console */}
          <ExplodableGroup offset={[0, exp * 0.25, exp * 0.35]}>
            <group position={[-0.95, 0.1, -0.95]} onClick={(e) => { e.stopPropagation(); setSel('console'); }}>
              {/* Brushed Aluminum Legs + Matte Charcoal Desk Surface */}
              {[-2.45, -0.82, 0.82, 2.45].map((lx, i) => (
                <mesh key={i} position={[lx, 0.4, 0]} castShadow><boxGeometry args={[0.08, 0.8, 0.95]} /><meshStandardMaterial color="#9CA3AF" metalness={0.85} roughness={0.25} /></mesh>
              ))}
              <ChamferedBox args={[5.2, 0.07, 1.15]} position={[0, 0.82, 0]} color="#2A2F38" bevel={0.012} roughness={0.55} />
              <mesh position={[0, 0.42, -0.25]}><boxGeometry args={[4.85, 0.72, 0.65]} /><meshStandardMaterial color="#181B22" roughness={0.7} /></mesh>
              <mesh position={[0, 1.05, -0.52]}><boxGeometry args={[5.15, 0.42, 0.06]} /><meshStandardMaterial color="#232830" roughness={0.65} /></mesh>

              {/* 3 Operator Bays: Dual Monitors + Keyboard + Gooseneck Mic + Phone + Mesh Chair */}
              {[-1.65, 0, 1.65].map((ox, idx) => (
                <group key={idx} position={[ox, 0.86, 0]}>
                  <group position={[-0.36, 0.3, -0.26]}>
                    <mesh><boxGeometry args={[0.66, 0.4, 0.03]} /><meshStandardMaterial color="#11151B" /></mesh>
                    <TexturedScreen size={[0.62, 0.36]} position={[0, 0, 0.018]} texture={gisTex} emissiveIntensity={0.65} />
                  </group>
                  <group position={[0.36, 0.3, -0.26]}>
                    <mesh><boxGeometry args={[0.66, 0.4, 0.03]} /><meshStandardMaterial color="#11151B" /></mesh>
                    <TexturedScreen size={[0.62, 0.36]} position={[0, 0, 0.018]} texture={idx === 2 ? radarTex : mdtTex} emissiveIntensity={0.65} />
                  </group>
                  <mesh position={[0, 0.018, 0.22]}><boxGeometry args={[0.48, 0.02, 0.16]} /><meshStandardMaterial color="#11151B" /></mesh>
                  <mesh position={[0.36, 0.018, 0.22]}><boxGeometry args={[0.08, 0.02, 0.12]} /><meshStandardMaterial color="#11151B" /></mesh>
                  <mesh position={[-0.48, 0.03, 0.08]}><boxGeometry args={[0.18, 0.05, 0.22]} /><meshStandardMaterial color="#151920" /></mesh>
                  {/* Coffee Mug + Seated Dispatch Operator */}
                  <mesh position={[0.52, 0.04, 0.08]}><cylinderGeometry args={[0.035, 0.03, 0.07, 10]} /><meshStandardMaterial color="#B45309" roughness={0.35} /></mesh>
                  <SculptedOperatorChair position={[0, -0.86, 0.92]} />
                  <SculptedPerson position={[0, -0.86, 0.88]} pose="seated" role={idx === 1 ? 'commander' : 'operator'} scale={0.92} />
                </group>
              ))}
            </group>
          </ExplodableGroup>

          {/* Right: Black-Framed Steel & Glass Partition Wall into Garage Bay (Matches ref_03!) */}
          <group position={[2.45, 0.1, 0]}>
            {/* Glass Panels */}
            <mesh position={[0, 1.9, 0]}>
              <boxGeometry args={[0.04, 3.6, 7.3]} />
              <meshPhysicalMaterial color="#BBD5DE" roughness={0.05} metalness={0.14} clearcoat={1} transparent opacity={0.22} />
            </mesh>
            {/* Black Steel Vertical Mullions & Horizontal Transoms */}
            {[-3.6, -1.8, 0, 1.8, 3.6].map((mz, i) => (
              <mesh key={i} position={[0, 1.9, mz]} castShadow><boxGeometry args={[0.08, 3.7, 0.08]} /><meshStandardMaterial color="#1A1D23" metalness={0.7} roughness={0.35} /></mesh>
            ))}
            {[0.08, 1.85, 3.7].map((my, i) => (
              <mesh key={i} position={[0, my, 0]}><boxGeometry args={[0.08, 0.08, 7.3]} /><meshStandardMaterial color="#1A1D23" metalness={0.7} roughness={0.35} /></mesh>
            ))}
          </group>

          {/* Garage Bay: White Roll-up Door + Real Ford Police Interceptor SUV + Orange Pelican Case */}
          <group position={[4.4, 0.1, -0.6]} onClick={(e) => { e.stopPropagation(); setSel('field-unit'); }}>
            {/* Garage Back Roll-Up Door */}
            <mesh position={[1.95, 1.65, -0.4]}>
              <boxGeometry args={[0.12, 3.1, 3.6]} />
              <meshStandardMaterial color="#C8CCD2" roughness={0.55} metalness={0.25} />
            </mesh>
            {[0.4, 0.9, 1.4, 1.9, 2.4, 2.9].map((ry, i) => (
              <mesh key={i} position={[1.88, ry, -0.4]}>
                <boxGeometry args={[0.03, 0.04, 3.5]} />
                <meshStandardMaterial color="#8F96A0" />
              </mesh>
            ))}
            <SculptedEmergencyVehicle position={[-0.2, 0, -0.15]} rotationY={-0.62} variant="police" scale={1.95} />
            {/* Signature Bright Orange Rugged Pelican Tactical Case + Field Laptop + Standing Officer */}
            <ChamferedBox args={[0.48, 0.28, 0.36]} position={[0.72, 0.14, 1.38]} rotation={[0, -0.35, 0]} color="#D9531E" bevel={0.02} roughness={0.48} metalness={0.12} />
            <LaptopUnit position={[0.72, 0.28, 1.38]} rotationY={-0.65} scale={0.95} />
            <SculptedPerson position={[1.18, 0, 1.55]} rotationY={0.75} pose="standing" role="officer" scale={0.92} />
          </group>

          {/* Live Telemetry & Dispatch Packet Streams inside EOC & Garage Bay */}
          <group>
            <ConduitCurve start={[-4.75, 1.85, -2.55]} end={[-1.0, 2.15 + exp * 0.3, -3.45]} lift={0.45} color="#10B981" reverseColor="#38BDF8" speed={0.55} packetCount={3} bidirectional />
            <ConduitCurve start={[-4.75, 1.45, -2.55]} end={[-0.95, 1.25 + exp * 0.25, -0.95]} lift={0.45} color="#38BDF8" reverseColor="#10B981" speed={0.52} packetCount={3} bidirectional />
            <ConduitCurve start={[-0.95, 1.35 + exp * 0.25, -0.95]} end={[-1.0, 2.0 + exp * 0.3, -3.45]} lift={0.35} color="#F59E0B" speed={0.6} packetCount={2} />
            <ConduitCurve start={[-0.95, 1.35 + exp * 0.25, -0.95]} end={[4.15, 1.05, -0.65]} lift={0.95} color="#EF4444" reverseColor="#F59E0B" speed={0.44} packetCount={3} bidirectional />
          </group>

          {pins && (
            <group>
              <CalloutPin from={[-1.0, 3.45 + exp * 0.3, -3.5]} to={[-1.0, 3.45 + exp * 0.3, -2.6]} label="2×4 GIS & RADAR WALL" sub="8-SCREEN PANORAMIC TELEMETRY" color="#38BDF8" onClick={() => setSel('monitors')} />
              <CalloutPin from={[-0.95, 1.15 + exp * 0.25, -0.95]} to={[-2.2, 1.9 + exp * 0.25, 0.2]} label="3-BAY DISPATCH CONSOLE" sub="DUAL MONITORS · MICS · CHAIRS" color="#F59E0B" onClick={() => setSel('console')} />
              <CalloutPin from={[-4.75, 2.55, -2.55]} to={[-4.75, 3.3, -2.3]} label="42U STATION SERVER RACK" sub="ELECTRON 42.4.1 (/station)" color="#10B981" onClick={() => setSel('station-node')} />
              <CalloutPin from={[4.15, 1.05, -0.35]} to={[4.15, 2.25, 0.2]} label="GARAGE BAY · POLICE SUV" sub="INTERCEPTOR + PELICAN CASE" color="#EF4444" onClick={() => setSel('field-unit')} />
            </group>
          )}
        </CadViewportCanvas>

        <SpecOverlayCard items={OPS_PARTS} activeId={sel} onSelect={(id) => setSel(String(id))} body={info.spec} />
      </div>
    </div>
  );
}

/* ============================================================================
   SLIDE 04 — DUAL-PATH SOS INGRESS (Matches ref_04.jpg Standing Exploded iPhone + Glass Walls!)
   ============================================================================ */
const SOS_PARTS = [
  { id: 'device', code: 'SOS-01', name: 'Standing 6-Layer Exploded SafeWalk iPhone Pro', spec: 'Sidewalk paver pad + exploded burgundy iPhone Pro (back glass, copper MagSafe coil, dark Li-ion battery, emerald PCB, titanium frame, OLED SOS glass).' },
  { id: 'pathA', code: 'PATH-A', name: '5G Cellular Lattice Tower → Server Rack (:5001)', spec: 'Primary TLS SOS + SHA-256 evidence payload routed over 5G backhaul into enclosed server rack & anodized blue DB stacks.' },
  { id: 'pathB', code: 'PATH-B', name: 'Industrial 4-Antenna GSM SMS Gateway (/receiver)', spec: 'Brushed-aluminum GSM/LTE SMS appliance with 4× omni antennas bridging zero-data emergencies.' },
];

const SOS_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'device', position: [-2.4, 2.2, 3.85], target: [-4.05, 1.45, 0] },
  { id: 'pathA', position: [2.4, 2.5, 4.65], target: [1.6, 1.45, -0.2] },
  { id: 'pathB', position: [1.2, 1.75, 3.65], target: [0.65, 0.65, 0.65] },
];

export function SosDualPathScene() {
  const { tokens } = useTheme();
  const [preset, setPreset] = React.useState<CameraPreset>('ISOMETRIC');
  const [trigger, setTrigger] = React.useState(0);
  const [exploded, setExploded] = React.useState(true);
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
  } = useCinematicFocus(SOS_WAYPOINTS, 'device');
  const info = SOS_PARTS.find((p) => p.id === sel) || SOS_PARTS[0];

  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const paverTex = React.useMemo(() => getStonePaverAlbedo(), []);
  const phoneTex = React.useMemo(() => getSafeWalkPhoneTexture(), []);
  const batTex = React.useMemo(() => getBatteryLabelTexture(), []);
  const pcbTex = React.useMemo(() => getPcbSilkscreenTexture('#1A6035'), []);
  const gap = exploded ? 0.44 : 0.09;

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
        badge="DUAL-PATH SOS INGRESS · STUDIO STAGE"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[2.6, 3.8, 11.4]} fov={32} gridSize={36} studioTone="light" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[2.6, 3.8, 11.4]}
            topPosition={[0.01, 13.8, 0.01]}
            elevationPosition={[0.01, 2.2, 11.8]}
            target={[0.2, 1.15, 0]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Clean Chamfered Concrete Architectural Studio Plinth (Matches ref_04.jpg!) */}
          <ChamferedBox args={[11.6, 0.32, 3.9]} position={[0, 0.16, 0]} color="#D2D4D8" bumpMap={concreteBump} bumpScale={0.008} bevel={0.04} roughness={0.82} metalness={0.06} />

          {/* LEFT: Stone Sidewalk Paver Pad + Vertical Standing 6-Layer Exploded Burgundy iPhone Pro */}
          <group position={[-3.95, 0.32, 0]} onClick={(e) => { e.stopPropagation(); setSel('device'); }}>
            <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
              <boxGeometry args={[2.8, 0.12, 2.4]} />
              <meshStandardMaterial map={paverTex} bumpMap={concreteBump} bumpScale={0.015} roughness={0.88} />
            </mesh>

            {/* 6 Standing Exploded Layers along +X axis (Matches ref_04.jpg left-to-right!) */}
            <group position={[-0.25, 1.45, 0]} rotation={[0, 0.28, 0]}>
              {/* 1. Matte Burgundy Back Glass + Triple Optical Camera Lenses */}
              <group position={[-gap * 2.5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <ChamferedBox args={[0.92, 1.9, 0.05]} color="#5C2434" bevel={0.015} roughness={0.38} metalness={0.28} />
                <ChamferedBox args={[0.38, 0.38, 0.04]} position={[-0.22, 0.6, -0.04]} color="#68293B" bevel={0.01} metalness={0.55} />
                {[[-0.31, 0.69], [-0.31, 0.51], [-0.14, 0.6]].map(([lx, ly], li) => (
                  <group key={li} position={[lx, ly, -0.065]} rotation={[Math.PI / 2, 0, 0]}>
                    <mesh><cylinderGeometry args={[0.062, 0.062, 0.025, 18]} /><meshStandardMaterial color="#181C22" metalness={0.85} roughness={0.2} /></mesh>
                    <mesh position={[0, -0.013, 0]}><cylinderGeometry args={[0.042, 0.042, 0.008, 16]} /><meshPhysicalMaterial color="#1E3A5F" roughness={0.05} metalness={0.2} clearcoat={1} /></mesh>
                  </group>
                ))}
              </group>
              {/* 2. Copper MagSafe Coil + Flex */}
              <group position={[-gap * 1.5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <mesh><torusGeometry args={[0.26, 0.02, 12, 32]} /><meshStandardMaterial color="#C87533" metalness={0.92} roughness={0.18} /></mesh>
                <mesh position={[0, -0.35, 0]}><boxGeometry args={[0.12, 0.35, 0.02]} /><meshStandardMaterial color="#C87533" metalness={0.9} roughness={0.2} /></mesh>
              </group>
              {/* 3. Li-Ion Battery Pack */}
              <group position={[-gap * 0.5, -0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
                <ChamferedBox args={[0.58, 1.05, 0.08]} color="#1D1F24" bevel={0.01} roughness={0.45} />
                <TexturedScreen size={[0.5, 0.92]} position={[0, 0, 0.044]} texture={batTex} emissiveIntensity={0.25} />
              </group>
              {/* 4. Emerald Logic Board PCB + Silkscreen + FPC Gold Connectors + RF Shields */}
              <group position={[gap * 0.5, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
                <mesh castShadow><boxGeometry args={[0.78, 1.68, 0.035]} /><meshStandardMaterial color="#1E6B3A" roughness={0.35} metalness={0.2} /></mesh>
                <mesh position={[0, 0, 0.019]}><planeGeometry args={[0.74, 1.62]} /><meshStandardMaterial map={pcbTex} roughness={0.28} metalness={0.22} /></mesh>
                <IcChip position={[0, 0.28, 0.035]} size={[0.32, 0.03, 0.32]} pinsPerSide={5} />
                <RfShieldCan position={[-0.12, -0.25, 0.04]} size={[0.34, 0.05, 0.45]} />
                <mesh position={[0.24, -0.58, 0.028]}><boxGeometry args={[0.14, 0.22, 0.022]} /><meshStandardMaterial color="#D4A037" metalness={0.92} roughness={0.2} /></mesh>
                <PcbViaArray y={0.022} points={[[-0.2, 0.1], [0.2, 0.1], [-0.2, -0.4]]} />
              </group>
              {/* 5. Burgundy Titanium Midframe */}
              <group position={[gap * 1.5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <ChamferedBox args={[0.94, 1.92, 0.07]} color="#68293B" bevel={0.016} metalness={0.86} roughness={0.24} />
              </group>
              {/* 6. Ceramic OLED SafeWalk SOS Screen */}
              <group position={[gap * 2.5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <ChamferedBox args={[0.9, 1.86, 0.035]} color="#101216" bevel={0.01} roughness={0.18} />
                <TexturedScreen size={[0.84, 1.76]} position={[0, 0, 0.022]} texture={phoneTex} emissiveIntensity={0.78} />
              </group>
            </group>
          </group>

          {/* Frameless Tempered Glass Partition 1 */}
          <ZoneDivider position={[-1.95, 0.32, 0]} length={3.2} height={2.35} />

          {/* CENTER: 5G Lattice Cell Tower + Brushed Aluminum 4-Antenna GSM Gateway */}
          <group position={[0.1, 0.32, 0]}>
            <LatticeCommsTower position={[-0.55, 0, -0.65]} height={2.65} scale={1.0} onClick={(e) => { e.stopPropagation(); setSel('pathA'); }} />
            <group position={[0.55, 0, 0.65]} onClick={(e) => { e.stopPropagation(); setSel('pathB'); }}>
              <ChamferedBox args={[1.38, 0.32, 1.02]} position={[0, 0.16, 0]} color="#B8BDC4" bevel={0.02} metalness={0.82} roughness={0.28} />
              {/* Vented Ribbed Top + Front Ethernet & SIM Ports */}
              {[-0.4, -0.25, -0.1, 0.05, 0.2, 0.35].map((vx, i) => (
                <mesh key={i} position={[vx, 0.325, 0]}><boxGeometry args={[0.04, 0.015, 0.78]} /><meshStandardMaterial color="#525862" /></mesh>
              ))}
              {[-0.45, -0.15, 0.15, 0.45].map((ax, i) => (
                <group key={i} position={[ax, 0.32, -0.38]}>
                  <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.022, 0.032, 0.9, 12]} /><meshStandardMaterial color="#181C22" roughness={0.45} /></mesh>
                </group>
              ))}
              <mesh position={[0.42, 0.15, 0.515]}><boxGeometry args={[0.16, 0.12, 0.02]} /><meshStandardMaterial color="#11151B" /></mesh>
              {[-0.42, -0.28, -0.14].map((lx, i) => (
                <mesh key={i} position={[lx, 0.15, 0.515]}>
                  <sphereGeometry args={[0.018, 8, 8]} />
                  <meshStandardMaterial color={i === 0 ? '#10B981' : '#F59E0B'} emissive={i === 0 ? '#10B981' : '#F59E0B'} emissiveIntensity={1.4} />
                </mesh>
              ))}
            </group>
          </group>

          {/* Frameless Tempered Glass Partition 2 */}
          <ZoneDivider position={[1.95, 0.32, 0]} length={3.2} height={2.35} />

          {/* RIGHT: Enclosed Server Rack + Anodized Blue DB Stacks w/ Live Schemas + Storage Cubes */}
          <group position={[3.95, 0.32, 0]} onClick={(e) => { e.stopPropagation(); setSel('pathA'); }}>
            <SculptedServerRack position={[-0.75, 0, -0.25]} height={2.15} accentColor="#10B981" />
            <DatabaseDrum3D position={[0.48, 0, -0.1]} color="#2F597A" ringColor="#8DB4D0" scale={0.78} layers={6} schemaVariant="postgres" />
            <DatabaseDrum3D position={[0.25, 0, 0.72]} color="#2F597A" ringColor="#8DB4D0" scale={0.72} layers={4} schemaVariant="er_core" />
            {/* Metallic Blue Storage Cube Arrays */}
            {[0, 1].map((row) =>
              [0, 1, 2].map((col) => (
                <ChamferedBox
                  key={`${row}-${col}`}
                  args={[0.24, 0.32, 0.34]}
                  position={[0.85 + col * 0.27, 0.16 + row * 0.34, 0.55]}
                  color="#2C5272"
                  bevel={0.012}
                  metalness={0.75}
                  roughness={0.28}
                />
              ))
            )}
          </group>

          {/* Dual-Path SOS Packet Transfer Streams (Path A: 5G TLS | Path B: GSM SMS Failover) */}
          <group>
            {/* Path A: SafeWalk iPhone -> 5G Tower -> Backend :5001 Server Rack */}
            <ConduitCurve start={[-3.25, 1.68, -0.1]} end={[-0.45, 2.38, -0.65]} lift={0.55} color="#38BDF8" speed={0.58} packetCount={3} />
            <ConduitCurve start={[-0.45, 2.38, -0.65]} end={[3.2, 1.85, -0.25]} lift={0.62} color="#10B981" reverseColor="#38BDF8" speed={0.56} packetCount={3} bidirectional />
            {/* Path B: SafeWalk iPhone -> 4-Antenna GSM Gateway (/receiver) -> DB Cluster */}
            <ConduitCurve start={[-3.25, 1.28, 0.32]} end={[0.65, 1.05, 0.65]} lift={0.42} color="#F59E0B" speed={0.48} packetCount={3} />
            <ConduitCurve start={[0.65, 1.05, 0.65]} end={[4.15, 1.25, 0.25]} lift={0.58} color="#EF4444" reverseColor="#F59E0B" speed={0.5} packetCount={3} bidirectional />
          </group>

          {pins && (
            <group>
              <CalloutPin from={[-4.0, 2.55, 0]} to={[-4.0, 3.2, 0.2]} label="EXPLODED SAFEWALK IPHONE" sub="6 STANDING HARDWARE LAYERS" color="#DC2626" onClick={() => setSel('device')} />
              <CalloutPin from={[-0.45, 2.65, -0.65]} to={[-0.45, 2.85, -0.25]} label="PATH A // 5G CELL TOWER" sub="HTTPS TLS + SHA-256" color="#059669" onClick={() => setSel('pathA')} />
              <CalloutPin from={[0.65, 1.35, 0.65]} to={[0.65, 2.05, 1.1]} label="PATH B // GSM GATEWAY" sub="/receiver · 4× ANTENNAS" color="#D97706" onClick={() => setSel('pathB')} />
              <CalloutPin from={[3.9, 2.25, -0.2]} to={[3.9, 3.05, -0.2]} label="BACKEND :5001 + DB CLUSTERS" sub="SERVER RACK + POSTGRES" color="#0284C7" onClick={() => setSel('pathA')} />
            </group>
          )}
        </CadViewportCanvas>

        <SpecOverlayCard items={SOS_PARTS} activeId={sel} onSelect={(id) => setSel(String(id))} body={info.spec} />
      </div>
    </div>
  );
}

/* ============================================================================
   SLIDE 05 — REAL-WORLD GIS DISPATCH CROSSROADS + RIVER BRIDGE (Matches ref_05.jpg!)
   ============================================================================ */
const GIS_STAGES = [
  { id: 'event', code: 'STG-01', name: 'Crossroads Incident Scene (Cones & Barricade)', spec: 'Real-world 4-lane asphalt intersection with traffic signals, orange cones, barricade, Police SUV & Ambulance.' },
  { id: 'incident', code: 'STG-02', name: 'Dispatch Engine Server Racks & GIS Display', spec: 'Separated behind tempered glass: dual 42U server racks with bundled fiber cables & angled GIS routing screen.' },
  { id: 'dispatch', code: 'STG-03', name: '3-Story Police Precinct & Concrete River Bridge', spec: '1,088 APSAC stations coordinate dispatches across the concrete arch river bridge via OSRM routing.' },
  { id: 'escalate', code: 'STG-04', name: 'Escalation: City → District → State', spec: 'Multi-tier escalation elevates command visibility across agencies while preserving original authority ownership.' },
];

const GIS_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'event', position: [-0.2, 2.4, 3.3], target: [-2.1, 0.65, -0.05] },
  { id: 'incident', position: [6.2, 2.45, 3.4], target: [4.15, 1.25, 0] },
  { id: 'dispatch', position: [-1.2, 2.75, 1.4], target: [-3.3, 1.15, -1.2] },
  { id: 'escalate', position: [4.8, 4.8, 7.2], target: [0.2, 1.0, -0.4] },
];

export function GisDispatchScene() {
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
  } = useCinematicFocus(GIS_WAYPOINTS, 'event');
  const info = GIS_STAGES.find((p) => p.id === sel) || GIS_STAGES[0];

  const asphaltTex = React.useMemo(() => getAsphaltAlbedo(), []);
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const waterBump = React.useMemo(() => getWaterRippleBump(), []);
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
        badge="GIS DISPATCH CROSSROADS · 1,088 STATIONS"
      />
      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[7.4, 6.2, 9.6]} fov={32} gridSize={36} studioTone="light" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={trigger}
            isoPosition={[7.4, 6.2, 9.6]}
            topPosition={[0.01, 14.5, 0.01]}
            elevationPosition={[0.01, 2.5, 11.4]}
            target={[0.6, 0.85, 0]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Clean Light Architectural Concrete Base Plinth */}
          <ChamferedBox args={[12.8, 0.34, 8.6]} position={[0.4, 0.17, 0]} color="#D6D8DC" bumpMap={concreteBump} bumpScale={0.01} bevel={0.04} roughness={0.82} />

          {/* Recessed River Canal with Rippled Water & Concrete Embankment Walls (Matches ref_05.jpg!) */}
          <mesh position={[-2.1, 0.28, 1.85]} receiveShadow>
            <boxGeometry args={[6.8, 0.12, 1.75]} />
            <meshPhysicalMaterial color="#2D6D8C" bumpMap={waterBump} bumpScale={0.016} roughness={0.14} metalness={0.15} clearcoat={0.9} />
          </mesh>
          {/* Concrete Canal Retaining Walls & Guardrails */}
          <mesh position={[-2.1, 0.42, 0.95]} castShadow><boxGeometry args={[6.8, 0.24, 0.12]} /><meshStandardMaterial color="#B5B9BF" bumpMap={concreteBump} roughness={0.84} /></mesh>
          <mesh position={[-2.1, 0.42, 2.75]} castShadow><boxGeometry args={[6.8, 0.24, 0.12]} /><meshStandardMaterial color="#B5B9BF" bumpMap={concreteBump} roughness={0.84} /></mesh>

          {/* 4-Lane Asphalt Crossroads & Sidewalks */}
          <mesh position={[-2.1, 0.35, -0.05]} receiveShadow><boxGeometry args={[6.8, 0.03, 1.45]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>
          <mesh position={[-2.1, 0.35, 0]} receiveShadow><boxGeometry args={[1.45, 0.03, 8.2]} /><meshStandardMaterial map={asphaltTex} roughness={0.88} /></mesh>

          {/* Concrete Road Bridge spanning the River Canal */}
          <ChamferedBox args={[1.62, 0.2, 1.95]} position={[-2.1, 0.42, 1.85]} color="#C8CCD2" bumpMap={concreteBump} bevel={0.015} roughness={0.8} />
          {[-2.85, -1.35].map((bx, i) => (
            <mesh key={i} position={[bx, 0.57, 1.85]} castShadow><boxGeometry args={[0.06, 0.12, 1.95]} /><meshStandardMaterial color="#6B7280" metalness={0.75} /></mesh>
          ))}

          {/* Zebra Crosswalks + Yellow Center Lines */}
          {[-2.6, -2.35, -2.1, -1.85, -1.6].map((cx, i) => (
            <React.Fragment key={i}>
              <mesh position={[cx, 0.368, -0.9]}><boxGeometry args={[0.1, 0.004, 0.42]} /><meshStandardMaterial color="#F1F5F9" /></mesh>
              <mesh position={[cx, 0.368, 0.8]}><boxGeometry args={[0.1, 0.004, 0.42]} /><meshStandardMaterial color="#F1F5F9" /></mesh>
            </React.Fragment>
          ))}
          {[-4.8, -3.5, -0.7, 0.6].map((lx, i) => (
            <mesh key={i} position={[lx, 0.368, -0.05]}><boxGeometry args={[0.6, 0.004, 0.05]} /><meshStandardMaterial color="#EAB308" /></mesh>
          ))}

          {/* 3-Story Police & Dispatch Precinct (Top Left-Center matching ref_05.jpg!) */}
          <PolicePrecinctStation position={[-3.95, 0.34 + exp * 0.4, -2.55]} scale={0.95} variant="precinct3" showCruisers={false} onClick={(e) => { e.stopPropagation(); setSel('dispatch'); }} />

          {/* Urban Trees, Streetlamps & Traffic Signal Gantries */}
          <RealisticTree position={[-0.7, 0.35, -1.45]} scale={0.85} variant="lush" />
          <RealisticTree position={[-0.6, 0.35, 3.25]} scale={0.85} variant="olive" />
          <CurvedStreetLamp position={[-1.2, 0.35, 0.85]} rotationY={Math.PI} height={1.35} />
          <CurvedStreetLamp position={[-3.0, 0.35, -0.95]} rotationY={0} height={1.35} />
          <TrafficSignalGantry position={[-1.25, 0.35, -0.9]} rotationY={Math.PI} />

          {/* Live Crossroads Incident Scene: Cones, Sawhorse Barricades, Police SUVs & Ambulance */}
          <group position={[-2.1, 0.36, -0.05]} onClick={(e) => { e.stopPropagation(); setSel('event'); }}>
            {/* Orange Cones */}
            {[[-0.35, -0.35], [0.35, -0.35], [-0.45, 0.35], [0.42, 0.4]].map(([cx, cz], i) => (
              <mesh key={i} position={[cx, 0.075, cz]} castShadow>
                <cylinderGeometry args={[0.012, 0.048, 0.15, 10]} />
                <meshStandardMaterial color="#EA580C" roughness={0.45} />
              </mesh>
            ))}
            <RoadBarricadeProp position={[0.45, 0, -0.15]} rotationY={0.4} />
            <SculptedEmergencyVehicle position={[-0.95, 0, 0.15]} rotationY={Math.PI / 2 - 0.15} variant="police" scale={0.86} />
            <SculptedEmergencyVehicle position={[0.2, 0, -1.25]} rotationY={Math.PI} variant="ambulance" scale={0.88} />
            <SculptedEmergencyVehicle position={[1.15, 0, 0.25]} rotationY={-Math.PI / 2 + 0.1} variant="police" scale={0.86} />
            <SculptedPerson position={[-0.18, 0, 0.28]} rotationY={0.4} pose="standing" role="officer" scale={0.38} />
            <SculptedPerson position={[0.14, 0, 0.35]} rotationY={-0.6} pose="standing" role="citizen" scale={0.38} />
          </group>

          {/* OSRM Route & Dispatch Telemetry Packet Streams */}
          <ConduitCurve start={[-3.6, 0.9, -2.2]} end={[-2.1, 0.75, -0.05]} color="#F59E0B" reverseColor="#38BDF8" lift={0.45} speed={0.55} packetCount={3} bidirectional />
          <ConduitCurve start={[-2.1, 0.75, -0.05]} end={[3.2, 1.35, 0.5]} color="#38BDF8" reverseColor="#10B981" lift={0.85} speed={0.52} packetCount={3} bidirectional />
          <ConduitCurve start={[-3.95, 1.65 + exp * 0.4, -2.55]} end={[3.65 + exp * 0.6, 1.85, -0.4]} color="#10B981" reverseColor="#F59E0B" lift={1.05} speed={0.44} packetCount={3} bidirectional />

          {/* Frameless Tempered Glass Partition Wall */}
          <ZoneDivider position={[1.75, 0.34, 0]} length={6.6} height={2.3} />

          {/* RIGHT: Twin Dark 42U Server Racks + Angled Frameless GIS Display (Matches ref_05.jpg!) */}
          <ExplodableGroup offset={[exp * 0.6, 0, 0]}>
            <DispatchEngineAppliance position={[4.15, 0.34, 0]} onClick={(e) => { e.stopPropagation(); setSel('incident'); }} />
          </ExplodableGroup>

          {pins && (
            <group>
              <CalloutPin from={[-2.1, 0.9, -0.05]} to={[-2.1, 2.05, 0.35]} label="CROSSROADS INCIDENT #4092" sub="POLICE + AMBULANCE · BARRICADE" color="#DC2626" onClick={() => setSel('event')} />
              <CalloutPin from={[-3.95, 1.9 + exp * 0.4, -2.55]} to={[-4.0, 2.8 + exp * 0.4, -2.6]} label="APSAC PRECINCT (1,088)" sub="DISPATCHED VIA OSRM" color="#2563EB" onClick={() => setSel('dispatch')} />
              <CalloutPin from={[-2.1, 0.65, 1.85]} to={[-1.4, 1.45, 2.35]} label="CONCRETE RIVER BRIDGE" sub="CANAL CORRIDOR" color="#0284C7" onClick={() => setSel('dispatch')} />
              <CalloutPin from={[4.15 + exp * 0.6, 2.1, -0.5]} to={[4.15 + exp * 0.6, 2.95, -0.5]} label="DISPATCH ENGINE RACKS" sub="TWIN 42U + GIS DISPLAY" color="#D97706" onClick={() => setSel('incident')} />
            </group>
          )}
        </CadViewportCanvas>

        <SpecOverlayCard items={GIS_STAGES} activeId={sel} onSelect={(id) => setSel(String(id))} body={info.spec} />
      </div>
    </div>
  );
}
