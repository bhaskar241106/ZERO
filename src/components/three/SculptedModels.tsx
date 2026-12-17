import * as React from 'react';
import * as THREE from 'three';
import {
  CadBox,
  CadCylinder,
  ChamferedBox,
  TexturedScreen,
} from './CadPrimitives';
import {
  getBrushedMetalBump,
  getHoneycombMeshBump,
  getPolymerStippleBump,
} from './PbrMaterialMaps';
import {
  getPoliceDoorTexture,
  getServerRackTexture,
  getSpectrumTexture,
} from './ProceduralTextures';

/** Curved Fiber/Coax Tube Cable using CatmullRomCurve3 + TubeGeometry */
export function CurvedTubeCable({
  points,
  radius = 0.015,
  color = '#38BDF8',
}: {
  points: Array<[number, number, number]>;
  radius?: number;
  color?: string;
}) {
  const geo = React.useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 22, radius, 8, false);
  }, [points, radius]);

  React.useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.22} />
    </mesh>
  );
}

/** Realistic Multi-Spoke Automotive Wheel + Tire Tread + Brake Rotor */
function AutomotiveWheel({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Rubber Tire */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.095, 0.095, 0.068, 24]} />
        <meshStandardMaterial color="#16181D" roughness={0.86} metalness={0.05} />
      </mesh>
      {/* Tire Sidewall Bevel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.072, 0.072, 0.072, 20]} />
        <meshStandardMaterial color="#1E2229" roughness={0.78} />
      </mesh>
      {/* Alloy Rim Dish */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.056, 0.056, 0.075, 18]} />
        <meshStandardMaterial color="#B8C0C8" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* 5-Spoke Alloy Star + Center Hub Cap */}
      {[0, 1, 2, 3, 4].map((s) => {
        const ang = (s / 5) * Math.PI * 2;
        return (
          <mesh
            key={s}
            position={[position[0] > 0 ? 0.039 : -0.039, Math.sin(ang) * 0.028, Math.cos(ang) * 0.028]}
            rotation={[ang, 0, 0]}
          >
            <boxGeometry args={[0.008, 0.011, 0.052]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.95} roughness={0.14} />
          </mesh>
        );
      })}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.016, 0.016, 0.079, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}

/**
 * 1. REAL-WORLD MULTI-PART EMERGENCY VEHICLE
 *    - 'police': Ford Police Interceptor Utility SUV (Push-bar, black/white doors, wheel-wells, side mirrors, lightbar)
 *    - 'ambulance': Type-I / Sprinter Modular Ambulance (Cab nose, tall rescue box, red/white livery, dual rear lights)
 */
