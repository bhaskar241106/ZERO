import * as React from 'react';
import * as THREE from 'three';
import {
  ChamferedBox,
  ConferenceTableSet,
  DatabaseDrum3D,
  InteriorWorkstationDesk,
  LaptopUnit,
  RealisticTree,
  SculptedPerson,
  TexturedScreen,
} from './CadPrimitives';
import {
  CurvedStreetLamp,
  SculptedEmergencyVehicle,
  SculptedServerRack,
  TrafficSignalGantry,
} from './SculptedModels';
import {
  getBrickAlbedo,
  getBrushedMetalBump,
  getConcreteBump,
  getSolarPanelAlbedo,
} from './PbrMaterialMaps';
import {
  getBrickWindowsTexture,
  getBuildingFacadeTexture,
  getGisMapTexture,
} from './ProceduralTextures';

/** Rooftop steel safety parapet railing */
function RoofSafetyRail({
  width,
  depth,
  y,
  color = '#8A939E',
}: {
  width: number;
  depth: number;
  y: number;
  color?: string;
}) {
  const hw = width / 2;
  const hd = depth / 2;
  return (
    <group position={[0, y, 0]}>
      {/* 4 top rail bars */}
      <mesh position={[0, 0.08, -hd]}><boxGeometry args={[width, 0.016, 0.016]} /><meshStandardMaterial color={color} metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 0.08, hd]}><boxGeometry args={[width, 0.016, 0.016]} /><meshStandardMaterial color={color} metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[-hw, 0.08, 0]}><boxGeometry args={[0.016, 0.016, depth]} /><meshStandardMaterial color={color} metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[hw, 0.08, 0]}><boxGeometry args={[0.016, 0.016, depth]} /><meshStandardMaterial color={color} metalness={0.8} roughness={0.3} /></mesh>
      {[
        [-hw, -hd],
        [hw, -hd],
        [hw, hd],
        [-hw, hd],
        [0, -hd],
        [0, hd],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 0.04, pz]}>
          <boxGeometry args={[0.018, 0.08, 0.018]} />
          <meshStandardMaterial color={color} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/** Realistic 3D Rooftop HVAC Chiller Unit */
function RooftopHvacChiller({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <ChamferedBox args={[0.32, 0.13, 0.25]} color="#B0B6BE" bevel={0.006} metalness={0.55} roughness={0.38} />
      <mesh position={[0, 0.075, 0]}>
        <cylinderGeometry args={[0.088, 0.088, 0.03, 16]} />
        <meshStandardMaterial color="#2D343E" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.09, 0]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.14, 0.012, 0.02]} /><meshStandardMaterial color="#D1D5DB" metalness={0.8} /></mesh>
      <mesh position={[0, 0.09, 0]} rotation={[0, -1.07, 0]}><boxGeometry args={[0.14, 0.012, 0.02]} /><meshStandardMaterial color="#D1D5DB" metalness={0.8} /></mesh>
    </group>
  );
}

/** Diagonal X-brace strut helper for steel exoskeleton skyscraper */
function SteelBrace({
  p1,
  p2,
  color = '#8C2D30',
  radius = 0.018,
}: {
  p1: [number, number, number];
  p2: [number, number, number];
  color?: string;
  radius?: number;
}) {
  const { pos, quat, len } = React.useMemo(() => {
    const a = new THREE.Vector3(...p1);
    const b = new THREE.Vector3(...p2);
    const dir = b.clone().sub(a);
    const l = dir.length();
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { pos: [mid.x, mid.y, mid.z] as [number, number, number], quat: q, len: l };
  }, [p1, p2]);

  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[radius, radius, len, 6]} />
      <meshStandardMaterial color={color} metalness={0.62} roughness={0.34} />
    </mesh>
  );
}

/**
 * 1. STATE COMMAND HQ (/admin) — External Crimson Steel Exoskeleton + Glass Curtain-Wall Skyscraper + Helipad
 *    Matches ref_02 tall left tower!
 */
