import * as React from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { useTheme } from '../../theme';
import { getPlaqueTexture, getSafeWalkPhoneTexture } from './ProceduralTextures';

export function CadBox({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  edgeColor = '#64748B',
  edgeOpacity = 0,
  showEdge = false,
  roughness = 0.42,
  metalness = 0.25,
  emissive = '#000000',
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  onClick,
}: {
  args: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  edgeColor?: string;
  edgeOpacity?: number;
  showEdge?: boolean;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const drawEdges = showEdge && edgeOpacity > 0;
  const edgesGeo = React.useMemo(() => {
    if (!drawEdges) return null;
    const box = new THREE.BoxGeometry(...args);
    const edges = new THREE.EdgesGeometry(box, 12);
    box.dispose();
    return edges;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawEdges, args[0], args[1], args[2]]);

  React.useEffect(() => () => edgesGeo?.dispose(), [edgesGeo]);

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow onClick={onClick as unknown as (e: unknown) => void}>
        <boxGeometry args={args} />
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          transparent={transparent}
          opacity={opacity}
          envMapIntensity={1.15}
        />
      </mesh>
      {drawEdges && edgesGeo && (
        <lineSegments geometry={edgesGeo}>
          <lineBasicMaterial color={edgeColor} transparent opacity={edgeOpacity} />
        </lineSegments>
      )}
    </group>
  );
}

/** Precision Machined Micro-Chamfered Block (clean solid PBR without cartoon outlines) */
export function ChamferedBox({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  edgeColor = '#94A3B8',
  showEdge = false,
  bevel = 0.012,
  roughness = 0.34,
  metalness = 0.38,
  emissive = '#000000',
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  bumpMap,
  bumpScale = 0.008,
  map,
  onClick,
}: {
  args: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  edgeColor?: string;
  showEdge?: boolean;
  bevel?: number;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  bumpMap?: THREE.Texture;
  bumpScale?: number;
  map?: THREE.Texture;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const [w, h, d] = args;
  const { geo, edgesGeo } = React.useMemo(() => {
    const b = Math.min(bevel, w * 0.15, h * 0.22, d * 0.15);
    const bw = Math.max(0.01, w - b * 2);
    const bd = Math.max(0.01, d - b * 2);
    const bh = Math.max(0.008, h - b * 2);
    const r = Math.min(b * 1.4, bw * 0.12, bd * 0.12);

    const shape = new THREE.Shape();
    shape.moveTo(-bw / 2 + r, -bd / 2);
    shape.lineTo(bw / 2 - r, -bd / 2);
    shape.quadraticCurveTo(bw / 2, -bd / 2, bw / 2, -bd / 2 + r);
    shape.lineTo(bw / 2, bd / 2 - r);
    shape.quadraticCurveTo(bw / 2, bd / 2, bw / 2 - r, bd / 2);
    shape.lineTo(-bw / 2 + r, bd / 2);
    shape.quadraticCurveTo(-bw / 2, bd / 2, -bw / 2, bd / 2 - r);
    shape.lineTo(-bw / 2, -bd / 2 + r);
    shape.quadraticCurveTo(-bw / 2, -bd / 2, -bw / 2 + r, -bd / 2);

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: bh,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: b,
      bevelThickness: b,
    });
    extrude.rotateX(-Math.PI / 2);
    extrude.center();
    const edges = showEdge ? new THREE.EdgesGeometry(extrude, 24) : null;
    return { geo: extrude, edgesGeo: edges };
  }, [w, h, d, bevel, showEdge]);

  React.useEffect(() => {
    return () => {
      geo.dispose();
      edgesGeo?.dispose();
    };
  }, [geo, edgesGeo]);

  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} castShadow receiveShadow onClick={onClick as unknown as (e: unknown) => void}>
        <meshStandardMaterial
          color={color}
          map={map}
          bumpMap={bumpMap}
          bumpScale={bumpScale}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          transparent={transparent}
          opacity={opacity}
          envMapIntensity={1.25}
        />
      </mesh>
      {showEdge && edgesGeo && (
        <lineSegments geometry={edgesGeo}>
          <lineBasicMaterial color={edgeColor} transparent opacity={0.35} />
        </lineSegments>
      )}
    </group>
  );
}