export function SculptedEmergencyVehicle({
  position = [0, 0, 0],
  rotationY = 0,
  variant = 'police',
  scale = 1,
  onClick,
}: {
  position?: [number, number, number];
  rotationY?: number;
  variant?: 'police' | 'ambulance';
  scale?: number;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const isAmb = variant === 'ambulance';
  const doorTex = React.useMemo(() => getPoliceDoorTexture(), []);

  // Side silhouette WITH real semicircular wheel-well arch cutouts!
  const { bodyGeo, cabinGlassGeo } = React.useMemo(() => {
    const s = new THREE.Shape();
    const wheelR = 0.112;
    const frontX = 0.32;
    const rearX = -0.32;

    s.moveTo(-0.52, 0.11);
    // Rear wheel arch cutout
    s.lineTo(rearX - wheelR, 0.11);
    s.absarc(rearX, 0.1, wheelR, Math.PI, 0, true);
    // Rocker sill between wheels
    s.lineTo(frontX - wheelR, 0.11);
    // Front wheel arch cutout
    s.absarc(frontX, 0.1, wheelR, Math.PI, 0, true);
    // Front bumper & long sculpted hood
    s.lineTo(0.51, 0.11);
    s.quadraticCurveTo(0.55, 0.18, 0.5, 0.26);
    s.lineTo(0.21, 0.295);
    if (isAmb) {
      s.lineTo(0.06, 0.42);
      s.lineTo(0.02, 0.42);
      s.lineTo(0.02, 0.5);
      s.lineTo(-0.52, 0.5);
      s.lineTo(-0.54, 0.14);
    } else {
      s.lineTo(0.03, 0.42);
      s.lineTo(-0.4, 0.405);
      s.lineTo(-0.51, 0.27);
      s.lineTo(-0.53, 0.13);
    }
    s.closePath();

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 3,
    });
    g.center();
    g.rotateY(-Math.PI / 2); // +Z forward

    // Tinted wrap-around glasshouse
    const gs = new THREE.Shape();
    gs.moveTo(-0.37, 0.29);
    gs.lineTo(0.21, 0.29);
    gs.lineTo(0.065, 0.415);
    gs.lineTo(-0.37, 0.405);
    gs.closePath();
    const gg = new THREE.ExtrudeGeometry(gs, { depth: 0.43, bevelEnabled: false });
    gg.center();
    gg.rotateY(-Math.PI / 2);

    return { bodyGeo: g, cabinGlassGeo: gg };
  }, [isAmb]);

  React.useEffect(() => {
    return () => {
      bodyGeo.dispose();
      cabinGlassGeo.dispose();
    };
  }, [bodyGeo, cabinGlassGeo]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Main Sculpted Automotive Body with Wheel Wells */}
      <mesh geometry={bodyGeo} position={[0, 0.25, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={isAmb ? '#EAECEF' : '#161A20'}
          roughness={0.22}
          metalness={0.45}
          clearcoat={0.85}
          clearcoatRoughness={0.14}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Dark Glossy Greenhouse Windows */}
      {!isAmb ? (
        <mesh geometry={cabinGlassGeo} position={[0, 0.345, -0.05]}>
          <meshPhysicalMaterial color="#0A1018" roughness={0.05} metalness={0.2} clearcoat={1} reflectivity={0.95} envMapIntensity={1.8} />
        </mesh>
      ) : (
        <mesh position={[0, 0.35, 0.17]} rotation={[-0.58, 0, 0]}>
          <boxGeometry args={[0.41, 0.14, 0.03]} />
          <meshPhysicalMaterial color="#0A1018" roughness={0.06} metalness={0.2} clearcoat={1} />
        </mesh>
      )}

      {/* White Police Doors + Crisp Emblem OR Ambulance Red Rescue Stripe */}
      {!isAmb ? (
        <>
          <mesh position={[0.232, 0.23, -0.02]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.44, 0.18]} />
            <meshStandardMaterial map={doorTex} roughness={0.25} metalness={0.2} />
          </mesh>
          <mesh position={[-0.232, 0.23, -0.02]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.44, 0.18]} />
            <meshStandardMaterial map={doorTex} roughness={0.25} metalness={0.2} />
          </mesh>
          {/* Steel Front Push-Bar / Bull Bar */}
          <group position={[0, 0.17, 0.56]}>
            <mesh position={[-0.1, 0, 0]}><boxGeometry args={[0.02, 0.12, 0.035]} /><meshStandardMaterial color="#1F242D" metalness={0.7} roughness={0.35} /></mesh>
            <mesh position={[0.1, 0, 0]}><boxGeometry args={[0.02, 0.12, 0.035]} /><meshStandardMaterial color="#1F242D" metalness={0.7} roughness={0.35} /></mesh>
            <mesh position={[0, 0.04, 0.01]}><boxGeometry args={[0.24, 0.018, 0.02]} /><meshStandardMaterial color="#1F242D" metalness={0.7} roughness={0.35} /></mesh>
            <mesh position={[0, -0.02, 0.01]}><boxGeometry args={[0.24, 0.018, 0.02]} /><meshStandardMaterial color="#1F242D" metalness={0.7} roughness={0.35} /></mesh>
          </group>
        </>
      ) : (
        <>
          <mesh position={[0, 0.24, -0.18]}>
            <boxGeometry args={[0.465, 0.055, 0.62]} />
            <meshStandardMaterial color="#C82828" roughness={0.3} metalness={0.25} />
          </mesh>
          {/* Ambulance Roof AC Pod */}
          <ChamferedBox args={[0.26, 0.045, 0.28]} position={[0, 0.525, -0.25]} color="#D6DBE0" bevel={0.01} roughness={0.4} />
        </>
      )}

      {/* Side Rearview Mirrors */}
      {[-0.245, 0.245].map((mx, i) => (
        <mesh key={i} position={[mx, 0.31, 0.15]}>
          <boxGeometry args={[0.045, 0.03, 0.035]} />
          <meshStandardMaterial color="#161A20" roughness={0.35} />
        </mesh>
      ))}

      {/* Lower Rocker / Bumper Trim + Front Mesh Grille */}
      <mesh position={[0, 0.18, 0.535]}>
        <boxGeometry args={[0.25, 0.075, 0.025]} />
        <meshStandardMaterial color="#101318" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.095, 0]}>
        <boxGeometry args={[0.41, 0.04, 0.98]} />
        <meshStandardMaterial color="#12151B" roughness={0.7} />
      </mesh>

      {/* Low-Profile Aerodynamic Red/Blue Roof Lightbar */}
      <group position={[0, isAmb ? 0.525 : 0.455, isAmb ? 0.02 : 0.0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.31, 0.026, 0.07]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.2} />
        </mesh>
        <mesh position={[-0.085, 0.004, 0]}>
          <boxGeometry args={[0.12, 0.024, 0.074]} />
          <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={1.55} roughness={0.1} />
        </mesh>
        <mesh position={[0.085, 0.004, 0]}>
          <boxGeometry args={[0.12, 0.024, 0.074]} />
          <meshStandardMaterial color="#2563EB" emissive="#3B82F6" emissiveIntensity={1.55} roughness={0.1} />
        </mesh>
      </group>

      {/* Headlights & Taillights */}
      {[-0.16, 0.16].map((hx, i) => (
        <React.Fragment key={i}>
          <mesh position={[hx, 0.2, 0.538]}>
            <boxGeometry args={[0.072, 0.032, 0.016]} />
            <meshStandardMaterial color="#FEFCE8" emissive="#FEF08A" emissiveIntensity={1.3} roughness={0.1} />
          </mesh>
          <mesh position={[hx, 0.22, -0.542]}>
            <boxGeometry args={[0.068, 0.036, 0.016]} />
            <meshStandardMaterial color="#DC2626" emissive="#EF4444" emissiveIntensity={1.1} roughness={0.15} />
          </mesh>
        </React.Fragment>
      ))}

      {/* 4 Recessed Multi-Spoke Wheels */}
      <AutomotiveWheel position={[-0.215, 0.095, 0.32]} />
      <AutomotiveWheel position={[0.215, 0.095, 0.32]} />
      <AutomotiveWheel position={[-0.215, 0.095, -0.32]} />
      <AutomotiveWheel position={[0.215, 0.095, -0.32]} />
    </group>
  );
}

