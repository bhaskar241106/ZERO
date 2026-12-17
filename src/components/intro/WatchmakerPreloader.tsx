import * as React from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Line } from '@react-three/drei';
import {
  ChamferedBox,
  ExtrudedHeatsink,
  IcChip,
  PcbViaArray,
  RfShieldCan,
  Rj45Port,
  SmdPassive,
  ToroidCoil,
} from '../three/CadPrimitives';
import { getBrushedMetalBump, getPolymerStippleBump } from '../three/PbrMaterialMaps';
import { getPcbSilkscreenTexture } from '../three/ProceduralTextures';
import { useTheme } from '../../theme';
import { playMicroAssemblySeatCue, playWatchmakerRatchetTick } from '../../sound';

interface WatchmakerPreloaderProps {
  onWarmWorkspace?: () => void;
  onComplete: () => void;
}

interface StageTelemetry {
  pct: number;
  stageCode: string;
  stageLabel: string;
  zMm: string;
  torqueNm: string;
  fastenersDone: number;
}

const CORNER_COORDS: Array<[number, number]> = [
  [-0.96, 0.64],
  [0.96, 0.64],
  [-0.96, -0.64],
  [0.96, -0.64],
];

const SMD_PLACEMENTS: Array<{ pos: [number, number, number]; color: string }> = [
  { pos: [-0.46, 0.036, 0.28], color: '#1E293B' },
  { pos: [-0.36, 0.036, 0.28], color: '#B87333' },
  { pos: [-0.26, 0.036, 0.28], color: '#1E293B' },
  { pos: [0.08, 0.036, 0.34], color: '#B87333' },
  { pos: [0.18, 0.036, 0.34], color: '#1E293B' },
  { pos: [0.58, 0.036, 0.32], color: '#B87333' },
  { pos: [0.68, 0.036, 0.32], color: '#1E293B' },
  { pos: [0.74, 0.036, -0.14], color: '#B87333' },
  { pos: [0.74, 0.036, -0.02], color: '#1E293B' },
  { pos: [-0.74, 0.036, 0.22], color: '#B87333' },
  { pos: [-0.74, 0.036, 0.12], color: '#1E293B' },
  { pos: [-0.04, 0.036, -0.26], color: '#B87333' },
];

const THREAD_RINGS = [0, 1, 2, 3, 4, 5, 6];

/** Precision ISO M2x0.4 Stainless Pan-Head Screw with helical thread ridges & cruciform drive */
function MicroM2Screw() {
  return (
    <group>
      {/* Chamfered Stainless Pan Head */}
      <mesh position={[0, 0.095, 0]} castShadow>
        <cylinderGeometry args={[0.046, 0.052, 0.024, 24]} />
        <meshStandardMaterial color="#D4D8DF" metalness={0.94} roughness={0.16} />
      </mesh>
      {/* Cruciform Phillips Recess */}
      <mesh position={[0, 0.107, 0]}>
        <boxGeometry args={[0.052, 0.004, 0.011]} />
        <meshStandardMaterial color="#1E2126" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.107, 0]}>
        <boxGeometry args={[0.011, 0.004, 0.052]} />
        <meshStandardMaterial color="#1E2126" roughness={0.6} />
      </mesh>
      {/* Spring Lock Collar Washer */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.058, 0.058, 0.007, 24]} />
        <meshStandardMaterial color="#9CA3AF" metalness={0.9} roughness={0.24} />
      </mesh>
      {/* Core Shaft */}
      <mesh position={[0, 0.038, 0]}>
        <cylinderGeometry args={[0.02, 0.018, 0.082, 16]} />
        <meshStandardMaterial color="#C6CCD4" metalness={0.92} roughness={0.2} />
      </mesh>
      {/* Helical M2 Thread Rings */}
      {THREAD_RINGS.map((ring) => (
        <mesh
          key={ring}
          position={[0, 0.006 + ring * 0.0105, 0]}
          rotation={[Math.PI / 2 + 0.08, 0, 0]}
        >
          <torusGeometry args={[0.021, 0.0038, 8, 20]} />
          <meshStandardMaterial color="#E5E9F0" metalness={0.95} roughness={0.16} />
        </mesh>
      ))}
    </group>
  );
}