export function CadCylinder({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  edgeColor = '#9CA3AF',
  edgeOpacity = 0,
  showEdge = false,
  roughness = 0.34,
  metalness = 0.45,
  emissive = '#000000',
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  onClick,
}: {
  args: [number, number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  edgeColor?: string;
  edgeOpacity?: number;
  showEdge?: boolean;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const drawEdges = showEdge && edgeOpacity > 0;
  const edgesGeo = React.useMemo(() => {
    if (!drawEdges) return null;
    const cyl = new THREE.CylinderGeometry(...args);
    const edges = new THREE.EdgesGeometry(cyl, 24);
    cyl.dispose();
    return edges;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawEdges, args[0], args[1], args[2], args[3]]);

  React.useEffect(() => () => edgesGeo?.dispose(), [edgesGeo]);

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow onClick={onClick as unknown as (e: unknown) => void}>
        <cylinderGeometry args={args} />
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          transparent={transparent}
          opacity={opacity}
          envMapIntensity={1.2}
        />
      </mesh>
      {drawEdges && edgesGeo && (
        <lineSegments geometry={edgesGeo}>
          <lineBasicMaterial color={edgeColor} transparent opacity={edgeOpacity} />
        </lineSegments>
      )}
    </group>
  );
}

/** Crisp Textured Screen Plane */
export function TexturedScreen({
  size,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  texture,
  emissiveIntensity = 0.72,
}: {
  size: [number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  texture: THREE.Texture;
  emissiveIntensity?: number;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        map={texture}
        emissiveMap={texture}
        emissive="#FFFFFF"
        emissiveIntensity={emissiveIntensity}
        roughness={0.14}
        metalness={0.08}
      />
    </mesh>
  );
}

/** Physical Engraved Brushed-Metal Plaque */
export function PlaquePlate({
  title,
  subtitle,
  accentColor = '#F59E0B',
  size = [1.85, 0.56],
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  title: string;
  subtitle: string;
  accentColor?: string;
  size?: [number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const tex = React.useMemo(() => getPlaqueTexture(title, subtitle, accentColor), [title, subtitle, accentColor]);
  return (
    <group position={position} rotation={rotation}>
      <ChamferedBox args={[size[0] + 0.04, size[1] + 0.04, 0.03]} color="#161C24" bevel={0.005} metalness={0.75} roughness={0.28} />
      <TexturedScreen size={size} position={[0, 0, 0.018]} texture={tex} emissiveIntensity={0.42} />
    </group>
  );
}

export function CadLeaderLine({
  from,
  to,
  color = '#F59E0B',
}: {
  from: [number, number, number];
  to: [number, number, number];
  color?: string;
}) {
  const elbow: [number, number, number] = [
    from[0] + (to[0] - from[0]) * 0.45,
    to[1],
    from[2] + (to[2] - from[2]) * 0.45,
  ];
  return (
    <group>
      <Line points={[from, elbow, to]} color={color} lineWidth={1.15} transparent opacity={0.82} />
      <mesh position={from}>
        <sphereGeometry args={[0.036, 10, 10]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

export function CalloutPin({
  from,
  to,
  label,
  sub,
  color = '#F59E0B',
  active = false,
  onClick,
}: {
  from: [number, number, number];
  to: [number, number, number];
  label: string;
  sub?: string;
  color?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const { tokens } = useTheme();
  return (
    <group>
      <CadLeaderLine from={from} to={to} color={color} />
      <Html position={to} center zIndexRange={[20, 0]}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
          style={{
            borderColor: active ? tokens.textPrimary : color,
            background: active ? tokens.pinActiveBg : tokens.pinBg,
          }}
          className="px-2 py-0.5 border text-left whitespace-nowrap shadow-lg backdrop-blur-sm cursor-pointer transition-transform hover:scale-105"
        >
          <div className="font-mono text-[9px] font-bold tracking-wider uppercase leading-tight" style={{ color: tokens.pinText }}>
            {label}
          </div>
          {sub && (
            <div className="font-mono text-[7.5px] font-semibold tracking-wide leading-tight" style={{ color }}>
              {sub}
            </div>
          )}
        </button>
      </Html>
    </group>
  );
}

export function ExplodableGroup({
  offset = [0, 0, 0],
  children,
}: {
  offset?: [number, number, number];
  children: React.ReactNode;
}) {
  const ref = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, offset[0], 0.14);
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, offset[1], 0.14);
    ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, offset[2], 0.14);
  });
  return <group ref={ref}>{children}</group>;
}

function QubitMesh({
  radius,
  coreColor,
  ringColor,
}: {
  radius: number;
  coreColor: string;
  ringColor: string;
}) {
  return (
    <group>
      {/* Sharp Faceted Bloch-Sphere Octahedron Core (non-neon physical finish) */}
      <mesh>
        <octahedronGeometry args={[radius * 1.12, 0]} />
        <meshStandardMaterial color={coreColor} metalness={0.42} roughness={0.18} flatShading />
      </mesh>
      {/* Quantum State Vector Axis + Tip Cone */}
      <mesh>
        <cylinderGeometry args={[radius * 0.085, radius * 0.085, radius * 3.1, 6]} />
        <meshStandardMaterial color="#D4A037" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, radius * 1.72, 0]}>
        <coneGeometry args={[radius * 0.24, radius * 0.46, 6]} />
        <meshStandardMaterial color="#D4A037" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Precision Machined Equatorial & Polar Gimbal Rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 1.68, radius * 0.13, 6, 20]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.18} />
      </mesh>
      <mesh rotation={[Math.PI / 3, Math.PI / 5, 0]}>
        <torusGeometry args={[radius * 1.38, radius * 0.11, 6, 20]} />
        <meshStandardMaterial color={ringColor} metalness={0.82} roughness={0.22} />
      </mesh>
    </group>
  );
}

