import * as React from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, Lightformer, ContactShadows, Line } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RotateCcw, Layers, Tag, Orbit, Sun, Moon, ZoomIn, ZoomOut, Grid3X3 } from 'lucide-react';
import { useTheme } from '../../theme';

export type CameraPreset = 'ISOMETRIC' | 'TOP' | 'ELEVATION' | 'RESET';

export class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function CameraRig({
  preset,
  presetTrigger,
  isoPosition = [10, 7.5, 10],
  topPosition = [0.01, 14, 0.01],
  elevationPosition = [13, 2.5, 0.01],
  target = [0, 0, 0],
  minDistance = 0.35,
  maxDistance = 65,
  autoRotate = false,
}: {
  preset: CameraPreset;
  presetTrigger: number;
  isoPosition?: [number, number, number];
  topPosition?: [number, number, number];
  elevationPosition?: [number, number, number];
  target?: [number, number, number];
  minDistance?: number;
  maxDistance?: number;
  autoRotate?: boolean;
}) {
  const controlsRef = React.useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const targetPos = React.useRef(new THREE.Vector3(...isoPosition));
  const lookTarget = React.useRef(new THREE.Vector3(...target));
  const animating = React.useRef(false);

  React.useEffect(() => {
    switch (preset) {
      case 'TOP':
        targetPos.current.set(...topPosition);
        break;
      case 'ELEVATION':
        targetPos.current.set(...elevationPosition);
        break;
      case 'ISOMETRIC':
      case 'RESET':
      default:
        targetPos.current.set(...isoPosition);
        break;
    }
    lookTarget.current.set(...target);
    animating.current = true;
  }, [preset, presetTrigger, isoPosition, topPosition, elevationPosition, target]);

  React.useEffect(() => {
    const onZoomStep = (e: Event) => {
      const detail = (e as CustomEvent<{ factor: number }>).detail;
      if (!controlsRef.current || !detail) return;
      animating.current = false;
      const offset = camera.position.clone().sub(controlsRef.current.target);
      const nextLen = THREE.MathUtils.clamp(offset.length() * detail.factor, minDistance, maxDistance);
      offset.setLength(nextLen);
      camera.position.copy(controlsRef.current.target).add(offset);
      controlsRef.current.update();
    };
    window.addEventListener('hero-camera-zoom', onZoomStep);
    return () => window.removeEventListener('hero-camera-zoom', onZoomStep);
  }, [camera, minDistance, maxDistance]);

  useFrame(() => {
    if (!animating.current) return;
    camera.position.lerp(targetPos.current, 0.16);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(lookTarget.current, 0.16);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetPos.current) < 0.05) {
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enableZoom
      zoomSpeed={1.35}
      enablePan
      panSpeed={1.05}
      screenSpacePanning
      autoRotate={autoRotate}
      autoRotateSpeed={0.55}
      maxPolarAngle={Math.PI / 2 - 0.02}
      minDistance={minDistance}
      maxDistance={maxDistance}
    />
  );
}