export function StateCapitolTower({
  position = [0, 0, 0],
  scale = 1,
  onClick,
}: {
  position?: [number, number, number];
  scale?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const steelRed = '#8B262A';

  const towerW = 1.9;
  const towerD = 1.56;
  const baseTop = 0.62;
  const floorH = 0.54;
  const tiers = 5; // 5 double-height X-brace exoskeleton bays = 10 stories

  return (
    <group position={position} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Granite Entry Steps & Concrete Podium Base */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.85, 0.08, 2.35]} />
        <meshStandardMaterial color="#B5B9BF" bumpMap={concreteBump} bumpScale={0.01} roughness={0.82} />
      </mesh>
      {/* 2-Story Podium Transparent Glazing + Furnished Lobby/Command Interior */}
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[2.45, 0.54, 1.95]} />
        <meshPhysicalMaterial color="#A8C6D8" roughness={0.08} metalness={0.14} transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <group position={[0, 0.08, 0]}>
        <ConferenceTableSet position={[-0.35, 0, 0]} scale={0.44} />
        <InteriorWorkstationDesk position={[0.72, 0, 0.15]} rotationY={-0.35} scale={0.44} dualMonitor role="commander" />
      </group>
      {/* Podium Red Structural Columns & Cornice */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[2.56, 0.075, 2.06]} />
        <meshStandardMaterial color={steelRed} metalness={0.58} roughness={0.34} />
      </mesh>
      {[-1.22, -0.4, 0.4, 1.22].map((cx, i) => (
        <React.Fragment key={i}>
          <mesh position={[cx, 0.34, 0.99]} castShadow><boxGeometry args={[0.08, 0.54, 0.08]} /><meshStandardMaterial color={steelRed} metalness={0.58} roughness={0.34} /></mesh>
          <mesh position={[cx, 0.34, -0.99]} castShadow><boxGeometry args={[0.08, 0.54, 0.08]} /><meshStandardMaterial color={steelRed} metalness={0.58} roughness={0.34} /></mesh>
        </React.Fragment>
      ))}
      {/* Entrance Canopy */}
      <ChamferedBox args={[1.1, 0.045, 0.48]} position={[0, 0.46, 1.15]} color="#2A323D" bevel={0.008} metalness={0.7} />

      {/* Central Elevator Core + Furnished Multi-Story Floors Inside Transparent Glass Tower */}
      <mesh position={[0, baseTop + (tiers * floorH) / 2, -0.26]} castShadow receiveShadow>
        <boxGeometry args={[0.52, tiers * floorH, 0.42]} />
        <meshStandardMaterial color="#8A9199" roughness={0.75} />
      </mesh>
      {Array.from({ length: tiers }, (_, t) => {
        const fy = baseTop + t * floorH;
        return (
          <group key={`int-${t}`} position={[0, fy, 0]}>
            {/* Interior Floor Slab */}
            <mesh position={[0, 0.02, 0]} receiveShadow>
              <boxGeometry args={[towerW - 0.14, 0.035, towerD - 0.14]} />
              <meshStandardMaterial color="#D6D2C9" roughness={0.78} />
            </mesh>
            {/* Furnished Offices: People + Laptops + Computers + Server/DB on alternating floors */}
            {t % 2 === 0 ? (
              <>
                <InteriorWorkstationDesk position={[-0.48, 0.04, 0.24]} rotationY={0.15} scale={0.44} dualMonitor role="operator" />
                <InteriorWorkstationDesk position={[0.48, 0.04, 0.24]} rotationY={-0.15} scale={0.44} role="commander" />
                <SculptedPerson position={[0.02, 0.04, 0.42]} rotationY={Math.PI} pose="standing" role="commander" scale={0.4} />
              </>
            ) : (
              <>
                <ConferenceTableSet position={[-0.36, 0.04, 0.24]} scale={0.4} />
                <DatabaseDrum3D position={[0.56, 0.04, 0.22]} scale={0.4} layers={3} schemaVariant="postgres" />
                <SculptedPerson position={[0.32, 0.04, 0.28]} rotationY={-1.2} pose="standing" role="operator" scale={0.4} />
              </>
            )}
          </group>
        );
      })}

      {/* Recessed 10-Story Transparent Glass Curtain-Wall Tower Envelope */}
      <mesh position={[0, baseTop + (tiers * floorH) / 2, 0]}>
        <boxGeometry args={[towerW - 0.08, tiers * floorH, towerD - 0.08]} />
        <meshPhysicalMaterial
          color="#A6C8DC"
          roughness={0.08}
          metalness={0.14}
          clearcoat={0.85}
          transparent
          opacity={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
          envMapIntensity={1.4}
        />
      </mesh>

      {/* External Crimson Steel Exoskeleton: Corner Columns + Floor Spandrels + X-Bracing */}
      {[[-towerW / 2, -towerD / 2], [towerW / 2, -towerD / 2], [-towerW / 2, towerD / 2], [towerW / 2, towerD / 2]].map(([cx, cz], i) => (
        <mesh key={i} position={[cx, baseTop + (tiers * floorH) / 2, cz]} castShadow>
          <boxGeometry args={[0.09, tiers * floorH + 0.08, 0.09]} />
          <meshStandardMaterial color={steelRed} metalness={0.62} roughness={0.32} />
        </mesh>
      ))}
      {/* Mid Columns on Front & Back */}
      {[-towerW / 4, towerW / 4].map((mx, i) => (
        <React.Fragment key={i}>
          <mesh position={[mx, baseTop + (tiers * floorH) / 2, towerD / 2]}><boxGeometry args={[0.05, tiers * floorH, 0.05]} /><meshStandardMaterial color={steelRed} metalness={0.6} roughness={0.34} /></mesh>
          <mesh position={[mx, baseTop + (tiers * floorH) / 2, -towerD / 2]}><boxGeometry args={[0.05, tiers * floorH, 0.05]} /><meshStandardMaterial color={steelRed} metalness={0.6} roughness={0.34} /></mesh>
        </React.Fragment>
      ))}

      {Array.from({ length: tiers }, (_, t) => {
        const y0 = baseTop + t * floorH;
        const y1 = y0 + floorH;
        return (
          <React.Fragment key={t}>
            {/* Horizontal Spandrel Beam */}
            <mesh position={[0, y1, 0]} castShadow>
              <boxGeometry args={[towerW + 0.05, 0.06, towerD + 0.05]} />
              <meshStandardMaterial color={steelRed} metalness={0.62} roughness={0.32} />
            </mesh>
            {/* Front Center Bay X-Bracing */}
            <SteelBrace p1={[-towerW / 4, y0, towerD / 2 + 0.01]} p2={[towerW / 4, y1, towerD / 2 + 0.01]} color={steelRed} />
            <SteelBrace p1={[towerW / 4, y0, towerD / 2 + 0.01]} p2={[-towerW / 4, y1, towerD / 2 + 0.01]} color={steelRed} />
            {/* Side Bay X-Bracing */}
            <SteelBrace p1={[towerW / 2 + 0.01, y0, -towerD / 2]} p2={[towerW / 2 + 0.01, y1, towerD / 2]} color={steelRed} />
            <SteelBrace p1={[towerW / 2 + 0.01, y0, towerD / 2]} p2={[towerW / 2 + 0.01, y1, -towerD / 2]} color={steelRed} />
            <SteelBrace p1={[-towerW / 2 - 0.01, y0, -towerD / 2]} p2={[-towerW / 2 - 0.01, y1, towerD / 2]} color={steelRed} />
            <SteelBrace p1={[-towerW / 2 - 0.01, y0, towerD / 2]} p2={[-towerW / 2 - 0.01, y1, -towerD / 2]} color={steelRed} />
          </React.Fragment>
        );
      })}

      {/* Rooftop Concrete Deck + Helipad Platform + Perimeter Safety Net */}
      <mesh position={[0, baseTop + tiers * floorH + 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[towerW + 0.06, 0.08, towerD + 0.06]} />
        <meshStandardMaterial color="#9CA3AF" bumpMap={concreteBump} bumpScale={0.01} roughness={0.78} />
      </mesh>
      <RoofSafetyRail width={towerW} depth={towerD} y={baseTop + tiers * floorH + 0.1} color={steelRed} />

      {/* Elevated Helipad Pad with Yellow Circle + 'H' + Amber Perimeter Lights */}
      <group position={[0, baseTop + tiers * floorH + 0.14, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.06, 1.18]} />
          <meshStandardMaterial color="#374151" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.38, 0.44, 32]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
        {/* H Letter */}
        <mesh position={[-0.12, 0.033, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.06, 0.32]} /><meshBasicMaterial color="#FBBF24" /></mesh>
        <mesh position={[0.12, 0.033, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.06, 0.32]} /><meshBasicMaterial color="#FBBF24" /></mesh>
        <mesh position={[0, 0.033, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.24, 0.06]} /><meshBasicMaterial color="#FBBF24" /></mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.52, 0.04, Math.sin(a) * 0.52]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.6} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/**
 * 2. DISTRICT EOC (/command) — Stepped Terraced Precast Concrete Building with Solar Arrays & Terrace Greenery
 *    Matches ref_02 top-center building!
 */