export function ConduitCurve({
  start,
  end,
  lift = 0.55,
  color = '#0284C7',
  pulseColor = '#F8FAFC',
  reverseColor,
  speed = 0.48,
  packetCount = 3,
  bidirectional = false,
  packetRadius = 0.056,
}: {
  start: [number, number, number];
  end: [number, number, number];
  lift?: number;
  color?: string;
  pulseColor?: string;
  reverseColor?: string;
  speed?: number;
  packetCount?: number;
  bidirectional?: boolean;
  packetRadius?: number;
}) {
  const forwardRefs = React.useRef<Array<THREE.Group | null>>([]);
  const reverseRefs = React.useRef<Array<THREE.Group | null>>([]);
  const tmpVec = React.useMemo(() => new THREE.Vector3(), []);
  const tmpTan = React.useMemo(() => new THREE.Vector3(), []);
  const upAxis = React.useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const spinQuat = React.useMemo(() => new THREE.Quaternion(), []);

  const curve = React.useMemo(() => {
    const mid: [number, number, number] = [
      (start[0] + end[0]) / 2,
      Math.max(start[1], end[1]) + lift,
      (start[2] + end[2]) / 2,
    ];
    return new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(...start),
      new THREE.Vector3(...mid),
      new THREE.Vector3(...end)
    );
  }, [start, end, lift]);

  const pts = React.useMemo(() => curve.getPoints(36).map((p) => [p.x, p.y, p.z] as [number, number, number]), [curve]);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    for (let i = 0; i < packetCount; i++) {
      const grp = forwardRefs.current[i];
      if (grp) {
        const t = (elapsed * speed + i / packetCount) % 1;
        curve.getPointAt(t, tmpVec);
        curve.getTangentAt(t, tmpTan);
        grp.position.copy(tmpVec);
        grp.quaternion.setFromUnitVectors(upAxis, tmpTan);
        spinQuat.setFromAxisAngle(upAxis, elapsed * 2.8 + i * 1.4);
        grp.quaternion.multiply(spinQuat);
      }
      if (bidirectional) {
        const rev = reverseRefs.current[i];
        if (rev) {
          const tRev = 1 - ((elapsed * speed * 0.85 + (i + 0.5) / packetCount) % 1);
          curve.getPointAt(tRev, tmpVec);
          curve.getTangentAt(tRev, tmpTan).negate();
          rev.position.copy(tmpVec);
          rev.quaternion.setFromUnitVectors(upAxis, tmpTan);
          spinQuat.setFromAxisAngle(upAxis, -elapsed * 2.8 + i * 1.4);
          rev.quaternion.multiply(spinQuat);
        }
      }
    }
  });

  const revCol = reverseColor || '#D97706';

  return (
    <group>
      {/* Crisp Solid CAD Trajectory Line (no haze) */}
      <Line points={pts} color={color} lineWidth={1.35} />
      {/* Sharp Hexagonal Machined Terminal Sockets */}
      <mesh position={start}>
        <octahedronGeometry args={[packetRadius * 0.9, 0]} />
        <meshStandardMaterial color={color} metalness={0.78} roughness={0.22} flatShading />
      </mesh>
      <mesh position={end}>
        <octahedronGeometry args={[packetRadius * 0.9, 0]} />
        <meshStandardMaterial color={color} metalness={0.78} roughness={0.22} flatShading />
      </mesh>
      {/* Forward Qubit Stream */}
      {Array.from({ length: packetCount }, (_, i) => (
        <group
          key={`fwd-${i}`}
          ref={(el) => {
            forwardRefs.current[i] = el;
          }}
        >
          <QubitMesh radius={packetRadius} coreColor={pulseColor} ringColor={color} />
        </group>
      ))}
      {/* Optional Reverse Qubit Stream */}
      {bidirectional &&
        Array.from({ length: packetCount }, (_, i) => (
          <group
            key={`rev-${i}`}
            ref={(el) => {
              reverseRefs.current[i] = el;
            }}
          >
            <QubitMesh radius={packetRadius * 0.92} coreColor="#F59E0B" ringColor={revCol} />
          </group>
        ))}
    </group>
  );
}

/* ============================================================================
   PCB & ELECTRONICS PRIMITIVES
   ============================================================================ */
export function SmdPassive({
  position,
  rotationY = 0,
  bodyColor = '#B4763E',
  scale = 1,
}: {
  position: [number, number, number];
  rotationY?: number;
  bodyColor?: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {[-0.042, 0.042].map((ox, i) => (
        <mesh key={`pad-${i}`} position={[ox, -0.017, 0]}>
          <boxGeometry args={[0.024, 0.004, 0.056]} />
          <meshStandardMaterial color="#D4A037" roughness={0.22} metalness={0.92} />
        </mesh>
      ))}
      <mesh castShadow>
        <boxGeometry args={[0.088, 0.036, 0.048]} />
        <meshStandardMaterial color={bodyColor} roughness={0.38} metalness={0.2} />
      </mesh>
      {[-0.04, 0.04].map((ox, i) => (
        <mesh key={i} position={[ox, 0, 0]}>
          <boxGeometry args={[0.016, 0.038, 0.05]} />
          <meshStandardMaterial color="#D8DEE6" roughness={0.18} metalness={0.92} />
        </mesh>
      ))}
    </group>
  );
}