/**
 * 2. REAL 42U SERVER RACK (Enclosed Glass/Mesh Cabinet OR Open Aluminum Cage)
 */
export function SculptedServerRack({
  position = [0, 0, 0],
  rotationY = 0,
  height = 1.95,
  accentColor = '#10B981',
  variant = 'enclosed',
  onClick,
}: {
  position?: [number, number, number];
  rotationY?: number;
  height?: number;
  accentColor?: string;
  variant?: 'enclosed' | 'open';
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const metalBump = React.useMemo(() => getBrushedMetalBump(), []);
  const meshBump = React.useMemo(() => getHoneycombMeshBump(), []);
  const rackTex = React.useMemo(() => getServerRackTexture(), []);
  const isOpen = variant === 'open';
  const frameCol = isOpen ? '#A5ACB4' : '#1E232B';
  const blades = 6;

  return (
    <group position={position} rotation={[0, rotationY, 0]} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Steel Plinth + Leveling Feet */}
      <ChamferedBox args={[1.02, 0.07, 1.02]} position={[0, 0.055, 0]} color={frameCol} bevel={0.01} metalness={0.75} roughness={0.32} />
      {[[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]].map(([fx, fz], i) => (
        <mesh key={i} position={[fx, 0.015, fz]}>
          <cylinderGeometry args={[0.036, 0.044, 0.03, 12]} />
          <meshStandardMaterial color="#7C8591" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* 4 Vertical Structural Rack Rails */}
      {[[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].map(([rx, rz], i) => (
        <mesh key={i} position={[rx, 0.09 + height / 2, rz]} castShadow>
          <boxGeometry args={[0.055, height, 0.055]} />
          <meshStandardMaterial color={frameCol} bumpMap={metalBump} bumpScale={0.006} metalness={0.84} roughness={0.26} />
        </mesh>
      ))}

      {/* Top Roof Frame */}
      <ChamferedBox args={[1.0, 0.07, 1.0]} position={[0, 0.12 + height, 0]} color={frameCol} bevel={0.01} metalness={0.82} roughness={0.28} />

      {/* Side & Rear Panels (Mesh for Enclosed, Glass/Open for Open Cage) */}
      {!isOpen ? (
        <>
          <mesh position={[0, 0.09 + height / 2, -0.46]}>
            <boxGeometry args={[0.88, height * 0.96, 0.025]} />
            <meshStandardMaterial color="#181C23" bumpMap={meshBump} bumpScale={0.022} metalness={0.7} roughness={0.38} />
          </mesh>
          <mesh position={[-0.46, 0.09 + height / 2, 0]}>
            <boxGeometry args={[0.025, height * 0.96, 0.88]} />
            <meshStandardMaterial color="#1A1F27" bumpMap={metalBump} bumpScale={0.006} metalness={0.75} roughness={0.34} />
          </mesh>
          <mesh position={[0.46, 0.09 + height / 2, 0]}>
            <boxGeometry args={[0.025, height * 0.96, 0.88]} />
            <meshStandardMaterial color="#1A1F27" bumpMap={metalBump} bumpScale={0.006} metalness={0.75} roughness={0.34} />
          </mesh>
        </>
      ) : (
        <mesh position={[0, 0.09 + height / 2, 0]}>
          <boxGeometry args={[0.92, height * 0.96, 0.92]} />
          <meshPhysicalMaterial color="#B5D3DC" roughness={0.05} metalness={0.14} clearcoat={1} transparent opacity={0.18} />
        </mesh>
      )}

      {/* Server Blades / Patch Switches */}
      {Array.from({ length: isOpen ? 3 : blades }, (_, i) => {
        const y = isOpen ? height - 0.16 - i * 0.24 : 0.24 + i * ((height - 0.24) / blades);
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.82, 0.17, 0.84]} />
              <meshStandardMaterial color="#161B23" bumpMap={meshBump} bumpScale={0.014} metalness={0.7} roughness={0.32} />
            </mesh>
            <mesh position={[-0.37, 0, 0.43]}><boxGeometry args={[0.025, 0.11, 0.04]} /><meshStandardMaterial color="#9CA3AF" metalness={0.9} roughness={0.2} /></mesh>
            <mesh position={[0.37, 0, 0.43]}><boxGeometry args={[0.025, 0.11, 0.04]} /><meshStandardMaterial color="#9CA3AF" metalness={0.9} roughness={0.2} /></mesh>
            <TexturedScreen size={[0.64, 0.13]} position={[0, 0, 0.425]} texture={rackTex} emissiveIntensity={0.48} />
            <mesh position={[0.29, 0.045, 0.43]}>
              <sphereGeometry args={[0.013, 8, 8]} />
              <meshStandardMaterial color={i === 1 ? '#F59E0B' : accentColor} emissive={i === 1 ? '#F59E0B' : accentColor} emissiveIntensity={1.6} />
            </mesh>
          </group>
        );
      })}

      {/* Bundled Optical Fiber Patch Cables */}
      <CurvedTubeCable
        points={[[0.22, 0.35, 0.44], [0.36, 0.65, 0.5], [0.34, height * 0.72, 0.49], [0.2, height * 0.85, 0.44]]}
        radius={0.013}
        color="#38BDF8"
      />
      <CurvedTubeCable
        points={[[-0.2, 0.45, 0.44], [-0.35, 0.85, 0.5], [-0.3, height * 0.78, 0.48], [-0.16, height * 0.9, 0.44]]}
        radius={0.013}
        color="#F59E0B"
      />
    </group>
  );
}