export function DistrictEocFacility({
  position = [0, 0, 0],
  scale = 1,
  onClick,
}: {
  position?: [number, number, number];
  scale?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const solarTex = React.useMemo(() => getSolarPanelAlbedo(), []);
  const concCol = '#C8C5BE';

  return (
    <group position={position} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Ground Floor Podium: Open Concrete Shell + Clear Glass Front + Furnished Dispatch Floor */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[2.52, 0.06, 2.05]} />
        <meshStandardMaterial color={concCol} bumpMap={concreteBump} bumpScale={0.012} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.52, 0.06, 2.05]} />
        <meshStandardMaterial color={concCol} bumpMap={concreteBump} bumpScale={0.012} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.28, -0.98]} castShadow>
        <boxGeometry args={[2.52, 0.48, 0.08]} />
        <meshStandardMaterial color={concCol} bumpMap={concreteBump} roughness={0.82} />
      </mesh>
      {[-1.22, 1.22].map((sx, i) => (
        <mesh key={i} position={[sx, 0.28, 0]} castShadow>
          <boxGeometry args={[0.08, 0.48, 2.0]} />
          <meshStandardMaterial color={concCol} bumpMap={concreteBump} roughness={0.82} />
        </mesh>
      ))}
      {/* Ground Floor Interior: Operators + Dual-Monitor Computers + Laptops */}
      <InteriorWorkstationDesk position={[-0.58, 0.06, 0.15]} scale={0.44} dualMonitor role="operator" />
      <InteriorWorkstationDesk position={[0.48, 0.06, 0.15]} scale={0.44} role="commander" />
      <SculptedPerson position={[0.0, 0.06, 0.52]} rotationY={Math.PI} pose="standing" role="officer" scale={0.42} />
      <mesh position={[0, 0.28, 1.01]}>
        <planeGeometry args={[2.32, 0.42]} />
        <meshPhysicalMaterial color="#A8C8D8" roughness={0.08} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* Concrete Brise-Soleil Fins on Ground Floor */}
      {[-0.9, -0.45, 0, 0.45, 0.9].map((fx, i) => (
        <mesh key={i} position={[fx, 0.28, 1.05]} castShadow><boxGeometry args={[0.05, 0.48, 0.08]} /><meshStandardMaterial color="#9E9B94" roughness={0.82} /></mesh>
      ))}

      {/* Second Stepped Terrace Floor: Open Glazed Interior + Conference Room */}
      <mesh position={[-0.1, 0.99, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[2.12, 0.05, 1.6]} />
        <meshStandardMaterial color={concCol} bumpMap={concreteBump} roughness={0.82} />
      </mesh>
      <mesh position={[-0.1, 0.78, -0.94]} castShadow>
        <boxGeometry args={[2.12, 0.42, 0.08]} />
        <meshStandardMaterial color={concCol} bumpMap={concreteBump} roughness={0.82} />
      </mesh>
      {[-1.12, 0.92].map((sx, i) => (
        <mesh key={i} position={[sx, 0.78, -0.18]} castShadow>
          <boxGeometry args={[0.08, 0.42, 1.56]} />
          <meshStandardMaterial color={concCol} bumpMap={concreteBump} roughness={0.82} />
        </mesh>
      ))}
      <ConferenceTableSet position={[-0.1, 0.57, -0.18]} scale={0.44} />
      <mesh position={[-0.1, 0.78, 0.61]}>
        <planeGeometry args={[1.92, 0.38]} />
        <meshPhysicalMaterial color="#A8C8D8" roughness={0.08} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* Terrace Greenery Planter Strip */}
      <mesh position={[0.1, 0.6, 0.82]} castShadow>
        <boxGeometry args={[1.75, 0.09, 0.22]} />
        <meshStandardMaterial color="#4A6B3C" roughness={0.92} />
      </mesh>

      {/* Third Penthouse Floor + Interior Ops Desk + Solar PV Panel Arrays */}
      <mesh position={[-0.18, 1.45, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.05, 1.18]} />
        <meshStandardMaterial color={concCol} bumpMap={concreteBump} roughness={0.82} />
      </mesh>
      <mesh position={[-0.18, 1.24, -0.9]} castShadow>
        <boxGeometry args={[1.65, 0.42, 0.08]} />
        <meshStandardMaterial color={concCol} bumpMap={concreteBump} roughness={0.82} />
      </mesh>
      <InteriorWorkstationDesk position={[-0.18, 1.02, -0.35]} scale={0.4} dualMonitor role="commander" />
      <mesh position={[-0.18, 1.24, 0.23]}>
        <planeGeometry args={[1.48, 0.38]} />
        <meshPhysicalMaterial color="#A8C8D8" roughness={0.08} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* Terrace Greenery on Level 2 */}
      <mesh position={[0.05, 1.05, 0.42]} castShadow>
        <boxGeometry args={[1.38, 0.08, 0.18]} />
        <meshStandardMaterial color="#557945" roughness={0.92} />
      </mesh>

      {/* Sloped Solar PV Panel Banks on Rooftop */}
      {[-0.58, 0.2].map((sx, i) => (
        <group key={i} position={[sx, 1.54, -0.38]} rotation={[0.35, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.66, 0.025, 0.46]} />
            <meshStandardMaterial color="#A3AAB2" metalness={0.82} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.62, 0.42]} />
            <meshStandardMaterial map={solarTex} roughness={0.15} metalness={0.65} />
          </mesh>
        </group>
      ))}
      <RooftopHvacChiller position={[0.58, 1.08, 0.1]} />
      <mesh position={[-0.82, 1.65, -0.68]} castShadow>
        <cylinderGeometry args={[0.02, 0.03, 0.42, 10]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.85} />
      </mesh>
    </group>
  );
}

