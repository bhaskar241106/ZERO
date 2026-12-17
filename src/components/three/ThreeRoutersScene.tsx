import * as React from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import {
  CalloutPin,
  ChamferedBox,
  ConduitCurve,
  ExplodableGroup,
  ExtrudedHeatsink,
  IcChip,
  PcbViaArray,
  RfShieldCan,
  Rj45Port,
  SmdPassive,
  ToroidCoil,
} from './CadPrimitives';
import { CadViewportCanvas, CameraRig, SceneToolbar, SpecOverlayCard, useCinematicFocus, type CameraPreset, type FocusWaypoint } from './SceneShell';
import { useTheme } from '../../theme';
import { getBrushedMetalBump, getPolymerStippleBump } from './PbrMaterialMaps';
import { getPcbSilkscreenTexture } from './ProceduralTextures';

export interface RouterPartSpec {
  id: string;
  code: string;
  name: string;
  summary: string;
  spec: string;
  caveat: string;
}

export const THREE_ROUTER_SPECS: RouterPartSpec[] = [
  {
    id: 'tplink',
    code: 'RTR-01',
    name: 'TP-Link Archer AX55 // AX3000 Dual-Band Wi-Fi 6',
    summary: 'Low-profile matte polymer chassis with diagonal louvered cooling vents, twin glossy piano-black diagonal wing plates & 4× rear blade antennas.',
    spec: '1× GbE WAN + 4× GbE LAN + USB 3.0 · 4× Rear Articulated Blade Antennas',
    caveat: 'Studio 3D hardware model matching Archer AX55 industrial design.',
  },
  {
    id: 'dlink',
    code: 'RTR-02',
    name: 'D-Link DIR-825 EXO // AC1200 Dual-Band Router',
    summary: 'Slate-grey trapezoidal housing with recessed teal cooling louver wings, burnt-orange accent trim & 4× tapered omni antennas.',
    spec: '1× GbE WAN + 4× GbE LAN + USB 2.0 + Side WPS · 4× High-Gain Omni Antennas',
    caveat: 'Studio 3D hardware model matching DIR-825 EXO color & louver geometry.',
  },
  {
    id: 'netgear',
    code: 'RTR-03',
    name: 'NETGEAR Nighthawk R7000 // AC1900 Stealth Relay',
    summary: 'Faceted diamond-cut stealth top cover above an open green FR4 mainboard, dual copper heatsinks, silver RF shield cans, front USB 3.0 & 3× paddle antennas.',
    spec: 'Yellow WAN + 4× GbE LAN + Front USB 3.0 · 3× Gold RP-SMA Paddle Antennas',
    caveat: 'Click EXPLODE to toggle the floating stealth cowl and inspect full internals.',
  },
  {
    id: 'pcb',
    code: 'INT-01',
    name: 'Populated Multi-Layer FR4 Mainboard PCB',
    summary: 'SoC BGA, DDR3 SDRAM, SPI NOR Flash, crystal oscillator cans, gold-plated copper trace buses & brass M3 standoffs.',
    spec: '4-Layer FR4 · Gold Annular Mounting Pads · 0805 SMD Array',
    caveat: 'Click EXPLODE to inspect internal PCB, copper heatsinks, and RF shields.',
  },
  {
    id: 'rf-emi',
    code: 'INT-02',
    name: 'RF EMI Shield Cans, Coax & Copper Heatsink Stack',
    summary: 'Perforated nickel EMI shields, U.FL-to-RP-SMA coax pigtails, and copper-anodized thermal dissipation fins.',
    spec: '2.4 GHz / 5 GHz Dual-Chain Front-End Isolation',
    caveat: 'Matches thermal & RF shielding assembly in reference studio render.',
  },
  {
    id: 'magnetics',
    code: 'INT-03',
    name: 'RJ45 Port Bank, Pulse Magnetics & VRM Stage',
    summary: '5× Ethernet isolation transformers, gold-spring RJ45 jacks, copper-wound toroidal chokes, and solid polymer capacitors.',
    spec: '12V DC Buck VRM · Ferrite Inductors · WAN/LAN Isolation',
    caveat: 'Supports HERO Receiver / Backend dual-path network redundancy.',
  },
];