/** Knurled Brass Standoff anchored into bottom anodized shell */
function BrassStandoff({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Hex Flange Nut */}
      <mesh position={[0, 0.016, 0]}>
        <cylinderGeometry args={[0.055, 0.058, 0.022, 6]} />
        <meshStandardMaterial color="#D4A037" metalness={0.92} roughness={0.22} />
      </mesh>
      {/* Threaded Brass Cylinder Post */}
      <mesh position={[0, 0.048, 0]}>
        <cylinderGeometry args={[0.038, 0.038, 0.05, 18]} />
        <meshStandardMaterial color="#C8932B" metalness={0.9} roughness={0.26} />
      </mesh>
      {/* Dark Internal Bore */}
      <mesh position={[0, 0.074, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.004, 14]} />
        <meshStandardMaterial color="#181A1F" roughness={0.75} />
      </mesh>
    </group>
  );
}

const TOTAL_ASSEMBLY_SEC = 4.65;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

const ANTENNA_X = [-0.65, 0, 0.65];
const STATUS_LED_X = [-0.72, -0.58, -0.44, -0.3];

function WatchmakerRig({
  onTelemetry,
  onFirstFrame,
  onWarmWorkspace,
  onDone,
}: {
  onTelemetry: (t: StageTelemetry) => void;
  onFirstFrame: () => void;
  onWarmWorkspace?: () => void;
  onDone: () => void;
}) {
  const pcbTex = React.useMemo(() => getPcbSilkscreenTexture('#15532E'), []);
  const brushedBump = React.useMemo(() => getBrushedMetalBump(), []);
  const stippleBump = React.useMemo(() => getPolymerStippleBump(), []);

  const pcbGroupRef = React.useRef<THREE.Group>(null);
  const timPadRef = React.useRef<THREE.Mesh>(null);
  const heatsinkGroupRef = React.useRef<THREE.Group>(null);
  const topShellRef = React.useRef<THREE.Group>(null);
  const antennaRefs = [
    React.useRef<THREE.Group>(null),
    React.useRef<THREE.Group>(null),
    React.useRef<THREE.Group>(null),
  ];
  const ledMatRefs = [
    React.useRef<THREE.MeshStandardMaterial>(null),
    React.useRef<THREE.MeshStandardMaterial>(null),
    React.useRef<THREE.MeshStandardMaterial>(null),
    React.useRef<THREE.MeshStandardMaterial>(null),
  ];
  const screwRefs = [
    React.useRef<THREE.Group>(null),
    React.useRef<THREE.Group>(null),
    React.useRef<THREE.Group>(null),
    React.useRef<THREE.Group>(null),
  ];

  const cuesFired = React.useRef({
    pcb: false,
    heatsink: false,
    screws: [false, false, false, false],
    shell: false,
    antennas: false,
    warmed: false,
    completed: false,
  });
  const settledFrameRef = React.useRef(false);
  const startWallMsRef = React.useRef<number>(0);
  const lastUiPush = React.useRef(-1);

  useFrame(({ camera }) => {
    // Wait until frame 0 heavy shader/environment compilation completes, then run on true wall-clock time
    if (!settledFrameRef.current) {
      settledFrameRef.current = true;
      startWallMsRef.current = performance.now();
      onFirstFrame();
      return;
    }

    const elapsed = Math.max(0, (performance.now() - startWallMsRef.current) / 1000);
    const p = clamp01(elapsed / TOTAL_ASSEMBLY_SEC);

    // Stage 1: 4-Layer FR4 Mainboard seats onto brass standoffs (0.00 -> 0.20)
    const pcbT = easeOutCubic(p / 0.2);
    if (pcbGroupRef.current) {
      pcbGroupRef.current.position.y = 0.08 + (1 - pcbT) * 0.56;
    }
    if (pcbT >= 0.98 && !cuesFired.current.pcb) {
      cuesFired.current.pcb = true;
      playMicroAssemblySeatCue('pcb');
    }

    // Stage 2: Thermal pad & copper heatsink descend onto exposed silicon die (0.18 -> 0.36)
    const hsT = easeOutCubic((p - 0.18) / 0.18);
    if (timPadRef.current) {
      timPadRef.current.position.y = 0.145 + (1 - hsT) * 0.28;
    }
    if (heatsinkGroupRef.current) {
      heatsinkGroupRef.current.position.y = 0.165 + (1 - hsT) * 0.68;
    }
    if (hsT >= 0.98 && !cuesFired.current.heatsink) {
      cuesFired.current.heatsink = true;
      playMicroAssemblySeatCue('heatsink');
    }

    // Stage 3: 4 helical M2 fasteners thread clockwise into standoffs (0.35 -> 0.64)
    let seatedCount = 0;
    for (let i = 0; i < 4; i++) {
      const startP = 0.35 + i * 0.055;
      const raw = clamp01((p - startP) / 0.125);
      const screwT = easeInOutCubic(raw);
      const [sx, sz] = CORNER_COORDS[i];
      const ref = screwRefs[i].current;
      if (ref) {
        ref.position.set(sx, 0.1 + (1 - screwT) * 0.52, sz);
        // Thread pitch rotation (clockwise 5 full revolutions as Z lowers)
        ref.rotation.y = -screwT * Math.PI * 10;
      }
      if (raw >= 0.96) {
        seatedCount++;
        if (!cuesFired.current.screws[i]) {
          cuesFired.current.screws[i] = true;
          playWatchmakerRatchetTick(i);
        }
      }
    }

    // Stage 4: Solid CNC aluminum top shroud drops & latches flush (0.62 -> 0.80)
    const shellT = easeInOutCubic((p - 0.62) / 0.18);
    if (topShellRef.current) {
      topShellRef.current.position.y = (1 - shellT) * 1.12;
    }
    if (shellT >= 0.98 && !cuesFired.current.shell) {
      cuesFired.current.shell = true;
      playMicroAssemblySeatCue('shell');
    }

    // Stage 5: Rear blade antennas pivot upright & front status LEDs lock online (0.78 -> 0.91)
    const antT = easeOutCubic((p - 0.78) / 0.13);
    for (let i = 0; i < 3; i++) {
      const antRef = antennaRefs[i].current;
      if (antRef) {
        antRef.rotation.x = THREE.MathUtils.lerp(-Math.PI * 0.48, 0.08, antT);
      }
    }
    const ledOnline = antT > 0.65;
    for (let i = 0; i < 4; i++) {
      const mat = ledMatRefs[i].current;
      if (mat) {
        const col = ledOnline ? (i === 1 ? '#D97706' : '#059669') : '#272B33';
        mat.color.set(col);
        mat.emissive.set(ledOnline ? col : '#000000');
        mat.emissiveIntensity = ledOnline ? 0.55 : 0;
      }
    }
    if (antT >= 0.98 && !cuesFired.current.antennas) {
      cuesFired.current.antennas = true;
      playWatchmakerRatchetTick(2);
    }

    // Warm up Slide 01 cleanly during final hold so handoff is instantaneous
    if (p >= 0.88 && !cuesFired.current.warmed) {
      cuesFired.current.warmed = true;
      onWarmWorkspace?.();
    }

    // Continuous macro-to-studio camera match-cut choreography settling cleanly before fadeout
    const camZoomT = easeInOutCubic((p - 0.14) / 0.78);
    const orbitAngle = THREE.MathUtils.lerp(0.55, 0.0, camZoomT);
    const radius = THREE.MathUtils.lerp(1.42, 3.45, camZoomT);
    const camY = THREE.MathUtils.lerp(0.86, 1.52, camZoomT);
    const targetX = THREE.MathUtils.lerp(-0.18, 0.0, camZoomT);
    const targetY = THREE.MathUtils.lerp(0.22, 0.18, camZoomT);

    camera.position.set(
      Math.sin(orbitAngle) * radius + targetX * 0.25,
      camY,
      Math.cos(orbitAngle) * radius
    );
    camera.lookAt(targetX, targetY, 0);

    // Push React HUD telemetry cleanly (~24fps throttle to avoid React overhead)
    if (elapsed - lastUiPush.current > 0.042 || p >= 1) {
      lastUiPush.current = elapsed;
      const pct = Math.min(100, Math.round((p / 0.93) * 100));
      let stageCode = '01 / 05';
      let stageLabel = 'SEATING 4-LAYER FR4 MAINBOARD';
      let zMm = ((1 - pcbT) * 14.0).toFixed(2);
      if (p >= 0.18 && p < 0.35) {
        stageCode = '02 / 05';
        stageLabel = 'ALIGNING TIM PAD & 9-FIN COPPER SINK';
        zMm = ((1 - hsT) * 17.0).toFixed(2);
      } else if (p >= 0.35 && p < 0.62) {
        stageCode = '03 / 05';
        stageLabel = 'THREADING ISO M2×0.4 STAINLESS FASTENERS';
        zMm = ((1 - seatedCount / 4) * 8.5).toFixed(2);
      } else if (p >= 0.62 && p < 0.78) {
        stageCode = '04 / 05';
        stageLabel = 'LATCHING CNC ALUMINUM TRANSCEIVER SHELL';
        zMm = ((1 - shellT) * 28.5).toFixed(2);
      } else if (p >= 0.78) {
        stageCode = '05 / 05';
        stageLabel = p >= 0.92 ? 'TRANSCEIVER LOCKED · READY FOR LIVE OPS' : 'DEPLOYING RP-SMA ANTENNAS & LINK OPTICS';
        zMm = '0.00';
      }

      onTelemetry({
        pct,
        stageCode,
        stageLabel,
        zMm,
        torqueNm: seatedCount > 0 ? (seatedCount * 0.09).toFixed(2) : '0.00',
        fastenersDone: seatedCount,
      });
    }

    if (p >= 1 && !cuesFired.current.completed) {
      cuesFired.current.completed = true;
      onDone();
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Drafting ESD Workbench Mat + Crisp Registration Axes */}
      <mesh position={[0, -0.014, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.028, 3.0]} />
        <meshStandardMaterial color="#E7E3D8" roughness={0.82} bumpMap={stippleBump} bumpScale={0.002} />
      </mesh>
      <Line points={[[-2.1, 0.002, 0], [2.1, 0.002, 0]]} color="#9A8F7D" lineWidth={0.75} transparent opacity={0.5} />
      <Line points={[[0, 0.002, -1.4], [0, 0.002, 1.4]]} color="#9A8F7D" lineWidth={0.75} transparent opacity={0.5} />

      {/* CNC Machined Brushed Aluminum Bottom Chassis Tub */}
      <ChamferedBox
        args={[2.24, 0.085, 1.56]}
        position={[0, 0.042, 0]}
        color="#AEB5BE"
        bumpMap={brushedBump}
        bumpScale={0.005}
        bevel={0.018}
        metalness={0.86}
        roughness={0.28}
      />
      {/* Rubber Foot Pads */}
      {CORNER_COORDS.map(([rx, rz], idx) => (
        <mesh key={idx} position={[rx * 1.04, 0.005, rz * 1.04]}>
          <cylinderGeometry args={[0.06, 0.06, 0.01, 14]} />
          <meshStandardMaterial color="#1F2329" roughness={0.88} />
        </mesh>
      ))}
      {/* 4 Knurled Brass Threaded M2 Standoffs */}
      {CORNER_COORDS.map(([bx, bz], idx) => (
        <BrassStandoff key={idx} position={[bx, 0.075, bz]} />
      ))}

      {/* Stage 1: Populated Multi-Layer FR4 Mainboard with Open Etched Silicon Die */}
      <group ref={pcbGroupRef} position={[0, 0.64, 0]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[2.08, 0.036, 1.42]} />
          <meshStandardMaterial map={pcbTex} roughness={0.34} metalness={0.08} />
        </mesh>

        {/* Gold Annular Corner Mounting Pads */}
        {CORNER_COORDS.map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 0.019, pz]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.024, 0.054, 24]} />
            <meshStandardMaterial color="#D4A037" metalness={0.94} roughness={0.2} side={THREE.DoubleSide} />
          </mesh>
        ))}

        {/* Hero Etched Silicon SoC Die + Gold Bond-Wire Filaments */}
        <IcChip position={[-0.24, 0.036, 0.04]} size={[0.42, 0.032, 0.42]} pinsPerSide={12} showDie />
        <IcChip position={[0.42, 0.034, -0.02]} size={[0.26, 0.028, 0.26]} pinsPerSide={8} showDie />
        <IcChip position={[0.26, 0.032, 0.36]} size={[0.24, 0.024, 0.14]} pinsPerSide={6} showDie={false} />
        <IcChip position={[-0.64, 0.03, -0.18]} size={[0.16, 0.024, 0.14]} pinsPerSide={4} showDie={false} />

        {/* Nickel Perforated RF EMI Shield Cans */}
        <RfShieldCan position={[-0.62, 0.058, 0.14]} size={[0.38, 0.05, 0.34]} color="#C8CFD8" />
        <RfShieldCan position={[0.64, 0.058, 0.08]} size={[0.36, 0.05, 0.36]} color="#BCC3CC" />

        {/* VRM Magnetics & Toroid Inductors */}
        <ToroidCoil position={[-0.86, 0.068, -0.12]} radius={0.062} />
        <ToroidCoil position={[-0.86, 0.068, 0.08]} radius={0.062} />

        {/* Rear GbE RJ45 Port Bank (WAN Amber + LAN Silver) */}
        <Rj45Port position={[-0.66, 0.082, -0.62]} accentColor="#D97706" />
        <Rj45Port position={[-0.33, 0.082, -0.62]} accentColor="#B8BDC4" />
        <Rj45Port position={[0.0, 0.082, -0.62]} accentColor="#B8BDC4" />
        <Rj45Port position={[0.33, 0.082, -0.62]} accentColor="#B8BDC4" />
        <Rj45Port position={[0.66, 0.082, -0.62]} accentColor="#B8BDC4" />

        {/* Micro 0402 SMD Array & Plated Through-Hole Vias */}
        {SMD_PLACEMENTS.map((smd, idx) => (
          <SmdPassive key={idx} position={smd.pos} bodyColor={smd.color} />
        ))}
        <PcbViaArray
          points={[
            [-0.48, -0.44], [-0.42, -0.44], [-0.36, -0.44],
            [0.08, 0.16], [0.14, 0.16], [0.2, 0.16],
            [-0.5, 0.44], [-0.44, 0.44], [0.48, 0.44],
          ]}
        />
      </group>

      {/* Stage 2: Thermal Pad & Copper Extruded 9-Fin Heatsink */}
      <mesh ref={timPadRef} position={[-0.24, 0.42, 0.04]}>
        <boxGeometry args={[0.34, 0.014, 0.34]} />
        <meshStandardMaterial color="#64748B" roughness={0.62} />
      </mesh>
      <group ref={heatsinkGroupRef} position={[-0.24, 0.84, 0.04]}>
        <ExtrudedHeatsink position={[0, 0, 0]} size={[0.56, 0.075, 0.48]} fins={9} color="#C76D45" />
      </group>

      {/* Stage 3: 4 Helical-Threaded Stainless M2 Screws */}
      {CORNER_COORDS.map(([sx, sz], idx) => (
        <group key={idx} position={[sx, 0.62, sz]} ref={screwRefs[idx]}>
          <MicroM2Screw />
        </group>
      ))}

      {/* Stage 4: Solid CNC Brushed-Aluminum Top Housing Shell + Articulated Antennas + Optical LEDs */}
      <group ref={topShellRef} position={[0, 1.12, 0]}>
        <ChamferedBox
          args={[2.22, 0.14, 1.54]}
          position={[0, 0.17, 0]}
          color="#C2C8D0"
          bumpMap={brushedBump}
          bumpScale={0.005}
          bevel={0.025}
          metalness={0.85}
          roughness={0.26}
        />
        {/* Recessed Matte Cooling Vent Strips */}
        {[-0.42, 0, 0.42].map((vx, i) => (
          <mesh key={i} position={[vx, 0.243, 0.12]}>
            <boxGeometry args={[0.26, 0.008, 0.72]} />
            <meshStandardMaterial color="#272B33" roughness={0.55} metalness={0.3} />
          </mesh>
        ))}
        {/* Stamped Brass HERO Micro Serial Badge */}
        <mesh position={[0.72, 0.244, 0.48]}>
          <boxGeometry args={[0.32, 0.006, 0.1]} />
          <meshStandardMaterial color="#D4A037" metalness={0.92} roughness={0.2} />
        </mesh>
        {/* Front Machined Optical LED Pipes (PWR, WAN, 2.4G, 5G) */}
        {STATUS_LED_X.map((lx, i) => (
          <mesh key={i} position={[lx, 0.17, 0.772]}>
            <boxGeometry args={[0.045, 0.016, 0.012]} />
            <meshStandardMaterial ref={ledMatRefs[i]} color="#272B33" roughness={0.25} metalness={0.2} />
          </mesh>
        ))}
        {/* Rear Gold RP-SMA Antenna Bulkheads + Articulated Blade Antennas */}
        {ANTENNA_X.map((ax, i) => (
          <group key={i} position={[ax, 0.14, -0.79]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.055, 16]} />
              <meshStandardMaterial color="#D4A037" metalness={0.94} roughness={0.18} />
            </mesh>
            <group position={[0, 0, -0.028]} ref={antennaRefs[i]} rotation={[-Math.PI * 0.48, 0, 0]}>
              <mesh position={[0, 0.22, 0]} castShadow>
                <boxGeometry args={[0.065, 0.44, 0.022]} />
                <meshStandardMaterial color="#20242B" roughness={0.42} metalness={0.35} />
              </mesh>
              <mesh position={[0, 0.445, 0]}>
                <boxGeometry args={[0.058, 0.02, 0.024]} />
                <meshStandardMaterial color="#D4A037" metalness={0.92} roughness={0.2} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

export const WatchmakerPreloader: React.FC<WatchmakerPreloaderProps> = ({
  onWarmWorkspace,
  onComplete,
}) => {
  const { tokens } = useTheme();
  const [fadingOut, setFadingOut] = React.useState(false);
  const [telemetry, setTelemetry] = React.useState<StageTelemetry>({
    pct: 0,
    stageCode: '01 / 05',
    stageLabel: 'SEATING 4-LAYER FR4 MAINBOARD',
    zMm: '14.00',
    torqueNm: '0.00',
    fastenersDone: 0,
  });

  const finishedRef = React.useRef(false);
  const firstFrameSeenRef = React.useRef(false);
  const ceilingTimerRef = React.useRef<number | null>(null);

  const finishSequence = React.useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onWarmWorkspace?.();
    setFadingOut(true);
    window.setTimeout(() => {
      onComplete();
    }, 380);
  }, [onComplete, onWarmWorkspace]);

  const handleFirstFrame = React.useCallback(() => {
    firstFrameSeenRef.current = true;
    if (ceilingTimerRef.current !== null) window.clearTimeout(ceilingTimerRef.current);
    // Once rendering starts, allow plenty of time for the 4.65s wall-clock sequence to finish naturally
    ceilingTimerRef.current = window.setTimeout(finishSequence, 7000);
  }, [finishSequence]);

  // Safe watchdogs: only recover if WebGL never renders frame 1 or exceeds hard safety ceiling
  React.useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      finishSequence();
      return;
    }
    const noWebGlTimer = window.setTimeout(() => {
      if (!firstFrameSeenRef.current) finishSequence();
    }, 6500);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        finishSequence();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(noWebGlTimer);
      if (ceilingTimerRef.current !== null) window.clearTimeout(ceilingTimerRef.current);
      window.removeEventListener('keydown', onKey);
    };
  }, [finishSequence]);

  return (
    <div
      aria-label="HERO Watchmaker Micro-Assembly Preloader"
      style={{
        backgroundColor: tokens.canvasBg,
        color: tokens.textPrimary,
        opacity: fadingOut ? 0 : 1,
        transition: 'opacity 380ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="fixed inset-0 z-50 select-none overflow-hidden"
    >
      {/* Dedicated Light Drafting Studio Three.js Canvas matching Slide 01 */}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.75, 0.86, 1.25], fov: 27, near: 0.01, far: 50 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        style={{ background: tokens.canvasBg }}
      >
        <color attach="background" args={[tokens.canvasBg]} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.8} color="#FFFFFF" position={[0, 12, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[20, 12, 1]} />
          <Lightformer form="rect" intensity={1.8} color="#E6F0FA" position={[-12, 5, -5]} rotation={[0, Math.PI / 2.6, 0]} scale={[14, 6, 1]} />
          <Lightformer form="rect" intensity={1.6} color="#FFF3DC" position={[12, 5, 6]} rotation={[0, -Math.PI / 2.6, 0]} scale={[14, 6, 1]} />
        </Environment>
        <ambientLight intensity={0.55} color="#FFFFFF" />
        <hemisphereLight intensity={0.62} color="#F8FAFC" groundColor="#9CA3AF" />
        <directionalLight
          position={[8, 14, 9]}
          intensity={1.9}
          color="#FFFBF2"
          castShadow
          shadow-mapSize={[512, 512]}
          shadow-bias={-0.0002}
        />
        <WatchmakerRig
          onTelemetry={setTelemetry}
          onFirstFrame={handleFirstFrame}
          onWarmWorkspace={onWarmWorkspace}
          onDone={finishSequence}
        />
      </Canvas>

      {/* Precision Optical Hairline Framing Overlay (0.5px rules, zero neon) */}
      <div className="pointer-events-none absolute inset-0 p-6 sm:p-8 flex flex-col justify-between">
        {/* Top Engineering Calibration Strip */}
        <div className="flex items-start justify-between border-b border-[#1B1A18]/20 pb-2.5">
          <div>
            <div className="font-mono text-[9.5px] font-bold tracking-[0.22em] text-[#B45309]">
              HERO // MACRO HARDWARE INITIALIZATION · {telemetry.stageCode}
            </div>
            <div className="font-display font-bold text-base sm:text-lg tracking-tight text-[#1B1A18]">
              {telemetry.stageLabel}
            </div>
          </div>
          <div className="text-right font-mono text-[10px] text-[#4A463E]">
            <div>
              PROGRESS <span className="font-bold text-[#1B1A18]">{String(telemetry.pct).padStart(3, '0')}%</span>
            </div>
            <div>
              Z-AXIS CLEARANCE <span className="font-bold text-[#B45309]">+{telemetry.zMm} mm</span>
            </div>
          </div>
        </div>

        {/* Center Optical Corner Crosshairs */}
        <div className="relative flex-1 my-4">
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#1B1A18]/35" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#1B1A18]/35" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#1B1A18]/35" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#1B1A18]/35" />
        </div>

        {/* Bottom Precision Fastener & Torque Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1B1A18]/20 pt-2.5 font-mono text-[10px]">
          <div className="flex items-center gap-5 text-[#4A463E]">
            <span>
              ISO M2×0.4 TORQUE: <strong className="text-[#1B1A18]">{telemetry.torqueNm} N·m</strong>
            </span>
            <span>
              STANDOFFS LOCKED: <strong className="text-[#1B1A18]">{telemetry.fastenersDone} / 4</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Hairline mechanical rule bar */}
            <div className="w-36 sm:w-52 h-[2px] bg-[#1B1A18]/15 overflow-hidden">
              <div
                className="h-full bg-[#B45309]"
                style={{ width: `${telemetry.pct}%`, transition: 'width 40ms linear' }}
              />
            </div>
            <button
              type="button"
              onClick={finishSequence}
              className="pointer-events-auto px-2.5 py-1 border border-[#1B1A18]/35 bg-[#FAF8F4] hover:bg-[#EFECE5] text-[#1B1A18] font-bold tracking-wider cursor-pointer"
            >
              SKIP [ESC]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