/**
 * 3. CITY DISPATCH HUB (/city/*) — Transparent Circular Glass Rotunda w/ Interior Command Floor & Cyan Roof Halo
 *    Matches ref_02 center-right circular glass rotunda!
 */
export function CityRotundaHub({
  position = [0, 0, 0],
  scale = 1,
  onClick,
}: {
  position?: [number, number, number];
  scale?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const gisTex = React.useMemo(() => getGisMapTexture(), []);

  return (
    <group position={position} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Granite Circular Plinth */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[1.38, 1.42, 0.12, 40]} />
        <meshStandardMaterial color="#B5B9BF" bumpMap={concreteBump} bumpScale={0.01} roughness={0.8} />
      </mesh>

      {/* Visible Interior Circular Command Floor + Radial Operators, Laptops & Computers */}
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[1.08, 1.08, 0.04, 32]} />
        <meshStandardMaterial color="#D6D3CB" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.38, 0.42, 0.42, 24, 1, true]} />
        <meshStandardMaterial color="#182230" roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
        <InteriorWorkstationDesk
          key={`rot-desk-${i}`}
          position={[Math.cos(ang) * 0.72, 0.15, Math.sin(ang) * 0.72]}
          rotationY={-ang + Math.PI / 2}
          scale={0.38}
          dualMonitor={i % 2 === 0}
          role={i === 0 ? 'commander' : 'operator'}
        />
      ))}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.22, 24]} />
        <meshStandardMaterial map={gisTex} emissiveMap={gisTex} emissive="#FFFFFF" emissiveIntensity={0.7} />
      </mesh>
      {/* Second Interior Mezzanine Floor Slab + Seated Analysts */}
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[1.04, 1.04, 0.05, 32]} />
        <meshStandardMaterial color="#D2CFC7" roughness={0.72} />
      </mesh>
      <ConferenceTableSet position={[0, 0.81, 0.15]} scale={0.44} />
      <SculptedPerson position={[-0.65, 0.81, -0.2]} rotationY={0.8} pose="standing" role="officer" scale={0.38} />

      {/* Outer Transparent Curved Glass Curtain Drum */}
      <mesh position={[0, 0.76, 0]}>
        <cylinderGeometry args={[1.14, 1.14, 1.28, 40, 1, true]} />
        <meshPhysicalMaterial
          color="#9AC6D4"
          roughness={0.05}
          metalness={0.18}
          clearcoat={1}
          transparent
          opacity={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Perimeter Brushed Aluminum Mullion Columns */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.15, 0.76, Math.sin(a) * 1.15]} castShadow>
            <boxGeometry args={[0.04, 1.32, 0.04]} />
            <meshStandardMaterial color="#8A929C" metalness={0.85} roughness={0.25} />
          </mesh>
        );
      })}

      {/* Concrete Roof Fascia + Signature Glowing Cyan LED Halo Ring */}
      <mesh position={[0, 1.44, 0]} castShadow>
        <cylinderGeometry args={[1.24, 1.22, 0.14, 40]} />
        <meshStandardMaterial color="#B5BAC0" bumpMap={concreteBump} bumpScale={0.01} roughness={0.76} />
      </mesh>
      <mesh position={[0, 1.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.98, 0.045, 14, 44]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.7} roughness={0.15} />
      </mesh>
      <mesh position={[0, 1.58, 0]} castShadow>
        <cylinderGeometry args={[0.68, 0.68, 0.16, 32]} />
        <meshStandardMaterial color="#9BA2AA" roughness={0.72} />
      </mesh>

      {/* Connected Rectangular Annex Wing (Left-Rear like ref_02) */}
      <mesh position={[-1.18, 0.56, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 0.88, 0.96]} />
        <meshStandardMaterial color="#C8CDD3" bumpMap={concreteBump} bumpScale={0.01} roughness={0.78} />
      </mesh>
      <mesh position={[-1.18, 0.56, 0.14]}>
        <planeGeometry args={[0.88, 0.65]} />
        <meshStandardMaterial map={gisTex} emissiveMap={gisTex} emissive="#FFFFFF" emissiveIntensity={0.22} roughness={0.15} />
      </mesh>
    </group>
  );
}