export function PcbViaArray({
  points,
  y = 0.024,
}: {
  points: Array<[number, number]>;
  y?: number;
}) {
  return (
    <group>
      {points.map(([vx, vz], i) => (
        <group key={i} position={[vx, y, vz]}>
          <mesh>
            <cylinderGeometry args={[0.018, 0.018, 0.004, 12]} />
            <meshStandardMaterial color="#D4A037" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.001, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.005, 10]} />
            <meshStandardMaterial color="#090D16" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function IcChip({
  position,
  size = [0.34, 0.05, 0.34],
  pinsPerSide = 6,
  chipColor = '#181C22',
}: {
  position: [number, number, number];
  size?: [number, number, number];
  pinsPerSide?: number;
  chipColor?: string;
  edgeColor?: string;
}) {
  const [w, h, d] = size;
  const pinOffsets = React.useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < pinsPerSide; i++) arr.push(-0.5 + (i + 0.5) / pinsPerSide);
    return arr;
  }, [pinsPerSide]);

  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={chipColor} roughness={0.36} metalness={0.18} />
      </mesh>
      <mesh position={[0, h * 0.505, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w * 0.56, d * 0.16]} />
        <meshStandardMaterial color="#7C8594" roughness={0.5} />
      </mesh>
      <mesh position={[-w * 0.36, h * 0.52, -d * 0.36]}>
        <cylinderGeometry args={[0.018, 0.018, 0.006, 12]} />
        <meshStandardMaterial color="#A3A3A3" roughness={0.3} />
      </mesh>
      {pinOffsets.map((t, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[t * w * 0.85, -h * 0.28, d * 0.54]}>
            <boxGeometry args={[0.016, 0.015, 0.045]} />
            <meshStandardMaterial color="#D8DEE6" roughness={0.18} metalness={0.92} />
          </mesh>
          <mesh position={[t * w * 0.85, -h * 0.45, d * 0.55]}>
            <boxGeometry args={[0.022, 0.005, 0.052]} />
            <meshStandardMaterial color="#D4A037" roughness={0.22} metalness={0.9} />
          </mesh>
          <mesh position={[t * w * 0.85, -h * 0.28, -d * 0.54]}>
            <boxGeometry args={[0.016, 0.015, 0.045]} />
            <meshStandardMaterial color="#D8DEE6" roughness={0.18} metalness={0.92} />
          </mesh>
          <mesh position={[t * w * 0.85, -h * 0.45, -d * 0.55]}>
            <boxGeometry args={[0.022, 0.005, 0.052]} />
            <meshStandardMaterial color="#D4A037" roughness={0.22} metalness={0.9} />
          </mesh>
          <mesh position={[w * 0.54, -h * 0.28, t * d * 0.85]}>
            <boxGeometry args={[0.045, 0.015, 0.016]} />
            <meshStandardMaterial color="#D8DEE6" roughness={0.18} metalness={0.92} />
          </mesh>
          <mesh position={[-w * 0.54, -h * 0.28, t * d * 0.85]}>
            <boxGeometry args={[0.045, 0.015, 0.016]} />
            <meshStandardMaterial color="#D8DEE6" roughness={0.18} metalness={0.92} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
}

export function Rj45Port({
  position,
  accentColor = '#B8BDC4',
}: {
  position: [number, number, number];
  accentColor?: string;
}) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.24, 0.2, 0.26]} />
        <meshStandardMaterial color="#B8BDC4" roughness={0.24} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0, -0.125]}>
        <boxGeometry args={[0.22, 0.18, 0.025]} />
        <meshStandardMaterial color={accentColor} roughness={0.35} metalness={0.45} />
      </mesh>
      <mesh position={[0, -0.01, -0.11]}>
        <boxGeometry args={[0.16, 0.11, 0.04]} />
        <meshStandardMaterial color="#090B0E" roughness={0.8} />
      </mesh>
      {[-0.056, -0.04, -0.024, -0.008, 0.008, 0.024, 0.04, 0.056].map((px, i) => (
        <mesh key={i} position={[px, 0.02, -0.1]}>
          <boxGeometry args={[0.008, 0.045, 0.05]} />
          <meshStandardMaterial color="#D4A037" roughness={0.18} metalness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

export function RfShieldCan({
  position,
  size = [0.68, 0.12, 0.56],
  color = '#C5CBD3',
}: {
  position: [number, number, number];
  size?: [number, number, number];
  color?: string;
}) {
  const [w, h, d] = size;
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.9} />
      </mesh>
      {[-0.26, -0.09, 0.09, 0.26].map((ox, i) =>
        [-0.2, 0, 0.2].map((oz, j) => (
          <mesh key={`${i}-${j}`} position={[ox * w, h * 0.505, oz * d]}>
            <cylinderGeometry args={[0.022, 0.022, 0.006, 10]} />
            <meshStandardMaterial color="#181C22" roughness={0.65} />
          </mesh>
        ))
      )}
    </group>
  );
}

export function ExtrudedHeatsink({
  position,
  size = [0.76, 0.18, 0.62],
  fins = 9,
  color = '#C66D42',
}: {
  position: [number, number, number];
  size?: [number, number, number];
  fins?: number;
  color?: string;
}) {
  const [w, h, d] = size;
  const finIndices = React.useMemo(() => Array.from({ length: fins }, (_, i) => i), [fins]);
  return (
    <group position={position}>
      <mesh position={[0, -h * 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h * 0.28, d]} />
        <meshStandardMaterial color={color} roughness={0.24} metalness={0.88} />
      </mesh>
      {finIndices.map((idx) => {
        const x = -w * 0.44 + (idx / Math.max(1, fins - 1)) * w * 0.88;
        return (
          <mesh key={idx} position={[x, h * 0.14, 0]} castShadow>
            <boxGeometry args={[w / (fins * 2.1), h * 0.72, d * 0.96]} />
            <meshStandardMaterial color={color} roughness={0.22} metalness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
}

export function ToroidCoil({
  position,
  radius = 0.09,
}: {
  position: [number, number, number];
  radius?: number;
}) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[radius, radius * 0.38, 12, 24]} />
        <meshStandardMaterial color="#334155" roughness={0.55} metalness={0.4} />
      </mesh>
      {[0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.6].map((ang, i) => (
        <mesh key={i} position={[Math.cos(ang) * radius, 0, Math.sin(ang) * radius]} rotation={[0, -ang, 0]}>
          <boxGeometry args={[0.045, radius * 0.9, 0.022]} />
          <meshStandardMaterial color="#C87533" roughness={0.22} metalness={0.92} />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================================
   ULTRA-REALISTIC BURGUNDY IPHONE PRO
   ============================================================================ */
export function BurgundyIphonePro({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  screenTexture,
  onClick,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  screenTexture?: THREE.Texture;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const tex = React.useMemo(() => screenTexture || getSafeWalkPhoneTexture(), [screenTexture]);

  return (
    <group position={position} rotation={rotation} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      <ChamferedBox
        args={[0.72, 1.44, 0.082]}
        color="#642235"
        bevel={0.018}
        roughness={0.24}
        metalness={0.86}
      />
      <ChamferedBox
        args={[0.66, 1.38, 0.015]}
        position={[0, 0, -0.04]}
        color="#561B2C"
        bevel={0.006}
        roughness={0.42}
        metalness={0.2}
      />
      <mesh position={[-0.365, 0.36, 0]}><boxGeometry args={[0.018, 0.07, 0.024]} /><meshStandardMaterial color="#7D2A42" metalness={0.9} roughness={0.22} /></mesh>
      <mesh position={[-0.365, 0.21, 0]}><boxGeometry args={[0.018, 0.12, 0.024]} /><meshStandardMaterial color="#7D2A42" metalness={0.9} roughness={0.22} /></mesh>
      <mesh position={[-0.365, 0.05, 0]}><boxGeometry args={[0.018, 0.12, 0.024]} /><meshStandardMaterial color="#7D2A42" metalness={0.9} roughness={0.22} /></mesh>
      <mesh position={[0.365, 0.18, 0]}><boxGeometry args={[0.018, 0.16, 0.024]} /><meshStandardMaterial color="#7D2A42" metalness={0.9} roughness={0.22} /></mesh>

      {/* Pro Triple-Camera Plateau */}
      <group position={[-0.14, 0.44, -0.054]}>
        <ChamferedBox args={[0.34, 0.34, 0.026]} color="#5C1D30" bevel={0.008} metalness={0.55} roughness={0.25} />
        {[
          [-0.08, 0.08],
          [-0.08, -0.08],
          [0.08, 0.0],
        ].map(([lx, ly], i) => (
          <group key={i} position={[lx, ly, -0.02]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.068, 0.068, 0.025, 24]} />
              <meshStandardMaterial color="#7E2B44" metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0, -0.014]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.006, 20]} />
              <meshStandardMaterial color="#0A0F1D" metalness={0.95} roughness={0.04} />
            </mesh>
            <mesh position={[0, 0, -0.018]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.004, 16]} />
              <meshStandardMaterial color="#1D4ED8" emissive="#2563EB" emissiveIntensity={0.25} metalness={0.9} roughness={0.05} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Edge-to-Edge Ceramic Shield Front Display */}
      <mesh position={[0, 0, 0.039]}>
        <boxGeometry args={[0.66, 1.38, 0.01]} />
        <meshStandardMaterial color="#080A0E" roughness={0.12} metalness={0.3} />
      </mesh>
      <TexturedScreen size={[0.62, 1.32]} position={[0, 0, 0.046]} texture={tex} emissiveIntensity={0.82} />
    </group>
  );
}

export const SmartphoneModel = BurgundyIphonePro;

/* ============================================================================
   REALISTIC ARCHITECTURAL LATTICE TOWER, TREES, GLASS WALLS & LOGOS
   ============================================================================ */

/** Helper: 3D Steel Strut Cylinder connecting two arbitrary 3D points */
function Strut3D({
  from,
  to,
  radius = 0.016,
  color = '#A6AEB8',
}: {
  from: [number, number, number];
  to: [number, number, number];
  radius?: number;
  color?: string;
}) {
  const { pos, quat, len } = React.useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const l = dir.length();
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { pos: [mid.x, mid.y, mid.z] as [number, number, number], quat: q, len: l };
  }, [from, to]);

  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[radius, radius, len, 8]} />
      <meshStandardMaterial color={color} metalness={0.82} roughness={0.3} />
    </mesh>
  );
}

/** Realistic 3D Tapered Steel Lattice 4G/5G Communications Tower (Real Cylinders, not 2D Lines!) */
export function LatticeCommsTower({
  position,
  height = 2.6,
  scale = 1,
  onClick,
}: {
  position: [number, number, number];
  height?: number;
  scale?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const levels = 5;
  const baseR = 0.28;
  const topR = 0.085;
  const corners: Array<[number, number]> = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];

  const getCorner = (lvl: number, idx: number): [number, number, number] => {
    const t = lvl / levels;
    const r = baseR + (topR - baseR) * t;
    return [corners[idx][0] * r, 0.1 + t * height, corners[idx][1] * r];
  };

  return (
    <group position={position} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Concrete Foundation Pad */}
      <ChamferedBox args={[0.74, 0.1, 0.74]} position={[0, 0.05, 0]} color="#9BA1A8" bevel={0.01} roughness={0.85} metalness={0.05} />
      {/* 4 Main Tapered Corner Steel Legs */}
      {corners.map((_, i) => (
        <Strut3D key={`leg-${i}`} from={getCorner(0, i)} to={getCorner(levels, i)} radius={0.018} color="#9BA3AE" />
      ))}
      {/* Horizontal Rings & Diagonal X-Bracing */}
      {Array.from({ length: levels }, (_, l) => (
        <React.Fragment key={`lvl-${l}`}>
          {corners.map((_, i) => {
            const next = (i + 1) % 4;
            return (
              <React.Fragment key={`seg-${i}`}>
                <Strut3D from={getCorner(l + 1, i)} to={getCorner(l + 1, next)} radius={0.01} color="#8D96A1" />
                <Strut3D from={getCorner(l, i)} to={getCorner(l + 1, next)} radius={0.008} color="#7D8691" />
                <Strut3D from={getCorner(l, next)} to={getCorner(l + 1, i)} radius={0.008} color="#7D8691" />
              </React.Fragment>
            );
          })}
        </React.Fragment>
      ))}
      {/* Upper Maintenance Ring Platform */}
      <mesh position={[0, 0.1 + height * 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.03, 16]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.78} roughness={0.32} />
      </mesh>
      {/* 3x White 5G Sector Panel Antennas */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
        <group key={i} position={[Math.cos(ang) * 0.16, 0.1 + height * 0.93, Math.sin(ang) * 0.16]} rotation={[0, -ang, 0]}>
          <ChamferedBox args={[0.065, 0.44, 0.14]} color="#E5E7EB" bevel={0.008} roughness={0.32} metalness={0.15} />
        </group>
      ))}
      {/* Parabolic Microwave Drum Dish */}
      <group position={[0.15, 0.1 + height * 0.68, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.17, 0.06, 0.11, 20]} />
          <meshStandardMaterial color="#D6DBE0" roughness={0.35} metalness={0.35} />
        </mesh>
      </group>
      {/* Lightning Rod + Aviation Obstruction Beacon */}
      <mesh position={[0, 0.1 + height + 0.18, 0]}>
        <cylinderGeometry args={[0.008, 0.014, 0.36, 8]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.1 + height + 0.36, 0]}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