function CoaxCable({
  from,
  to,
  color = '#22262E',
}: {
  from: [number, number, number];
  to: [number, number, number];
  color?: string;
}) {
  const geo = React.useMemo(() => {
    const mid1: [number, number, number] = [from[0], from[1] + 0.05, (from[2] + to[2]) * 0.5];
    const mid2: [number, number, number] = [to[0], to[1] + 0.03, to[2] * 0.85];
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...from),
      new THREE.Vector3(...mid1),
      new THREE.Vector3(...mid2),
      new THREE.Vector3(...to),
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.01, 6, false);
  }, [from, to]);

  React.useEffect(() => () => geo.dispose(), [geo]);

  return (
    <group>
      <mesh geometry={geo}><meshStandardMaterial color={color} roughness={0.45} /></mesh>
      <mesh position={from}>
        <cylinderGeometry args={[0.022, 0.022, 0.018, 10]} />
        <meshStandardMaterial color="#D4A037" roughness={0.22} metalness={0.92} />
      </mesh>
    </group>
  );
}

/** Custom Beveled Polygon Extrusion helper */
function ExtrudedPolygonShell({
  points,
  height,
  bevel = 0.03,
  position = [0, 0, 0],
  color,
  roughness = 0.34,
  metalness = 0.28,
  bumpMap,
  bumpScale = 0.005,
}: {
  points: Array<[number, number]>;
  height: number;
  bevel?: number;
  position?: [number, number, number];
  color: string;
  roughness?: number;
  metalness?: number;
  bumpMap?: THREE.Texture;
  bumpScale?: number;
}) {
  const geo = React.useMemo(() => {
    const shape = new THREE.Shape();
    points.forEach(([x, y], idx) => {
      if (idx === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.closePath();

    const g = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.02, height - bevel * 2),
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
    });
    g.rotateX(-Math.PI / 2);
    g.center();
    return g;
  }, [points, height, bevel]);

  React.useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} position={position} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        bumpMap={bumpMap}
        bumpScale={bumpScale}
        roughness={roughness}
        metalness={metalness}
        envMapIntensity={1.35}
      />
    </mesh>
  );
}