/**
 * 4. POLICE STATION PRECINCT (/station) — Civic Concrete & Navy Metal Precinct + Roll-Up Garage Bays + Fenced Motor Pool
 *    Matches ref_02 front-center & ref_05 3-story precinct!
 */
export function PolicePrecinctStation({
  position = [0, 0, 0],
  scale = 1,
  showCruisers = true,
  variant = 'compact',
  onClick,
}: {
  position?: [number, number, number];
  scale?: number;
  showCruisers?: boolean;
  variant?: 'compact' | 'precinct3';
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  const is3Story = variant === 'precinct3';
  const bodyH = is3Story ? 1.48 : 0.82;

  return (
    <group position={position} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Concrete Motor Pool Apron & Sidewalk */}
      <mesh position={[0, 0.04, 0.25]} receiveShadow>
        <boxGeometry args={[2.86, 0.08, 2.45]} />
        <meshStandardMaterial color="#A8AEB5" bumpMap={concreteBump} bumpScale={0.012} roughness={0.84} />
      </mesh>

      {/* Main Precast Concrete Station Shell (Open Front Glazing Revealing Interior Dispatch & DB!) */}
      <mesh position={[0, 0.08 + bodyH, -0.25]} castShadow receiveShadow>
        <boxGeometry args={[2.46, 0.07, 1.42]} />
        <meshStandardMaterial color="#DCDFE2" bumpMap={concreteBump} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.08 + bodyH / 2, -0.92]} castShadow receiveShadow>
        <boxGeometry args={[2.46, bodyH, 0.08]} />
        <meshStandardMaterial color="#DCDFE2" bumpMap={concreteBump} roughness={0.78} />
      </mesh>
      {[-1.19, 1.19].map((sx, i) => (
        <mesh key={i} position={[sx, 0.08 + bodyH / 2, -0.25]} castShadow>
          <boxGeometry args={[0.08, bodyH, 1.4]} />
          <meshStandardMaterial color="#DCDFE2" bumpMap={concreteBump} roughness={0.78} />
        </mesh>
      ))}
      {/* Station Interior: Duty Officers, Dual-Monitor PC, Laptop, Server & WAL Database */}
      <InteriorWorkstationDesk position={[-0.58, 0.08, -0.28]} scale={0.44} dualMonitor role="officer" />
      <InteriorWorkstationDesk position={[0.12, 0.08, -0.32]} scale={0.44} role="operator" />
      <DatabaseDrum3D position={[0.82, 0.08, -0.45]} scale={0.48} layers={3} color="#0F766E" ringColor="#A7F3D0" schemaVariant="sqlite_wal" />
      <SculptedPerson position={[0.45, 0.08, 0.15]} rotationY={-0.4} pose="standing" role="officer" scale={0.42} />
      {is3Story && (
        <group position={[0, 0.82, 0]}>
          <mesh position={[0, 0, -0.25]} receiveShadow>
            <boxGeometry args={[2.32, 0.05, 1.32]} />
            <meshStandardMaterial color="#D4D7DC" roughness={0.78} />
          </mesh>
          <ConferenceTableSet position={[-0.35, 0.03, -0.25]} scale={0.44} />
          <SculptedServerRack position={[0.78, 0.03, -0.5]} height={0.55} accentColor="#0284C7" />
        </group>
      )}
      {/* Clear Front Station Glazing */}
      <mesh position={[0, 0.08 + bodyH / 2, 0.45]}>
        <planeGeometry args={[2.32, bodyH - 0.04]} />
        <meshPhysicalMaterial color="#A8C8D8" roughness={0.08} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Dark Navy Metal Cladding Accent Parapet */}
      {is3Story ? (
        <mesh position={[0, 0.08 + bodyH + 0.02, 0.02]} castShadow>
          <boxGeometry args={[0.76, 0.12, 1.06]} />
          <meshStandardMaterial color="#2C3A4E" metalness={0.45} roughness={0.42} />
        </mesh>
      ) : (
        <mesh position={[0.62, 0.56, 0.28]} castShadow>
          <boxGeometry args={[1.22, 0.08, 0.72]} />
          <meshStandardMaterial color="#2C3A4E" metalness={0.42} roughness={0.46} />
        </mesh>
      )}

      {/* Ribbed Roll-Up Garage Bay Doors */}
      {(is3Story ? [0.55, 0.96] : [-0.72, -0.22]).map((gx, i) => (
        <group key={i} position={[gx, 0.32, 0.465]}>
          <mesh><boxGeometry args={[0.42, 0.46, 0.03]} /><meshStandardMaterial color="#181D24" roughness={0.6} /></mesh>
          {/* Partially open bay 0 shows interior */}
          <mesh position={[0, i === 0 ? 0.1 : 0, 0.015]}>
            <boxGeometry args={[0.38, i === 0 ? 0.24 : 0.42, 0.02]} />
            <meshStandardMaterial color="#8A929B" metalness={0.65} roughness={0.36} />
          </mesh>
        </group>
      ))}

      {/* Rooftop HVAC & Radio Antennas */}
      <RooftopHvacChiller position={[-0.55, 0.08 + bodyH + 0.06, -0.3]} />
      <RooftopHvacChiller position={[0.55, 0.08 + bodyH + 0.06, -0.3]} />
      <mesh position={[0, 0.08 + bodyH + 0.28, -0.5]} castShadow>
        <cylinderGeometry args={[0.015, 0.024, 0.56, 8]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.85} />
      </mesh>

      {/* Perimeter Motor Pool Security Posts */}
      {[-1.32, -0.65, 0.65, 1.32].map((fx, i) => (
        <mesh key={i} position={[fx, 0.2, 1.42]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.26, 8]} />
          <meshStandardMaterial color="#4B5563" metalness={0.7} />
        </mesh>
      ))}

      {showCruisers && (
        <>
          <SculptedEmergencyVehicle position={[-0.7, 0.08, 0.96]} rotationY={0.18} variant="police" scale={0.76} />
          <SculptedEmergencyVehicle position={[0.72, 0.08, 0.98]} rotationY={-0.32} variant="police" scale={0.76} />
        </>
      )}
    </group>
  );
}

