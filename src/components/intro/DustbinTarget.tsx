import * as React from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { WebGLErrorBoundary } from '../three/SceneShell';

export interface DustbinTargetProps {
  binRef: React.RefObject<HTMLDivElement>;
  filledCount: number;
}

function AutoCadWastebinMesh({ filledCount }: { filledCount: number }) {
  const groupRef = React.useRef<THREE.Group>(null);

  const basketGeo = React.useMemo(() => new THREE.CylinderGeometry(0.92, 0.62, 1.35, 16, 3, true), []);
  const edgesGeo = React.useMemo(() => new THREE.EdgesGeometry(basketGeo, 8), [basketGeo]);

  React.useEffect(() => {
    return () => {
      basketGeo.dispose();
      edgesGeo.dispose();
    };
  }, [basketGeo, edgesGeo]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.55;
    }
  });

  const ringRadii = [
    { y: 0.25, r: 0.69 },
    { y: 0.58, r: 0.76 },
    { y: 0.92, r: 0.84 },
    { y: 1.22, r: 0.9 },
  ];

  return (
    <group position={[0, -0.58, 0]}>
      {/* AutoCAD Floor Alignment Crosshair Guides */}
      <Line points={[[-1.35, 0.01, 0], [1.35, 0.01, 0]]} color="#7C2D12" lineWidth={1.1} />
      <Line points={[[0, 0.01, -1.35], [0, 0.01, 1.35]]} color="#0F766E" lineWidth={1.1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[1.05, 1.08, 32]} />
        <meshBasicMaterial color="#5C5144" transparent opacity={0.45} />
      </mesh>

      <group ref={groupRef}>
        {/* Semi-translucent dark steel mesh walls */}
        <mesh geometry={basketGeo} position={[0, 0.68, 0]}>
          <meshStandardMaterial
            color="#3B332B"
            metalness={0.75}
            roughness={0.35}
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Crisp 3D AutoCAD Wireframe Cage */}
        <lineSegments geometry={edgesGeo} position={[0, 0.68, 0]}>
          <lineBasicMaterial color="#2A231C" />
        </lineSegments>

        {/* Machined Top Rim & Solid Steel Base */}
        <mesh position={[0, 1.355, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.92, 0.036, 8, 28]} />
          <meshStandardMaterial color="#3A3128" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.032, 8, 24]} />
          <meshStandardMaterial color="#2C251E" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.61, 0.61, 0.03, 16]} />
          <meshStandardMaterial color="#2E2720" metalness={0.65} roughness={0.45} />
        </mesh>

        {/* Structural CAD Horizontal Wire Hoops */}
        {ringRadii.map((ring) => (
          <mesh key={ring.y} position={[0, ring.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[ring.r, 0.015, 6, 24]} />
            <meshStandardMaterial color="#4D4236" metalness={0.82} roughness={0.32} />
          </mesh>
        ))}

        {/* Crumpled 3D Archival Papers Accumulating Inside */}
        {filledCount >= 1 && (
          <mesh position={[-0.18, 0.42, 0.08]} rotation={[0.3, 0.6, 0.2]}>
            <dodecahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#EAE0CE" roughness={0.88} flatShading />
          </mesh>
        )}
        {filledCount >= 2 && (
          <mesh position={[0.2, 0.56, -0.08]} rotation={[-0.4, 0.2, 0.5]}>
            <dodecahedronGeometry args={[0.31, 0]} />
            <meshStandardMaterial color="#F2EAE0" roughness={0.88} flatShading />
          </mesh>
        )}
        {filledCount >= 3 && (
          <mesh position={[0, 0.78, 0.04]} rotation={[0.2, -0.5, -0.3]}>
            <dodecahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial color="#E5D8C0" roughness={0.88} flatShading />
          </mesh>
        )}
      </group>
    </group>
  );
}

/**
 * 3D AutoCAD Wireframe + Steel Wastepaper Basket positioned at bottom-center.
 * Hidden during initial newspaper & photo-dump phases; slides into view ONLY
 * after each scenario completes to catch the thrown papers.
 */
export const DustbinTarget: React.FC<DustbinTargetProps> = ({ binRef, filledCount }) => {
  return (
    <div
      ref={binRef}
      data-dustbin="true"
      style={{ visibility: 'hidden', opacity: 0, willChange: 'transform, filter, opacity' }}
      className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-[2] w-[176px] h-[146px] flex flex-col items-center justify-end blur-[0.8px] select-none"
    >
      <div className="w-[176px] h-[132px]">
        <WebGLErrorBoundary
          fallback={
            <div className="w-full h-full flex items-center justify-center font-mono text-[9px] text-[#5C5144]">
              [CAD BIN]
            </div>
          }
        >
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 2.15, 3.2], fov: 32, near: 0.1, far: 40 }}
            gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
            style={{ background: 'transparent' }}
          >
            <ambientLight intensity={0.95} color="#FFFBF4" />
            <directionalLight position={[4, 7, 5]} intensity={1.35} color="#FFF7E8" />
            <directionalLight position={[-4, 3, -3]} intensity={0.55} color="#D8E2EC" />
            <AutoCadWastebinMesh filledCount={filledCount} />
          </Canvas>
        </WebGLErrorBoundary>
      </div>
      <span className="font-mono text-[8px] tracking-[0.2em] text-[#5C5144] -mt-1 font-semibold">
        3D CAD BIN // ARCHIVE
      </span>
    </div>
  );
};