function UltraDetailedRouterInternals({
  pcbSize = [2.44, 0.045, 1.48],
  pcbColor = '#1E6B3A',
  heatsinkColor = '#C76D45',
  wanColor = '#D4A037',
  exploded,
  onSelect,
}: {
  pcbSize?: [number, number, number];
  pcbColor?: string;
  heatsinkColor?: string;
  wanColor?: string;
  exploded: boolean;
  onSelect: (id: string) => void;
}) {
  const expShieldY = exploded ? 0.42 : 0;
  const expSinkY = exploded ? 0.78 : 0;
  const [pw, ph, pd] = pcbSize;
  const pcbTex = React.useMemo(() => getPcbSilkscreenTexture(pcbColor), [pcbColor]);

  return (
    <group>
      {/* Brass M3 Standoffs */}
      {[
        [-pw * 0.45, 0.09, -pd * 0.44],
        [pw * 0.45, 0.09, -pd * 0.44],
        [-pw * 0.45, 0.09, pd * 0.44],
        [pw * 0.45, 0.09, pd * 0.44],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <cylinderGeometry args={[0.032, 0.032, 0.08, 6]} />
          <meshStandardMaterial color="#D4A037" roughness={0.22} metalness={0.88} />
        </mesh>
      ))}

      {/* Main FR4 PCB */}
      <group
        position={[0, 0.145, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('pcb');
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={pcbSize} />
          <meshStandardMaterial color={pcbColor} roughness={0.34} metalness={0.22} />
        </mesh>
        {/* Ultra-Crisp 1024px Silkscreen & Copper Serpentine Trace Layer */}
        <mesh position={[0, ph * 0.5 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[pw * 0.98, pd * 0.98]} />
          <meshStandardMaterial map={pcbTex} roughness={0.28} metalness={0.24} />
        </mesh>
        {/* Micro 0402 SMD Array + Gold Test Pads around SoC */}
        {[-0.58, -0.5, -0.42, -0.34, -0.26, -0.18].map((sx, si) => (
          <SmdPassive key={`usmd-${si}`} position={[sx, 0.03, 0.34]} scale={0.55} bodyColor={si % 2 === 0 ? '#1E293B' : '#B4763E'} />
        ))}

        {[
          [[-0.45, 0.024, 0.15], [-0.45, 0.024, -0.52]],
          [[-0.39, 0.024, 0.15], [-0.39, 0.024, -0.52]],
          [[0.12, 0.024, 0.18], [0.75, 0.024, 0.18]],
          [[0.12, 0.024, 0.24], [0.75, 0.024, 0.24]],
          [[-0.78, 0.024, -0.15], [-0.15, 0.024, -0.15]],
        ].map((pair, idx) => (
          <Line key={idx} points={pair as [[number, number, number], [number, number, number]]} color="#D4A037" lineWidth={1.3} />
        ))}

        {/* Black Central Structural Rib Bar (Matches ref_01 open Nighthawk PCB) */}
        <mesh position={[0, 0.045, 0]} castShadow>
          <boxGeometry args={[0.14, 0.055, pd * 0.94]} />
          <meshStandardMaterial color="#1B1F26" roughness={0.42} metalness={0.3} />
        </mesh>

        <IcChip position={[-0.32, 0.048, 0.04]} size={[0.42, 0.042, 0.42]} pinsPerSide={8} chipColor="#181C22" />
        <IcChip position={[0.46, 0.045, 0.12]} size={[0.28, 0.038, 0.2]} pinsPerSide={5} chipColor="#12161C" />
        <IcChip position={[0.46, 0.045, -0.22]} size={[0.22, 0.035, 0.16]} pinsPerSide={4} chipColor="#262C36" />

        {/* Crystal Can */}
        <mesh position={[-0.72, 0.045, 0.08]}>
          <boxGeometry args={[0.14, 0.04, 0.08]} />
          <meshStandardMaterial color="#D8DEE6" roughness={0.2} metalness={0.92} />
        </mesh>

        {/* Rear RJ45 Port Bank + Pulse Magnetics */}
        <group onClick={(e) => { e.stopPropagation(); onSelect('magnetics'); }}>
          {[-0.78, -0.44, -0.1, 0.24, 0.58].map((px, i) => (
            <mesh key={i} position={[px, 0.06, -pd * 0.26]}>
              <boxGeometry args={[0.19, 0.075, 0.14]} />
              <meshStandardMaterial color="#1A1E24" roughness={0.48} />
            </mesh>
          ))}
          <Rj45Port position={[-0.78, 0.12, -pd * 0.44]} accentColor={wanColor} />
          <Rj45Port position={[-0.44, 0.12, -pd * 0.44]} accentColor="#B8BDC4" />
          <Rj45Port position={[-0.1, 0.12, -pd * 0.44]} accentColor="#B8BDC4" />
          <Rj45Port position={[0.24, 0.12, -pd * 0.44]} accentColor="#B8BDC4" />
          <Rj45Port position={[0.58, 0.12, -pd * 0.44]} accentColor="#B8BDC4" />
          <mesh position={[0.88, 0.095, -pd * 0.44]}>
            <boxGeometry args={[0.17, 0.13, 0.2]} />
            <meshStandardMaterial color="#0284C7" roughness={0.25} metalness={0.7} />
          </mesh>
        </group>

        <group onClick={(e) => { e.stopPropagation(); onSelect('magnetics'); }}>
          <ToroidCoil position={[-0.92, 0.075, -0.14]} radius={0.075} />
          <ToroidCoil position={[-0.92, 0.075, 0.08]} radius={0.075} />
          {[
            [-0.72, 0.08, -0.2],
            [-0.72, 0.08, 0.28],
            [-0.54, 0.08, 0.36],
            [0.86, 0.08, 0.32],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos as [number, number, number]}>
              <cylinderGeometry args={[0.045, 0.045, 0.12, 14]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#1E3A5F' : '#181C22'} roughness={0.28} metalness={0.75} />
            </mesh>
          ))}
          {[
            [-0.48, 0.04, 0.3],
            [-0.36, 0.04, 0.3],
            [0.05, 0.04, 0.34],
            [0.64, 0.04, 0.32],
            [0.74, 0.04, -0.1],
            [0.74, 0.04, 0.04],
          ].map((pos, idx) => (
            <SmdPassive key={idx} position={pos as [number, number, number]} bodyColor={idx % 2 === 0 ? '#1E293B' : '#B87333'} />
          ))}
          <PcbViaArray
            points={[
              [-0.45, -0.52], [-0.39, -0.52], [-0.45, 0.15], [-0.39, 0.15],
              [0.12, 0.18], [0.75, 0.18], [0.12, 0.24], [0.75, 0.24],
            ]}
          />
        </group>

        <CoaxCable from={[0.15, 0.05, 0.38]} to={[-1.02, 0.12, -pd * 0.45]} />
        <CoaxCable from={[0.62, 0.05, 0.22]} to={[0.35, 0.12, -pd * 0.45]} />
        <CoaxCable from={[-0.62, 0.05, 0.22]} to={[1.02, 0.12, -pd * 0.45]} />
      </group>

      {/* RF Shield Cans */}
      <ExplodableGroup offset={[0, expShieldY, 0]}>
        <group onClick={(e) => { e.stopPropagation(); onSelect('rf-emi'); }}>
          <RfShieldCan position={[-0.62, 0.23, -0.15]} size={[0.58, 0.085, 0.52]} color="#C5CBD3" />
          <RfShieldCan position={[0.56, 0.23, 0.05]} size={[0.46, 0.08, 0.56]} color="#B0B7C0" />
        </group>
      </ExplodableGroup>

      {/* Dual Copper-Anodized Extruded Heatsinks (Matches ref_01 right Nighthawk PCB) */}
      <ExplodableGroup offset={[0, expSinkY, 0]}>
        <group onClick={(e) => { e.stopPropagation(); onSelect('rf-emi'); }}>
          <ExtrudedHeatsink position={[-0.36, 0.23, 0.08]} size={[0.56, 0.075, 0.48]} fins={9} color={heatsinkColor} />
          <ExtrudedHeatsink position={[0.46, 0.22, 0.18]} size={[0.44, 0.065, 0.38]} fins={7} color={heatsinkColor} />
        </group>
      </ExplodableGroup>
    </group>
  );
}

/**
 * 1. TP-Link Archer AX55 (Matches ref_01 left: Matte black diagonal vents + twin glossy wing plates + 4 blade antennas)
 */
function TpLinkRouter({
  position,
  exploded,
  onSelect,
}: {
  position: [number, number, number];
  exploded: boolean;
  onSelect: (id: string) => void;
}) {
  const stipple = React.useMemo(() => getPolymerStippleBump(), []);
  const shellY = exploded ? 1.55 : 0;
  const antOut = exploded ? 0.3 : 0;

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onSelect('tplink'); }}>
      {/* Low-profile Bottom Chassis */}
      <ChamferedBox args={[2.84, 0.1, 1.6]} position={[0, 0.05, 0]} color="#171A1F" bevel={0.018} bumpMap={stipple} bumpScale={0.004} roughness={0.62} metalness={0.15} />
      <UltraDetailedRouterInternals
        pcbSize={[2.52, 0.045, 1.38]}
        pcbColor="#1E6B3A"
        heatsinkColor="#B8C0C8"
        wanColor="#0284C7"
        exploded={exploded}
        onSelect={onSelect}
      />

      {/* Top Archer AX55 Shell */}
      <ExplodableGroup offset={[0, shellY, 0]}>
        <ChamferedBox
          args={[2.82, 0.16, 1.58]}
          position={[0, 0.22, 0]}
          color="#202329"
          bevel={0.025}
          bumpMap={stipple}
          bumpScale={0.004}
          roughness={0.55}
          metalness={0.18}
        />
        {/* Twin Glossy Piano-Black Wing Plates */}
        <mesh position={[-0.64, 0.33, 0.22]} rotation={[0.02, 0.16, -0.04]} castShadow>
          <boxGeometry args={[1.02, 0.026, 0.64]} />
          <meshPhysicalMaterial color="#101216" roughness={0.08} metalness={0.25} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.9} />
        </mesh>
        <mesh position={[0.64, 0.33, 0.22]} rotation={[0.02, -0.16, 0.04]} castShadow>
          <boxGeometry args={[1.02, 0.026, 0.64]} />
          <meshPhysicalMaterial color="#101216" roughness={0.08} metalness={0.25} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.9} />
        </mesh>
        {/* Diagonal Louvered Cooling Rib Slats */}
        {[-1.08, -0.94, -0.8, -0.66, -0.52, -0.38].map((lx, i) => (
          <React.Fragment key={i}>
            <mesh position={[lx, 0.308, -0.28]} rotation={[0, -0.42, 0]}><boxGeometry args={[0.042, 0.018, 0.64]} /><meshStandardMaterial color="#15181D" roughness={0.65} /></mesh>
            <mesh position={[-lx, 0.308, -0.28]} rotation={[0, 0.42, 0]}><boxGeometry args={[0.042, 0.018, 0.64]} /><meshStandardMaterial color="#15181D" roughness={0.65} /></mesh>
          </React.Fragment>
        ))}
        {/* Front 6-LED Status Array */}
        {[-0.45, -0.27, -0.09, 0.09, 0.27, 0.45].map((lx, i) => (
          <mesh key={i} position={[lx, 0.22, 0.79]}>
            <boxGeometry args={[0.06, 0.015, 0.018]} />
            <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={0.85} />
          </mesh>
        ))}
      </ExplodableGroup>

      {/* 4x Rear Rectangular Flat-Blade Antennas */}
      <ExplodableGroup offset={[0, exploded ? 0.5 : 0, -antOut]}>
        {[-1.08, -0.38, 0.38, 1.08].map((ax, idx) => (
          <group key={idx} position={[ax, 0.18, -0.82]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.036, 0.036, 0.12, 12]} />
              <meshStandardMaterial color="#272B33" roughness={0.48} />
            </mesh>
            <ChamferedBox
              args={[0.12, 1.28, 0.048]}
              position={[0, 0.66, -0.05]}
              rotation={[-0.08, 0, 0]}
              color="#22262E"
              bevel={0.008}
              roughness={0.42}
              metalness={0.22}
            />
          </group>
        ))}
      </ExplodableGroup>
    </group>
  );
}