/**
 * 3. ERGONOMIC MESH EOC OPERATOR CHAIR (Matches ref_03)
 */
export function SculptedOperatorChair({
  position = [0, 0, 0],
  rotationY = 0,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.042, 0.36, 12]} />
        <meshStandardMaterial color="#374151" metalness={0.85} roughness={0.28} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, ang, 0]}>
            <mesh position={[0, 0.075, 0.14]} rotation={[0.14, 0, 0]}>
              <boxGeometry args={[0.036, 0.03, 0.27]} />
              <meshStandardMaterial color="#4B5563" metalness={0.78} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.03, 0.26]} rotation={[0, Math.PI / 2, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 0.028, 12]} />
              <meshStandardMaterial color="#111827" roughness={0.7} />
            </mesh>
          </group>
        );
      })}
      <ChamferedBox args={[0.5, 0.075, 0.46]} position={[0, 0.45, 0]} color="#1D222B" bevel={0.024} roughness={0.78} metalness={0.08} />
      <ChamferedBox args={[0.45, 0.56, 0.048]} position={[0, 0.78, 0.22]} rotation={[-0.12, 0, 0]} color="#262C36" bevel={0.018} roughness={0.72} metalness={0.18} />
      <ChamferedBox args={[0.26, 0.12, 0.045]} position={[0, 1.13, 0.26]} rotation={[0.1, 0, 0]} color="#1D222B" bevel={0.015} roughness={0.75} />
      {[-0.26, 0.26].map((ax, i) => (
        <group key={i} position={[ax, 0.56, 0.02]}>
          <mesh position={[0, -0.05, 0.05]}><boxGeometry args={[0.03, 0.16, 0.035]} /><meshStandardMaterial color="#374151" metalness={0.7} roughness={0.35} /></mesh>
          <ChamferedBox args={[0.06, 0.03, 0.26]} position={[0, 0.04, 0]} color="#14181F" bevel={0.01} roughness={0.65} />
        </group>
      ))}
    </group>
  );
}