/** Realistic Glass-Door Server Rack Cabinet */
export function ServerRackCabinet({
  position,
  rotationY = 0,
  height = 1.9,
  accentColor = '#10B981',
  texture,
  onClick,
}: {
  position: [number, number, number];
  rotationY?: number;
  height?: number;
  accentColor?: string;
  texture: THREE.Texture;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} onClick={onClick as unknown as (e: unknown) => void}>
      <ChamferedBox args={[0.98, 0.08, 0.98]} position={[0, 0.04, 0]} color="#161B22" bevel={0.01} metalness={0.7} roughness={0.35} />
      <ChamferedBox args={[0.92, height, 0.92]} position={[0, 0.08 + height / 2, 0]} color="#181D25" bevel={0.01} roughness={0.36} metalness={0.62} />
      <TexturedScreen size={[0.78, height * 0.88]} position={[0, 0.08 + height / 2, 0.465]} texture={texture} emissiveIntensity={0.45} />
      <mesh position={[0, 0.08 + height + 0.015, 0.43]}>
        <boxGeometry args={[0.84, 0.02, 0.03]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.75} />
      </mesh>
    </group>
  );
}

/** Realistic Architectural Scale-Model Tree (Multi-branch Trunk + Botanical Multi-Clump Canopy, NOT Lollipop Spheres!) */
export function RealisticTree({
  position,
  scale = 1,
  variant = 'olive',
}: {
  position: [number, number, number];
  scale?: number;
  variant?: 'olive' | 'lush' | 'dark';
}) {
  const palette =
    variant === 'lush'
      ? ['#4A6B3C', '#567B45', '#3D5B32', '#648B51', '#486839']
      : variant === 'dark'
        ? ['#32442D', '#3D5236', '#2A3925', '#465D3E', '#35482F']
        : ['#4B623D', '#587248', '#3F5333', '#637E52', '#475C3A'];

  const clumps: Array<{ pos: [number, number, number]; r: number; sx: number; sy: number; sz: number; rot: number; ci: number }> = [
    { pos: [0, 0.56, 0], r: 0.16, sx: 1.25, sy: 0.92, sz: 1.15, rot: 0.3, ci: 0 },
    { pos: [0.13, 0.48, 0.09], r: 0.125, sx: 1.15, sy: 0.85, sz: 1.05, rot: 1.1, ci: 1 },
    { pos: [-0.12, 0.5, 0.07], r: 0.13, sx: 1.1, sy: 0.9, sz: 1.1, rot: 2.0, ci: 2 },
    { pos: [0.06, 0.47, -0.12], r: 0.12, sx: 1.2, sy: 0.88, sz: 1.0, rot: 0.7, ci: 3 },
    { pos: [-0.08, 0.54, -0.09], r: 0.115, sx: 1.05, sy: 0.95, sz: 1.15, rot: 1.7, ci: 4 },
    { pos: [0.02, 0.68, 0.02], r: 0.11, sx: 1.15, sy: 0.82, sz: 1.1, rot: 2.5, ci: 1 },
    { pos: [-0.03, 0.61, 0.11], r: 0.1, sx: 1.0, sy: 0.86, sz: 1.05, rot: 0.4, ci: 3 },
  ];

  return (
    <group position={position} scale={scale}>
      {/* Tree soil/planter curb */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <cylinderGeometry args={[0.14, 0.15, 0.03, 12]} />
        <meshStandardMaterial color="#3F3A34" roughness={0.95} />
      </mesh>
      {/* Main organic trunk + primary branches */}
      <mesh position={[0, 0.21, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.038, 0.42, 8]} />
        <meshStandardMaterial color="#4D3A2D" roughness={0.94} />
      </mesh>
      <mesh position={[0.055, 0.36, 0.03]} rotation={[0.25, 0, -0.45]} castShadow>
        <cylinderGeometry args={[0.012, 0.02, 0.18, 7]} />
        <meshStandardMaterial color="#4D3A2D" roughness={0.94} />
      </mesh>
      <mesh position={[-0.05, 0.37, -0.03]} rotation={[-0.2, 0, 0.42]} castShadow>
        <cylinderGeometry args={[0.012, 0.02, 0.18, 7]} />
        <meshStandardMaterial color="#4D3A2D" roughness={0.94} />
      </mesh>
      {/* Multi-lobed natural foliage crown */}
      {clumps.map((cl, i) => (
        <mesh
          key={i}
          position={cl.pos}
          scale={[cl.sx, cl.sy, cl.sz]}
          rotation={[cl.rot * 0.4, cl.rot, cl.rot * 0.2]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[cl.r, 1]} />
          <meshStandardMaterial color={palette[cl.ci]} roughness={0.9} metalness={0.02} flatShading />
        </mesh>
      ))}
    </group>
  );
}

/** Sculpted 3D Python Logo (Cobalt Blue #3776AB + Warm Gold #FFD43B) */
export function Python3DLogo({
  position = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  const { blueGeo, goldGeo } = React.useMemo(() => {
    const makeSnake = () => {
      const s = new THREE.Shape();
      s.moveTo(-0.34, 0.22);
      s.lineTo(-0.34, 0.44);
      s.quadraticCurveTo(-0.34, 0.56, -0.18, 0.56);
      s.lineTo(0.22, 0.56);
      s.quadraticCurveTo(0.36, 0.56, 0.36, 0.42);
      s.lineTo(0.36, 0.04);
      s.quadraticCurveTo(0.36, -0.08, 0.22, -0.08);
      s.lineTo(-0.18, -0.08);
      s.quadraticCurveTo(-0.32, -0.08, -0.32, -0.22);
      s.lineTo(-0.32, -0.36);
      s.lineTo(-0.48, -0.36);
      s.quadraticCurveTo(-0.56, -0.36, -0.56, -0.2);
      s.lineTo(-0.56, 0.12);
      s.quadraticCurveTo(-0.56, 0.22, -0.44, 0.22);
      s.lineTo(-0.04, 0.22);
      s.lineTo(-0.04, 0.28);
      s.lineTo(-0.34, 0.28);
      s.closePath();

      const g = new THREE.ExtrudeGeometry(s, {
        depth: 0.18,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 3,
      });
      g.center();
      return g;
    };

    const g1 = makeSnake();
    const g2 = makeSnake();
    g2.rotateZ(Math.PI);
    return { blueGeo: g1, goldGeo: g2 };
  }, []);

  React.useEffect(() => {
    return () => {
      blueGeo.dispose();
      goldGeo.dispose();
    };
  }, [blueGeo, goldGeo]);

  return (
    <group position={position} scale={scale}>
      <mesh geometry={blueGeo} position={[-0.08, 0.1, 0.03]} castShadow>
        <meshStandardMaterial color="#3776AB" roughness={0.18} metalness={0.35} envMapIntensity={1.5} />
      </mesh>
      <mesh position={[-0.18, 0.42, 0.14]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
      </mesh>
      <mesh geometry={goldGeo} position={[0.08, -0.1, -0.03]} castShadow>
        <meshStandardMaterial color="#E5B93C" roughness={0.18} metalness={0.38} envMapIntensity={1.5} />
      </mesh>
      <mesh position={[0.18, -0.42, 0.08]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
      </mesh>
    </group>
  );
}

/** 3D React Orbital Atom Symbol */
export function ReactAtom3D({
  position = [0, 0, 0],
  scale = 1,
  color = '#5CCFEE',
}: {
  position?: [number, number, number];
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow>
        <sphereGeometry args={[0.12, 18, 18]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.85} roughness={0.15} metalness={0.2} />
      </mesh>
      {[0, Math.PI / 3, -Math.PI / 3].map((ang, i) => (
        <mesh key={i} rotation={[Math.PI / 2.6, 0, ang]} castShadow>
          <torusGeometry args={[0.48, 0.028, 12, 36]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={0.18} metalness={0.35} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/** Stacked Metallic / Translucent Database Discs (Matches ref_04, ref_06, ref_07) */
export function DatabaseDrum3D({
  position = [0, 0, 0],
  color = '#2B5B84',
  ringColor = '#93C5FD',
  scale = 1,
  layers = 5,
  translucent = false,
  glowColor,
  onClick,
}: {
  position?: [number, number, number];
  color?: string;
  ringColor?: string;
  scale?: number;
  layers?: number;
  translucent?: boolean;
  glowColor?: string;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  return (
    <group position={position} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      {Array.from({ length: layers }, (_, idx) => (
        <group key={idx} position={[0, idx * 0.21 + 0.1, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.44, 0.44, 0.16, 32]} />
            <meshStandardMaterial
              color={color}
              roughness={translucent ? 0.14 : 0.24}
              metalness={translucent ? 0.18 : 0.72}
              transparent={translucent}
              opacity={translucent ? 0.68 : 1}
              emissive={glowColor || '#000000'}
              emissiveIntensity={glowColor ? 0.32 : 0}
              envMapIntensity={1.4}
            />
          </mesh>
          <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.38, 0.43, 32]} />
            <meshStandardMaterial color={ringColor} roughness={0.22} metalness={0.85} />
          </mesh>
          <mesh position={[0.36, 0, 0.24]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial color={glowColor || '#10B981'} emissive={glowColor || '#10B981'} emissiveIntensity={1.1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Frameless Tempered Architectural Glass Partition Panel with Brushed Stainless Clamps (Matches ref_04, ref_07, ref_10) */
export function ZoneDivider({
  position = [0, 0, 0],
  rotationY = 0,
  length = 4.5,
  height = 1.85,
}: {
  position?: [number, number, number];
  rotationY?: number;
  length?: number;
  height?: number;
  label?: string;
  sub?: string;
  color?: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main Tempered Glass Sheet */}
      <mesh position={[0, height / 2 + 0.04, 0]} castShadow>
        <boxGeometry args={[0.032, height, length]} />
        <meshPhysicalMaterial
          color="#B5D3DC"
          roughness={0.05}
          metalness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.05}
          transparent
          opacity={0.28}
          reflectivity={0.95}
          envMapIntensity={1.8}
        />
      </mesh>
      {/* Subtle Green-Tint Polished Glass Edge Highlight */}
      <mesh position={[0, height + 0.04, 0]}>
        <boxGeometry args={[0.036, 0.015, length]} />
        <meshStandardMaterial color="#8EB6BA" roughness={0.1} metalness={0.2} transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, height / 2 + 0.04, length / 2]}>
        <boxGeometry args={[0.036, height, 0.015]} />
        <meshStandardMaterial color="#8EB6BA" roughness={0.1} metalness={0.2} transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, height / 2 + 0.04, -length / 2]}>
        <boxGeometry args={[0.036, height, 0.015]} />
        <meshStandardMaterial color="#8EB6BA" roughness={0.1} metalness={0.2} transparent opacity={0.75} />
      </mesh>
      {/* Brushed Stainless-Steel Floor Clamps */}
      {[-length * 0.38, length * 0.38].map((cz, i) => (
        <ChamferedBox
          key={i}
          args={[0.11, 0.09, 0.14]}
          position={[0, 0.045, cz]}
          color="#A3AAB2"
          bevel={0.008}
          metalness={0.88}
          roughness={0.24}
        />
      ))}
    </group>
  );
}

/** Precision 3D Security Gate Blade (Kept for backward compatibility) */
export function SecurityGateBlade({
  position,
  title,
  subtitle,
  accentColor = '#10B981',
  proposed = false,
  onClick,
}: {
  position: [number, number, number];
  title: string;
  subtitle: string;
  accentColor?: string;
  proposed?: boolean;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  return (
    <group position={position} onClick={onClick as unknown as (e: unknown) => void}>
      <ChamferedBox args={[0.42, 0.06, 2.02]} position={[0, 0.03, 0]} color="#334155" bevel={0.008} />
      <ChamferedBox
        args={[0.28, 1.55, 1.85]}
        position={[0, 0.82, 0]}
        color={proposed ? '#292014' : '#16202C'}
        bevel={0.01}
        metalness={0.65}
        roughness={0.28}
        transparent={proposed}
        opacity={proposed ? 0.85 : 1}
      />
      <PlaquePlate
        title={title}
        subtitle={subtitle}
        accentColor={accentColor}
        size={[1.08, 0.36]}
        position={[0, 0.9, 0.96]}
      />
    </group>
  );
}