/**
 * 2. D-Link DIR-825 EXO (Matches ref_01 center: Matte slate-grey + teal side vents + burnt-orange trim!)
 */
function DLinkRouter({
  position,
  exploded,
  onSelect,
}: {
  position: [number, number, number];
  exploded: boolean;
  onSelect: (id: string) => void;
}) {
  const stipple = React.useMemo(() => getPolymerStippleBump(), []);
  const shellY = exploded ? 1.55 : 0;
  const antOut = exploded ? 0.3 : 0;

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onSelect('dlink'); }}>
      <ExtrudedPolygonShell
        points={[[-1.36, -0.84], [1.36, -0.84], [1.14, 0.84], [-1.14, 0.84]]}
        height={0.11}
        bevel={0.018}
        position={[0, 0.055, 0]}
        color="#2A343E"
        bumpMap={stipple}
        roughness={0.58}
        metalness={0.15}
      />

      <UltraDetailedRouterInternals
        pcbSize={[2.22, 0.045, 1.44]}
        pcbColor="#1E6B3A"
        heatsinkColor="#7D8690"
        wanColor="#D96B2B"
        exploded={exploded}
        onSelect={onSelect}
      />

      <ExplodableGroup offset={[0, shellY, 0]}>
        <ExtrudedPolygonShell
          points={[[-1.34, -0.82], [1.34, -0.82], [1.12, 0.82], [-1.12, 0.82]]}
          height={0.2}
          bevel={0.028}
          position={[0, 0.23, 0]}
          color="#465460"
          bumpMap={stipple}
          roughness={0.52}
          metalness={0.2}
        />
        {/* Recessed Teal Angled Vent Louvers (Signature ref_01 center!) */}
        {[-0.84, -0.74, -0.64, -0.54].map((vx, i) => (
          <React.Fragment key={i}>
            <mesh position={[vx, 0.335, -0.05]} rotation={[0, -0.18, 0]}><boxGeometry args={[0.044, 0.018, 0.96]} /><meshStandardMaterial color="#1F7E8D" roughness={0.38} /></mesh>
            <mesh position={[-vx, 0.335, -0.05]} rotation={[0, 0.18, 0]}><boxGeometry args={[0.044, 0.018, 0.96]} /><meshStandardMaterial color="#1F7E8D" roughness={0.38} /></mesh>
          </React.Fragment>
        ))}
        {/* Signature Burnt-Orange Accent Trim Lines */}
        <mesh position={[0, 0.335, 0.72]}><boxGeometry args={[1.98, 0.022, 0.03]} /><meshStandardMaterial color="#D96B2B" roughness={0.35} /></mesh>
        <mesh position={[-0.72, 0.335, 0.06]} rotation={[0, -0.4, 0]}><boxGeometry args={[0.026, 0.022, 1.02]} /><meshStandardMaterial color="#D96B2B" roughness={0.35} /></mesh>
        <mesh position={[0.72, 0.335, 0.06]} rotation={[0, 0.4, 0]}><boxGeometry args={[0.026, 0.022, 1.02]} /><meshStandardMaterial color="#D96B2B" roughness={0.35} /></mesh>
        <mesh position={[0, 0.22, 0.82]}><boxGeometry args={[1.95, 0.022, 0.025]} /><meshStandardMaterial color="#D96B2B" roughness={0.35} /></mesh>

        {/* Subtle White Front LED Indicators */}
        {[-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6].map((lx, i) => (
          <mesh key={i} position={[lx, 0.27, 0.8]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#E2E8F0" emissive="#E2E8F0" emissiveIntensity={0.85} />
          </mesh>
        ))}
      </ExplodableGroup>

      {/* 4x Tapered Slate Cylindrical Omni Antennas */}
      <ExplodableGroup offset={[0, exploded ? 0.5 : 0, -antOut]}>
        {[-1.08, -0.38, 0.38, 1.08].map((ax, idx) => (
          <group key={idx} position={[ax, 0.2, -0.88]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.1, 12]} />
              <meshStandardMaterial color="#37444F" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.72, -0.04]} rotation={[-0.06, 0, 0]} castShadow>
              <cylinderGeometry args={[0.026, 0.05, 1.4, 16]} />
              <meshStandardMaterial color="#3E4C58" roughness={0.42} metalness={0.22} />
            </mesh>
          </group>
        ))}
      </ExplodableGroup>
    </group>
  );
}