/**
 * 4. CURVED BRUSHED-ALUMINUM U-ARCH SECURITY PORTAL (Matches ref_09!)
 */
export function SculptedSecurityPortal({
  position,
  accentColor = '#10B981',
  proposed = false,
  onClick,
}: {
  position: [number, number, number];
  title?: string;
  subtitle?: string;
  accentColor?: string;
  proposed?: boolean;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const metalBump = React.useMemo(() => getBrushedMetalBump(), []);

  const { outerGeo, innerGlowGeo } = React.useMemo(() => {
    const buildArch = (outerR: number, innerR: number, legH: number, depth: number) => {
      const s = new THREE.Shape();
      s.moveTo(-outerR, 0);
      s.lineTo(-outerR, legH);
      s.absarc(0, legH, outerR, Math.PI, 0, true);
      s.lineTo(outerR, 0);
      s.lineTo(innerR, 0);
      s.lineTo(innerR, legH);
      s.absarc(0, legH, innerR, 0, Math.PI, false);
      s.lineTo(-innerR, 0);
      s.closePath();

      const g = new THREE.ExtrudeGeometry(s, {
        depth,
        bevelEnabled: true,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        bevelSegments: 2,
      });
      g.center();
      g.rotateY(Math.PI / 2); // span along Z, thin along X
      return g;
    };
    return {
      outerGeo: buildArch(0.95, 0.74, 1.02, 0.24),
      innerGlowGeo: buildArch(0.75, 0.67, 1.02, 0.16),
    };
  }, []);

  React.useEffect(() => {
    return () => {
      outerGeo.dispose();
      innerGlowGeo.dispose();
    };
  }, [outerGeo, innerGlowGeo]);

  return (
    <group position={position} onClick={onClick as unknown as (e: unknown) => void}>
      {/* Steel Mounting Clamps on Floor Rails */}
      {[-0.85, 0.85].map((rz, i) => (
        <ChamferedBox key={i} args={[0.38, 0.08, 0.32]} position={[0, 0.04, rz]} color="#525B66" bevel={0.008} metalness={0.85} roughness={0.28} />
      ))}
      {/* Brushed Aluminum U-Arch Housing */}
      <mesh geometry={outerGeo} position={[0, 1.02, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color={proposed ? '#8D877E' : '#9AA2AC'}
          bumpMap={metalBump}
          bumpScale={0.008}
          metalness={0.86}
          roughness={0.24}
        />
      </mesh>
      {/* Inner Acrylic Diffuser LED Strip */}
      <mesh geometry={innerGlowGeo} position={[0, 1.0, 0]}>
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={proposed ? 1.15 : 1.4}
          roughness={0.18}
          transparent
          opacity={0.88}
        />
      </mesh>
    </group>
  );
}

/**
 * 5. TECH STACK LOGOS & HARDWARE BENCH MODELS
 */
export function LightningBolt3D({
  position = [0, 0, 0],
  color = '#10B981',
  scale = 1,
}: {
  position?: [number, number, number];
  color?: string;
  scale?: number;
}) {
  const geo = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.08, 0.55);
    s.lineTo(-0.28, 0.02);
    s.lineTo(0.02, 0.02);
    s.lineTo(-0.12, -0.55);
    s.lineTo(0.32, 0.08);
    s.lineTo(0.02, 0.08);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    g.center();
    return g;
  }, []);
  React.useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} position={position} scale={scale} castShadow>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={0.2} metalness={0.45} />
    </mesh>
  );
}