export function SceneToolbar({
  preset,
  onPreset,
  showLabels,
  onToggleLabels,
  exploded,
  onToggleExploded,
  autoRotate,
  onToggleAutoRotate,
  showGrid,
  onToggleGrid,
  badge,
  extra,
}: {
  preset: CameraPreset;
  onPreset: (p: CameraPreset) => void;
  showLabels?: boolean;
  onToggleLabels?: () => void;
  exploded?: boolean;
  onToggleExploded?: () => void;
  autoRotate?: boolean;
  onToggleAutoRotate?: () => void;
  showGrid?: boolean;
  onToggleGrid?: () => void;
  badge?: string;
  extra?: React.ReactNode;
}) {
  const { theme, tokens, toggleTheme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b text-[10px] font-mono transition-colors"
      style={{
        borderColor: tokens.border,
        backgroundColor: tokens.headerBg,
        color: tokens.textSecondary,
      }}
    >
      <div className="flex items-center gap-1 flex-wrap">
        {(['ISOMETRIC', 'TOP', 'ELEVATION'] as CameraPreset[]).map((p) => {
          const active = preset === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => onPreset(p)}
              style={{
                borderColor: active ? tokens.accentAmber : tokens.borderStrong,
                backgroundColor: active ? (isLight ? 'rgba(217,119,6,0.14)' : 'rgba(245,158,11,0.16)') : tokens.cardBg,
                color: active ? tokens.accentAmber : tokens.textSecondary,
              }}
              className="px-2 py-1 border font-bold transition-colors cursor-pointer"
            >
              {p}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onPreset('RESET')}
          style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textSecondary }}
          className="px-2 py-1 border inline-flex items-center gap-1 cursor-pointer hover:opacity-90"
          title="Reset camera"
        >
          <RotateCcw className="w-3 h-3" />
          <span>RESET</span>
        </button>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('hero-camera-zoom', { detail: { factor: 0.72 } }))}
          style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textSecondary }}
          className="px-2 py-1 border inline-flex items-center gap-1 cursor-pointer hover:opacity-90"
          title="Zoom In (Macro / Micro Inspection)"
        >
          <ZoomIn className="w-3 h-3" />
          <span>+</span>
        </button>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('hero-camera-zoom', { detail: { factor: 1.35 } }))}
          style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textSecondary }}
          className="px-2 py-1 border inline-flex items-center gap-1 cursor-pointer hover:opacity-90"
          title="Zoom Out"
        >
          <ZoomOut className="w-3 h-3" />
          <span>-</span>
        </button>
        {onToggleAutoRotate && (
          <button
            type="button"
            onClick={onToggleAutoRotate}
            aria-pressed={autoRotate}
            style={{
              borderColor: autoRotate ? tokens.accentBlue : tokens.borderStrong,
              backgroundColor: autoRotate ? (isLight ? 'rgba(2,132,199,0.12)' : 'rgba(56,189,248,0.15)') : tokens.cardBg,
              color: autoRotate ? tokens.accentBlue : tokens.textSecondary,
            }}
            className="px-2 py-1 border inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Orbit className="w-3 h-3" />
            <span>TURNTABLE</span>
          </button>
        )}
        {onToggleGrid && (
          <button
            type="button"
            onClick={onToggleGrid}
            aria-pressed={showGrid}
            style={{
              borderColor: showGrid ? tokens.accentBlue : tokens.borderStrong,
              backgroundColor: showGrid ? (isLight ? 'rgba(2,132,199,0.12)' : 'rgba(56,189,248,0.15)') : tokens.cardBg,
              color: showGrid ? tokens.accentBlue : tokens.textSecondary,
            }}
            className="px-2 py-1 border inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Grid3X3 className="w-3 h-3" />
            <span>GRID</span>
          </button>
        )}
        {extra}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {badge && (
          <span
            style={{
              borderColor: tokens.accentBlue,
              backgroundColor: isLight ? 'rgba(2,132,199,0.1)' : 'rgba(56,189,248,0.12)',
              color: tokens.accentBlue,
            }}
            className="px-2 py-0.5 border uppercase tracking-wider font-semibold"
          >
            {badge}
          </span>
        )}
        {onToggleExploded && (
          <button
            type="button"
            onClick={onToggleExploded}
            aria-pressed={exploded}
            style={{
              borderColor: exploded ? tokens.accentAmber : tokens.borderStrong,
              backgroundColor: exploded ? (isLight ? 'rgba(217,119,6,0.14)' : 'rgba(245,158,11,0.16)') : tokens.cardBg,
              color: exploded ? tokens.accentAmber : tokens.textSecondary,
            }}
            className="px-2 py-1 border inline-flex items-center gap-1 transition-colors cursor-pointer font-semibold"
          >
            <Layers className="w-3 h-3" />
            <span>{exploded ? 'COLLAPSE' : 'EXPLODE'}</span>
          </button>
        )}
        {onToggleLabels && (
          <button
            type="button"
            onClick={onToggleLabels}
            aria-pressed={showLabels}
            style={{
              borderColor: showLabels ? tokens.accentEmerald : tokens.borderStrong,
              backgroundColor: showLabels ? (isLight ? 'rgba(5,150,105,0.12)' : 'rgba(16,185,129,0.14)') : tokens.cardBg,
              color: showLabels ? tokens.accentEmerald : tokens.textSecondary,
            }}
            className="px-2 py-1 border inline-flex items-center gap-1 transition-colors cursor-pointer font-semibold"
          >
            <Tag className="w-3 h-3" />
            <span>PINS</span>
          </button>
        )}
        <button
          type="button"
          onClick={toggleTheme}
          style={{
            borderColor: tokens.borderStrong,
            backgroundColor: tokens.cardBg,
            color: tokens.textPrimary,
          }}
          className="px-2 py-1 border inline-flex items-center gap-1 transition-colors cursor-pointer font-semibold"
          title="Switch Light / Dark Studio Theme"
        >
          {isLight ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3 text-amber-400" />}
          <span>{isLight ? 'DARK' : 'LIGHT'}</span>
        </button>
      </div>
    </div>
  );
}