/**
 * 3. NETGEAR Nighthawk R7000 (Matches ref_01 right: Hovering faceted diamond top shell + exposed green PCB & copper heatsinks!)
 */
function NetgearRouter({
  position,
  exploded,
  onSelect,
}: {
  position: [number, number, number];
  exploded: boolean;
  onSelect: (id: string) => void;
}) {
  const stipple = React.useMemo(() => getPolymerStippleBump(), []);
  // Even when assembled on Slide 01, ref_01 shows Nighthawk top slightly lifted (0.72) or higher when exploded (1.42)!
  const shellY = exploded ? 1.55 : 0.78;
  const antOut = exploded ? 0.28 : 0;

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onSelect('netgear'); }}>
      {/* Stealth Pentagonal Lower Tub */}
      <ExtrudedPolygonShell
        points={[[-1.54, -0.88], [1.54, -0.88], [1.36, 0.48], [0.92, 0.94], [-0.92, 0.94], [-1.36, 0.48]]}
        height={0.14}
        bevel={0.025}
        position={[0, 0.07, 0]}
        color="#1A1D23"
        bumpMap={stipple}
        roughness={0.55}
        metalness={0.22}
      />
      {/* Front Blue USB 3.0 Port */}
      <mesh position={[-0.65, 0.08, 0.94]}>
        <boxGeometry args={[0.16, 0.06, 0.03]} />
        <meshStandardMaterial color="#0284C7" roughness={0.25} />
      </mesh>

      <UltraDetailedRouterInternals
        pcbSize={[2.42, 0.045, 1.5]}
        pcbColor="#1F6F3D"
        heatsinkColor="#C76D45"
        wanColor="#D4A037"
        exploded={exploded}
        onSelect={onSelect}
      />

      {/* Diamond-Faceted Stealth Top Cowl */}
      <ExplodableGroup offset={[0, shellY, 0]}>
        <ExtrudedPolygonShell
          points={[[-1.52, -0.86], [1.52, -0.86], [1.34, 0.46], [0.9, 0.92], [-0.9, 0.92], [-1.34, 0.46]]}
          height={0.16}
          bevel={0.035}
          position={[0, 0.25, 0]}
          color="#262A31"
          bumpMap={stipple}
          roughness={0.38}
          metalness={0.32}
        />
        {/* Twin Angled Stealth Wing Cowl Plates */}
        <mesh position={[-0.7, 0.36, -0.02]} rotation={[0.04, 0, 0.1]} castShadow>
          <boxGeometry args={[1.18, 0.06, 1.52]} />
          <meshStandardMaterial color="#2D323A" roughness={0.34} metalness={0.36} />
        </mesh>
        <mesh position={[0.7, 0.36, -0.02]} rotation={[0.04, 0, -0.1]} castShadow>
          <boxGeometry args={[1.18, 0.06, 1.52]} />
          <meshStandardMaterial color="#2D323A" roughness={0.34} metalness={0.36} />
        </mesh>
        {/* Center Spine + 8 White LED Pips */}
        <ChamferedBox args={[0.34, 0.08, 1.62]} position={[0, 0.4, 0.02]} color="#20242B" bevel={0.014} roughness={0.32} />
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[0, 0.445, -0.35 + i * 0.1]}>
            <boxGeometry args={[0.05, 0.014, 0.03]} />
            <meshStandardMaterial color="#F8FAFC" emissive="#F8FAFC" emissiveIntensity={0.9} />
          </mesh>
        ))}
      </ExplodableGroup>

      {/* 3x Faceted Paddle Antennas on Gold RP-SMA Collars */}
      <ExplodableGroup offset={[0, exploded ? 0.48 : 0, -antOut]}>
        {[-1.06, 0, 1.06].map((ax, idx) => (
          <group key={idx} position={[ax, 0.2, -0.94]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.12, 14]} />
              <meshStandardMaterial color="#D4A037" metalness={0.92} roughness={0.18} />
            </mesh>
            <ExtrudedPolygonShell
              points={[[-0.08, -0.02], [0.08, -0.02], [0.05, 1.38], [-0.04, 1.44]]}
              height={0.048}
              bevel={0.008}
              position={[0, 0.72, -0.05]}
              color="#22262E"
              roughness={0.38}
              metalness={0.28}
            />
          </group>
        ))}
      </ExplodableGroup>
    </group>
  );
}