export function AndroidRobot3D({
  position = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.34, 24]} />
        <meshPhysicalMaterial color="#58B947" roughness={0.22} metalness={0.18} clearcoat={0.75} />
      </mesh>
      <mesh position={[0, 0.42, 0]} castShadow>
        <sphereGeometry args={[0.275, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#58B947" roughness={0.22} metalness={0.18} clearcoat={0.75} />
      </mesh>
      {[-0.1, 0.1].map((ex, i) => (
        <React.Fragment key={i}>
          <mesh position={[ex, 0.52, 0.23]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[ex * 1.4, 0.68, 0]} rotation={[0, 0, ex > 0 ? -0.42 : 0.42]}>
            <cylinderGeometry args={[0.014, 0.014, 0.18, 8]} />
            <meshStandardMaterial color="#58B947" roughness={0.24} />
          </mesh>
        </React.Fragment>
      ))}
      {[-0.36, 0.36].map((ax, i) => (
        <mesh key={i} position={[ax, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.065, 0.28, 14]} />
          <meshPhysicalMaterial color="#58B947" roughness={0.22} clearcoat={0.75} />
        </mesh>
      ))}
    </group>
  );
}

/** Realistic Sloped-Face Brushed-Aluminum Benchtop Diagnostic Instrument (Matches ref_10!) */
export function SculptedDiagnosticModule({
  position = [0, 0, 0],
  statusColor = '#10B981',
  onClick,
}: {
  position?: [number, number, number];
  statusColor?: string;
  onClick?: (e: THREE.Event & { stopPropagation: () => void }) => void;
}) {
  const stipple = React.useMemo(() => getPolymerStippleBump(), []);
  const brushed = React.useMemo(() => getBrushedMetalBump(), []);
  const screenTex = React.useMemo(() => getSpectrumTexture(), []);

  const geo = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.4, 0);
    s.lineTo(0.4, 0);
    s.lineTo(0.4, 0.12);
    s.lineTo(0.12, 0.34);
    s.lineTo(-0.4, 0.34);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.94,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    g.center();
    g.rotateY(-Math.PI / 2);
    return g;
  }, []);
  React.useEffect(() => () => geo.dispose(), [geo]);

  return (
    <group position={position} onClick={onClick as unknown as (e: unknown) => void}>
      <mesh geometry={geo} position={[0, 0.17, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8A919A" bumpMap={stipple} bumpScale={0.005} roughness={0.34} metalness={0.72} />
      </mesh>
      {/* Sloped Front Brushed Faceplate */}
      <mesh position={[0, 0.23, 0.26]} rotation={[-0.68, 0, 0]}>
        <boxGeometry args={[0.88, 0.28, 0.02]} />
        <meshStandardMaterial color="#464D57" bumpMap={brushed} bumpScale={0.006} roughness={0.32} metalness={0.75} />
      </mesh>
      {/* Recessed OLED Instrument Display */}
      <TexturedScreen size={[0.32, 0.17]} position={[-0.22, 0.245, 0.25]} rotation={[-0.68, 0, 0]} texture={screenTex} emissiveIntensity={0.65} />
      {/* Machined Silver Rotary Dial + Brass BNC Terminals */}
      <mesh position={[0.25, 0.27, 0.23]} rotation={[0.88, 0, 0]}>
        <cylinderGeometry args={[0.048, 0.048, 0.045, 18]} />
        <meshStandardMaterial color="#D1D5DB" metalness={0.92} roughness={0.18} />
      </mesh>
      {[0.08, 0.2, 0.32].map((bx, i) => (
        <mesh key={i} position={[bx, 0.18, 0.31]} rotation={[0.88, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.045, 12]} />
          <meshStandardMaterial color="#C89B3C" metalness={0.92} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0.06, 0.27, 0.23]}>
        <sphereGeometry args={[0.018, 10, 10]} />
        <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

/** Curved Gooseneck Tubular Streetlamp (`TubeGeometry`) */
export function CurvedStreetLamp({
  position = [0, 0, 0],
  rotationY = 0,
  height = 1.65,
}: {
  position?: [number, number, number];
  rotationY?: number;
  height?: number;
}) {
  const poleGeo = React.useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, height * 0.78, 0),
      new THREE.Vector3(0.08, height * 0.96, 0),
      new THREE.Vector3(0.32, height, 0),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.022, 8, false);
  }, [height]);
  React.useEffect(() => () => poleGeo.dispose(), [poleGeo]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={poleGeo} castShadow>
        <meshStandardMaterial color="#4B5563" metalness={0.85} roughness={0.28} />
      </mesh>
      <ChamferedBox args={[0.16, 0.032, 0.08]} position={[0.34, height - 0.01, 0]} color="#272C35" bevel={0.008} />
      <mesh position={[0.34, height - 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.12, 0.05]} />
        <meshStandardMaterial color="#FEF3C7" emissive="#FDE68A" emissiveIntensity={1.35} />
      </mesh>
    </group>
  );
}