/**
 * 5. CITIZEN URBAN BRICK CORNER BLOCK — 3-Story Terracotta Masonry + Storefront Awnings + Sidewalk + Traffic Signal
 *    Matches ref_02 right-side historic brick corner block!
 */
export function CitizenUrbanBlock({
  position = [0, 0, 0],
  scale = 1,
  onClick,
}: {
  position?: [number, number, number];
  scale?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const brickTex = React.useMemo(() => getBrickAlbedo(), []);
  const brickWinTex = React.useMemo(() => getBrickWindowsTexture(), []);
  const concreteBump = React.useMemo(() => getConcreteBump(), []);

  return (
    <group position={position} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Concrete Sidewalk Slab */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[2.65, 0.08, 2.25]} />
        <meshStandardMaterial color="#C5C8CD" bumpMap={concreteBump} bumpScale={0.01} roughness={0.84} />
      </mesh>

      {/* Main 3-Story Terracotta Brick Building (Open Cutaway Front Revealing Citizens + Laptops!) */}
      <mesh position={[-0.25, 0.68, -0.78]} castShadow receiveShadow>
        <boxGeometry args={[1.82, 1.2, 0.12]} />
        <meshStandardMaterial map={brickTex} roughness={0.86} metalness={0.04} />
      </mesh>
      {[-1.12, 0.62].map((bx, i) => (
        <mesh key={i} position={[bx, 0.68, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[0.12, 1.2, 1.32]} />
          <meshStandardMaterial map={brickTex} roughness={0.86} metalness={0.04} />
        </mesh>
      ))}
      <mesh position={[-0.25, 0.64, -0.18]} receiveShadow>
        <boxGeometry args={[1.72, 0.05, 1.2]} />
        <meshStandardMaterial color="#D6CFC2" roughness={0.8} />
      </mesh>
      {/* Ground Floor Citizen Room + Upper Floor Room */}
      <InteriorWorkstationDesk position={[-0.58, 0.08, -0.08]} scale={0.42} role="citizen" />
      <SculptedPerson position={[0.12, 0.08, 0.12]} rotationY={-0.3} pose="standing" role="citizen" scale={0.42} />
      <InteriorWorkstationDesk position={[-0.25, 0.67, -0.15]} scale={0.42} dualMonitor role="citizen" />
      <mesh position={[0.35, 0.56, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.96, 1.1]} />
        <meshStandardMaterial map={brickTex} roughness={0.86} metalness={0.04} />
      </mesh>

      {/* Stone Parapet Coping & Beltcourse Trim */}
      <mesh position={[-0.25, 1.3, -0.18]} castShadow><boxGeometry args={[1.88, 0.06, 1.38]} /><meshStandardMaterial color="#9C978E" roughness={0.8} /></mesh>
      <mesh position={[0.35, 1.06, 0.15]} castShadow><boxGeometry args={[0.98, 0.05, 1.16]} /><meshStandardMaterial color="#9C978E" roughness={0.8} /></mesh>

      {/* Clear Front Storefront & Apartment Glazing */}
      <mesh position={[-0.25, 0.68, 0.47]}>
        <planeGeometry args={[1.64, 1.12]} />
        <meshPhysicalMaterial color="#B9D0DC" roughness={0.08} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.35, 0.66, 0.705]}>
        <planeGeometry args={[0.72, 0.58]} />
        <meshStandardMaterial map={brickWinTex} emissiveMap={brickWinTex} emissive="#FFE3B3" emissiveIntensity={0.28} roughness={0.2} />
      </mesh>

      {/* Storefront Fabric Awnings */}
      <mesh position={[-0.48, 0.34, 0.56]} rotation={[0.42, 0, 0]} castShadow>
        <boxGeometry args={[0.72, 0.04, 0.24]} />
        <meshStandardMaterial color="#7B2D26" roughness={0.85} />
      </mesh>
      <mesh position={[0.35, 0.34, 0.78]} rotation={[0.42, 0, 0]} castShadow>
        <boxGeometry args={[0.68, 0.04, 0.24]} />
        <meshStandardMaterial color="#2C3E50" roughness={0.85} />
      </mesh>

      <RooftopHvacChiller position={[-0.45, 1.38, -0.25]} />
      <CurvedStreetLamp position={[0.98, 0.08, -0.82]} rotationY={Math.PI / 2} height={1.25} />
      <TrafficSignalGantry position={[0.96, 0.08, 0.85]} rotationY={-Math.PI / 2} />
      <RealisticTree position={[-1.08, 0.08, 0.82]} scale={0.78} variant="lush" />
    </group>
  );
}