const ROUTER_WAYPOINTS: Array<FocusWaypoint<string>> = [
  { id: 'tplink', position: [-3.7, 2.05, 4.15], target: [-3.7, 0.38, 0] },
  { id: 'dlink', position: [0.3, 2.05, 4.15], target: [0, 0.38, 0] },
  { id: 'netgear', position: [3.7, 2.15, 4.15], target: [3.7, 0.45, 0] },
  { id: 'pcb', position: [3.15, 1.55, 2.45], target: [3.7, 0.25, 0] },
  { id: 'rf-emi', position: [4.65, 1.45, 2.3], target: [3.7, 0.35, 0] },
  { id: 'magnetics', position: [2.85, 1.25, -2.55], target: [3.7, 0.25, -0.5] },
];

export function ThreeRoutersScene({
  initialExploded = false,
  initialShowPins = true,
  captureMode = false,
  externalSelectedId,
  onSelectPart,
}: {
  initialExploded?: boolean;
  initialShowPins?: boolean;
  captureMode?: boolean;
  externalSelectedId?: string;
  onSelectPart?: (id: string) => void;
}) {
  const { tokens } = useTheme();
  const [preset, setPreset] = React.useState<CameraPreset>('ISOMETRIC');
  const [presetTrigger, setPresetTrigger] = React.useState(0);
  const [exploded, setExploded] = React.useState(initialExploded);
  const [showPins, setShowPins] = React.useState(initialShowPins);
  const [showGrid, setShowGrid] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(false);

  const {
    selectedId,
    setSelectedId,
    focused,
    cinematicTour,
    focusView,
    focusTrigger,
    resetToOverview,
    toggleCinematicTour,
    handleUserInteract,
  } = useCinematicFocus(ROUTER_WAYPOINTS, 'netgear', {
    externalId: externalSelectedId,
    onExternalSelect: onSelectPart,
  });

  const selectedSpec = THREE_ROUTER_SPECS.find((s) => s.id === selectedId) || THREE_ROUTER_SPECS[0];

  return (
    <div
      className="relative w-full h-full flex flex-col border"
      style={{ backgroundColor: tokens.canvasBg, borderColor: tokens.border }}
    >
      <SceneToolbar
        preset={preset}
        onPreset={(p) => { setPreset(p); setPresetTrigger((n) => n + 1); }}
        showLabels={showPins}
        onToggleLabels={() => setShowPins((v) => !v)}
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
        badge="STUDIO HARDWARE · TP-LINK · D-LINK · NETGEAR"
      />

      <div className="relative flex-1 min-h-0">
        <CadViewportCanvas cameraPosition={[0, 4.4, 12.6]} fov={32} gridSize={32} studioTone="dark" studioFloorColor="#191B1F" showGrid={showGrid}>
          <CameraRig
            preset={preset}
            presetTrigger={presetTrigger}
            isoPosition={[0, 4.4, 12.6]}
            topPosition={[0.01, 14.2, 0.01]}
            elevationPosition={[0.01, 2.2, 13.5]}
            target={[0, exploded ? 0.85 : 0.45, 0]}
            autoRotate={autoRotate}
            focusView={focusView}
            focusTrigger={focusTrigger}
            cinematicOrbit={cinematicTour}
            onUserInteract={handleUserInteract}
          />

          {/* Matte Dark Architectural Studio Table (Matches ref_01.jpg!) */}
          <group position={[0, -0.1, 0]}>
            <ChamferedBox args={[12.8, 0.2, 5.6]} position={[0, 0, 0]} color="#25282E" bevel={0.025} roughness={0.62} metalness={0.18} />
            {/* Subtle Studio Table Tile Seams */}
            {[-4.2, -1.4, 1.4, 4.2].map((tx, i) => (
              <mesh key={i} position={[tx, 0.102, 0]}><boxGeometry args={[0.012, 0.004, 5.5]} /><meshStandardMaterial color="#181A1F" /></mesh>
            ))}
            {[-1.4, 0, 1.4].map((tz, i) => (
              <mesh key={i} position={[0, 0.102, tz]}><boxGeometry args={[12.6, 0.004, 0.012]} /><meshStandardMaterial color="#181A1F" /></mesh>
            ))}
            {/* Table Legs */}
            {[[-5.8, -2.2], [5.8, -2.2], [-5.8, 2.2], [5.8, 2.2]].map(([lx, lz], i) => (
              <mesh key={i} position={[lx, -1.5, lz]}><boxGeometry args={[0.16, 2.8, 0.16]} /><meshStandardMaterial color="#14161A" roughness={0.7} /></mesh>
            ))}
          </group>

          <TpLinkRouter position={[-3.7, 0, 0]} exploded={exploded} onSelect={setSelectedId} />
          <DLinkRouter position={[0, 0, 0]} exploded={exploded} onSelect={setSelectedId} />
          <NetgearRouter position={[3.7, 0, 0]} exploded={exploded} onSelect={setSelectedId} />

          {/* Live Qubit Transfer & Dual-Path Failover Mesh Between the 3 Routers */}
          <group>
            {/* Primary WAN/LAN Wired Backhaul: TP-Link -> D-Link -> NETGEAR */}
            <ConduitCurve
              start={[-3.15, 0.28, -0.68]}
              end={[-0.65, 0.28, -0.68]}
              lift={0.55}
              color="#0284C7"
              reverseColor="#B45309"
              speed={0.48}
              packetCount={3}
              bidirectional
              packetRadius={0.058}
            />
            <ConduitCurve
              start={[0.65, 0.28, -0.68]}
              end={[3.05, 0.28, -0.68]}
              lift={0.55}
              color="#059669"
              reverseColor="#0284C7"
              speed={0.5}
              packetCount={3}
              bidirectional
              packetRadius={0.058}
            />
            {/* High-Gain RF Antenna Qubit Telemetry Hop */}
            <ConduitCurve
              start={[-3.7, 0.92, -0.78]}
              end={[0, 1.02, -0.76]}
              lift={0.62}
              color="#0284C7"
              speed={0.42}
              packetCount={2}
              packetRadius={0.055}
            />
            <ConduitCurve
              start={[0, 1.02, -0.76]}
              end={[3.7, 1.18, -0.82]}
              lift={0.62}
              color="#059669"
              speed={0.44}
              packetCount={2}
              packetRadius={0.055}
            />
            {/* Cross-Gateway Failover Bypass Arc: TP-Link <-> NETGEAR */}
            <ConduitCurve
              start={[-3.7, 0.36, 0.55]}
              end={[3.7, 0.36, 0.55]}
              lift={1.15}
              color="#B45309"
              reverseColor="#B91C1C"
              speed={0.32}
              packetCount={4}
              bidirectional
              packetRadius={0.064}
            />
          </group>

          {showPins && (
            <group>
              <CalloutPin
                from={[-3.7, exploded ? 1.85 : 0.45, 0.2]}
                to={[-3.7, exploded ? 2.65 : 1.95, 0.35]}
                label="TP-LINK ARCHER AX55"
                sub="GLOSSY WING PLATES · 4× BLADES"
                color="#38BDF8"
                active={selectedId === 'tplink'}
                onClick={() => setSelectedId('tplink')}
              />
              <CalloutPin
                from={[0, exploded ? 1.85 : 0.45, 0.2]}
                to={[0, exploded ? 2.7 : 2.1, 0.35]}
                label="D-LINK DIR-825 EXO"
                sub="SLATE + TEAL VENTS + ORANGE TRIM"
                color="#F97316"
                active={selectedId === 'dlink'}
                onClick={() => setSelectedId('dlink')}
              />
              <CalloutPin
                from={[3.7, exploded ? 1.9 : 1.15, 0.2]}
                to={[3.7, exploded ? 2.7 : 2.15, 0.35]}
                label="NETGEAR NIGHTHAWK R7000"
                sub="STEALTH COWL · EXPOSED FR4 PCB"
                color="#10B981"
                active={selectedId === 'netgear'}
                onClick={() => setSelectedId('netgear')}
              />
            </group>
          )}
        </CadViewportCanvas>

        {!captureMode && (
          <SpecOverlayCard
            items={THREE_ROUTER_SPECS}
            activeId={selectedId}
            onSelect={(id) => setSelectedId(String(id))}
            body={selectedSpec.summary}
            footer={
              <>
                <div className="font-mono text-[9.5px] mt-1 font-semibold" style={{ color: tokens.accentEmerald }}>
                  {selectedSpec.spec}
                </div>
                <div className="font-mono text-[9px] mt-0.5" style={{ color: tokens.accentAmber }}>
                  {selectedSpec.caveat}
                </div>
              </>
            }
          />
        )}
      </div>
    </div>
  );
}