function AutoCadAxisGuides({ size, isLight }: { size: number; isLight: boolean }) {
  const half = size * 0.46;
  return (
    <group position={[0, -0.01, 0]}>
      <Line points={[[-half, 0, 0], [half, 0, 0]]} color="#EF4444" lineWidth={0.9} transparent opacity={isLight ? 0.45 : 0.35} />
      <Line points={[[0, 0, -half], [0, 0, half]]} color="#10B981" lineWidth={0.9} transparent opacity={isLight ? 0.45 : 0.35} />
    </group>
  );
}

export function CadViewportCanvas({
  cameraPosition,
  fov = 33,
  children,
  gridSize = 28,
  studioTone,
  showGrid = false,
  studioFloorColor,
  hideFloor = false,
}: {
  cameraPosition: [number, number, number];
  fov?: number;
  children: React.ReactNode;
  gridSize?: number;
  studioTone?: 'dark' | 'light';
  showGrid?: boolean;
  studioFloorColor?: string;
  hideFloor?: boolean;
}) {
  const { theme, tokens } = useTheme();
  const effectiveLight = studioTone ? studioTone === 'light' : theme === 'light';
  const bg = studioTone
    ? effectiveLight
      ? '#E4E7EC'
      : '#171A20'
    : tokens.canvasBg;
  const floorCol = studioFloorColor || (effectiveLight ? '#DCDEE2' : '#1B1F26');

  return (
    <WebGLErrorBoundary
      fallback={
        <div
          className="w-full h-full flex items-center justify-center font-mono text-xs"
          style={{ backgroundColor: bg, color: tokens.textSecondary }}
        >
          WebGL 3D Viewport Unavailable
        </div>
      }
    >
      <Canvas
        shadows
        dpr={[1.5, 2]}
        camera={{ position: cameraPosition, fov, near: 0.1, far: 300 }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: effectiveLight ? 1.05 : 1.15,
        }}
        style={{ background: bg }}
      >
        <color attach="background" args={[bg]} />
        <fog attach="fog" args={[bg, 28, 72]} />

        {/* Real Architectural / Product Studio HDRI Softbox Rig */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={effectiveLight ? 2.8 : 2.5} color="#FFFFFF" position={[0, 14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[22, 12, 1]} />
          <Lightformer form="rect" intensity={effectiveLight ? 1.8 : 2.0} color="#E6F0FA" position={[-14, 6, -6]} rotation={[0, Math.PI / 2.6, 0]} scale={[16, 7, 1]} />
          <Lightformer form="rect" intensity={effectiveLight ? 1.6 : 1.9} color="#FFF3DC" position={[14, 6, 8]} rotation={[0, -Math.PI / 2.6, 0]} scale={[14, 6, 1]} />
          <Lightformer form="rect" intensity={1.1} color="#D8E4F0" position={[0, 4, -14]} rotation={[0, 0, 0]} scale={[16, 5, 1]} />
          <Lightformer form="rect" intensity={0.7} color="#CBD5E1" position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[22, 22, 1]} />
        </Environment>

        <ambientLight intensity={effectiveLight ? 0.55 : 0.34} color={effectiveLight ? '#FFFFFF' : '#DDE6F0'} />
        <hemisphereLight
          intensity={effectiveLight ? 0.65 : 0.42}
          color={effectiveLight ? '#F8FAFC' : '#C8DCF0'}
          groundColor={effectiveLight ? '#9CA3AF' : '#181C22'}
        />
        <directionalLight
          position={[12, 18, 11]}
          intensity={effectiveLight ? 1.85 : 2.15}
          color="#FFFBF2"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
          shadow-camera-near={1}
          shadow-camera-far={48}
          shadow-bias={-0.00025}
        />
        <directionalLight position={[-11, 9, -10]} intensity={effectiveLight ? 0.55 : 0.72} color="#B8D4F5" />

        {/* Real Studio Cyclorama Floor (No Floating Void) */}
        {!hideFloor && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]} receiveShadow>
            <circleGeometry args={[48, 64]} />
            <meshStandardMaterial color={floorCol} roughness={effectiveLight ? 0.88 : 0.78} metalness={0.05} />
          </mesh>
        )}

        <ContactShadows
          position={[0, -0.015, 0]}
          opacity={effectiveLight ? 0.34 : 0.58}
          scale={gridSize}
          blur={1.8}
          far={14}
          resolution={512}
          color={effectiveLight ? '#334155' : '#000000'}
        />

        {showGrid && (
          <>
            <AutoCadAxisGuides size={gridSize} isLight={effectiveLight} />
            <Grid
              args={[gridSize, gridSize]}
              position={[0, -0.012, 0]}
              cellSize={0.5}
              cellThickness={0.45}
              cellColor={tokens.gridCell}
              sectionSize={2.5}
              sectionThickness={0.95}
              sectionColor={tokens.gridSection}
              fadeDistance={48}
              infiniteGrid
            />
          </>
        )}
        {children}
      </Canvas>
    </WebGLErrorBoundary>
  );
}