/**
 * 6. GLASS DATA CENTER SERVER PAVILION (Matches ref_02 far-left transparent glass pavilion!)
 */
export function GlassServerPavilion({
  position = [0, 0, 0],
  scale = 1,
  onClick,
}: {
  position?: [number, number, number];
  scale?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const concreteBump = React.useMemo(() => getConcreteBump(), []);
  return (
    <group position={position} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Concrete Slab */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[2.55, 0.1, 1.85]} />
        <meshStandardMaterial color="#B8BDC4" bumpMap={concreteBump} bumpScale={0.01} roughness={0.8} />
      </mesh>
      {/* 2 Rows of Internal Server Racks + Postgres Schema Vault + Systems Engineer w/ Laptop */}
      {[-0.72, 0.72].map((rx, i) => (
        <React.Fragment key={i}>
          <SculptedServerRack position={[rx, 0.1, -0.38]} height={1.05} accentColor="#10B981" />
          <SculptedServerRack position={[rx, 0.1, 0.38]} height={1.05} accentColor="#38BDF8" />
        </React.Fragment>
      ))}
      <DatabaseDrum3D position={[0, 0.1, -0.22]} scale={0.78} layers={4} color="#0369A1" ringColor="#93C5FD" schemaVariant="postgres" />
      <group position={[0, 0.1, 0.38]}>
        <ChamferedBox args={[0.48, 0.42, 0.3]} position={[0, 0.21, 0]} color="#334155" bevel={0.01} metalness={0.6} />
        <LaptopUnit position={[0, 0.42, 0]} scale={0.85} />
        <SculptedPerson position={[0.34, 0, 0.18]} rotationY={-0.65} pose="standing" role="operator" scale={0.44} />
      </group>
      {/* Steel Structural Frame + Transparent Glass Envelope */}
      <mesh position={[0, 0.72, 0]}>
        <boxGeometry args={[2.42, 1.24, 1.72]} />
        <meshPhysicalMaterial color="#B5D3DE" roughness={0.05} metalness={0.18} clearcoat={1} transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {[-1.21, -0.4, 0.4, 1.21].map((mx, i) => (
        <React.Fragment key={i}>
          <mesh position={[mx, 0.72, 0.86]}><boxGeometry args={[0.04, 1.26, 0.04]} /><meshStandardMaterial color="#4B5563" metalness={0.8} /></mesh>
          <mesh position={[mx, 0.72, -0.86]}><boxGeometry args={[0.04, 1.26, 0.04]} /><meshStandardMaterial color="#4B5563" metalness={0.8} /></mesh>
          <mesh position={[mx, 1.35, 0]}><boxGeometry args={[0.04, 0.04, 1.74]} /><meshStandardMaterial color="#4B5563" metalness={0.8} /></mesh>
        </React.Fragment>
      ))}
      <mesh position={[0, 1.35, 0.86]}><boxGeometry args={[2.44, 0.045, 0.045]} /><meshStandardMaterial color="#4B5563" metalness={0.8} /></mesh>
      <mesh position={[0, 1.35, -0.86]}><boxGeometry args={[2.44, 0.045, 0.045]} /><meshStandardMaterial color="#4B5563" metalness={0.8} /></mesh>
    </group>
  );
}