/** Realistic Urban Cantilever Traffic Signal Post (Matches ref_02 & ref_05) */
export function TrafficSignalGantry({
  position = [0, 0, 0],
  rotationY = 0,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.03, 0.9, 10]} />
        <meshStandardMaterial color="#2C323B" metalness={0.8} roughness={0.32} />
      </mesh>
      <mesh position={[0.25, 0.85, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.016, 0.02, 0.52, 8]} />
        <meshStandardMaterial color="#2C323B" metalness={0.8} roughness={0.32} />
      </mesh>
      <group position={[0.35, 0.85, 0.03]}>
        <mesh><boxGeometry args={[0.075, 0.2, 0.06]} /><meshStandardMaterial color="#181C22" roughness={0.5} /></mesh>
        <mesh position={[0, 0.058, 0.032]}><sphereGeometry args={[0.018, 8, 8]} /><meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={1.5} /></mesh>
        <mesh position={[0, 0, 0.032]}><sphereGeometry args={[0.018, 8, 8]} /><meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.4} /></mesh>
        <mesh position={[0, -0.058, 0.032]}><sphereGeometry args={[0.018, 8, 8]} /><meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.4} /></mesh>
      </group>
    </group>
  );
}

/** Realistic Striped Sawhorse Road Barricade & Reflective Cones (Matches ref_05) */
export function RoadBarricadeProp({ position = [0, 0, 0], rotationY = 0 }: { position?: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.14, 0]} castShadow><boxGeometry args={[0.36, 0.07, 0.025]} /><meshStandardMaterial color="#EA580C" roughness={0.45} /></mesh>
      <mesh position={[0, 0.14, 0]}><boxGeometry args={[0.14, 0.072, 0.028]} /><meshStandardMaterial color="#F8FAFC" roughness={0.45} /></mesh>
      <mesh position={[-0.14, 0.09, 0]} rotation={[0.2, 0, 0]}><boxGeometry args={[0.025, 0.18, 0.025]} /><meshStandardMaterial color="#D1D5DB" metalness={0.7} /></mesh>
      <mesh position={[0.14, 0.09, 0]} rotation={[0.2, 0, 0]}><boxGeometry args={[0.025, 0.18, 0.025]} /><meshStandardMaterial color="#D1D5DB" metalness={0.7} /></mesh>
    </group>
  );
}