export function SpecOverlayCard<T extends { id: string | number; code: string; name: string }>({
  items,
  activeId,
  onSelect,
  body,
  footer,
  accentColor,
  maxWidth = 440,
}: {
  items: T[];
  activeId: string | number;
  onSelect: (id: T['id']) => void;
  body: string;
  footer?: React.ReactNode;
  accentColor?: string;
  maxWidth?: number;
}) {
  const { theme, tokens } = useTheme();
  const isLight = theme === 'light';
  const active = items.find((it) => it.id === activeId) || items[0];
  const accent = accentColor || tokens.accentAmber;

  return (
    <div
      style={{
        maxWidth,
        borderColor: tokens.borderStrong,
        backgroundColor: tokens.overlayCardBg,
      }}
      className="pointer-events-auto absolute bottom-3 left-3 border backdrop-blur-md p-3 shadow-xl transition-colors"
    >
      <div className="flex items-center justify-between gap-3 mb-1.5">
        <span className="font-mono text-[10px] font-bold tracking-wider" style={{ color: accent }}>
          {active.code} // {active.name}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {items.map((it, idx) => {
            const isSel = it.id === activeId;
            return (
              <button
                key={String(it.id)}
                type="button"
                onClick={() => onSelect(it.id)}
                style={{
                  borderColor: isSel ? accent : tokens.borderStrong,
                  backgroundColor: isSel ? accent : tokens.cardBg,
                  color: isSel ? (isLight ? '#FFFFFF' : '#0B0F17') : tokens.textSecondary,
                }}
                className="w-5 h-5 font-mono text-[9.5px] font-bold border cursor-pointer transition-colors"
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
      <div className="text-[11px] leading-snug" style={{ color: tokens.textPrimary }}>
        {body}
      </div>
      {footer}
    </div>
  );
}

/** Interactive Zoomable + Pannable Blender Studio Reference Render Stage */
export function StudioRenderStage({
  src,
  title,
  badge,
  onBackToCad,
}: {
  src: string;
  title: string;
  badge: string;
  onBackToCad: () => void;
}) {
  const { theme, tokens, toggleTheme } = useTheme();
  const isLight = theme === 'light';
  const [zoom, setZoom] = React.useState(1);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const dragging = React.useRef(false);
  const lastPos = React.useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [src]);

  return (
    <div
      className="relative w-full h-full flex flex-col border overflow-hidden"
      style={{ backgroundColor: tokens.canvasBg, borderColor: tokens.border }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b text-[10px] font-mono shrink-0"
        style={{ borderColor: tokens.border, backgroundColor: tokens.headerBg, color: tokens.textSecondary }}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onBackToCad}
            style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textPrimary }}
            className="px-2 py-1 border font-bold cursor-pointer"
          >
            ← INTERACTIVE 3D MODEL
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(4.5, +(z * 1.25).toFixed(2)))}
            style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textSecondary }}
            className="px-2 py-1 border inline-flex items-center gap-1 cursor-pointer"
          >
            <ZoomIn className="w-3 h-3" />
            <span>+</span>
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, +(z / 1.25).toFixed(2)))}
            style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textSecondary }}
            className="px-2 py-1 border inline-flex items-center gap-1 cursor-pointer"
          >
            <ZoomOut className="w-3 h-3" />
            <span>-</span>
          </button>
          <button
            type="button"
            onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
            style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textSecondary }}
            className="px-2 py-1 border inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>RESET ({Math.round(zoom * 100)}%)</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            style={{
              borderColor: tokens.accentAmber,
              backgroundColor: isLight ? 'rgba(217,119,6,0.12)' : 'rgba(245,158,11,0.15)',
              color: tokens.accentAmber,
            }}
            className="px-2 py-0.5 border font-semibold uppercase tracking-wider"
          >
            REFERENCE PHOTO · {badge}
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.cardBg, color: tokens.textPrimary }}
            className="px-2 py-1 border inline-flex items-center gap-1 cursor-pointer font-semibold"
          >
            {isLight ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3 text-amber-400" />}
            <span>{isLight ? 'DARK' : 'LIGHT'}</span>
          </button>
        </div>
      </div>

      <div
        className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"
        onWheel={(e) => {
          e.preventDefault();
          const factor = e.deltaY < 0 ? 1.15 : 0.87;
          setZoom((z) => Math.max(1, Math.min(4.5, +(z * factor).toFixed(2))));
        }}
        onMouseDown={(e) => {
          dragging.current = true;
          lastPos.current = { x: e.clientX, y: e.clientY };
        }}
        onMouseMove={(e) => {
          if (!dragging.current) return;
          const dx = e.clientX - lastPos.current.x;
          const dy = e.clientY - lastPos.current.y;
          lastPos.current = { x: e.clientX, y: e.clientY };
          setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
        }}
        onMouseUp={() => { dragging.current = false; }}
        onMouseLeave={() => { dragging.current = false; }}
      >
        <img
          src={src}
          alt={title}
          draggable={false}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: dragging.current ? 'none' : 'transform 120ms ease-out',
          }}
          className="max-w-full max-h-full object-contain select-none shadow-2xl"
        />
        <div
          style={{ borderColor: tokens.borderStrong, backgroundColor: tokens.overlayCardBg, color: tokens.textPrimary }}
          className="pointer-events-none absolute bottom-3 left-3 border px-3 py-1.5 font-mono text-[10px]"
        >
          {title} · SCROLL TO ZOOM ({Math.round(zoom * 100)}%) · DRAG TO PAN
        </div>
      </div>
    </div>
  );
}