/**
 * 7. DISPATCH ENGINE HARDWARE APPLIANCE (Matches ref_05 right side: Twin Dark Server Racks + Angled GIS Screen)
 */
export function DispatchEngineAppliance({
  position = [0, 0, 0],
  onClick,
}: {
  position?: [number, number, number];
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const gisTex = React.useMemo(() => getGisMapTexture(), []);
  return (
    <group position={position} onClick={onClick as unknown as (e: unknown) => void}>
      <ChamferedBox args={[2.5, 0.16, 3.2]} position={[0, 0.08, 0]} color="#D0D4D9" bevel={0.014} roughness={0.75} metalness={0.12} />
      <SculptedServerRack position={[-0.48, 0.16, -0.58]} height={1.85} accentColor="#F59E0B" />
      <SculptedServerRack position={[0.62, 0.16, -0.58]} height={1.85} accentColor="#38BDF8" />
      {/* Angled Frameless GIS Dispatch Display on Machined Aluminum Stand */}
      <group position={[0.1, 1.35, 0.92]} rotation={[0.16, -0.35, 0]}>
        <ChamferedBox args={[1.92, 1.12, 0.05]} color="#1B2028" bevel={0.01} metalness={0.7} roughness={0.28} />
        <TexturedScreen size={[1.82, 1.02]} position={[0, 0, 0.028]} texture={gisTex} emissiveIntensity={0.68} />
      </group>
      <mesh position={[0.1, 0.52, 0.92]} castShadow>
        <cylinderGeometry args={[0.04, 0.055, 0.72, 12]} />
        <meshStandardMaterial color="#8A929B" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}
