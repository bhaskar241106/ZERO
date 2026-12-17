import * as React from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, Lightformer, ContactShadows, Line } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RotateCcw, Layers, Tag, Orbit, Sun, Moon, ZoomIn, ZoomOut, Grid3X3, Film, Maximize2 } from 'lucide-react';
import { useTheme } from '../../theme';
import {
  playCameraGlide,
  playExplodeToggle,
  playPresetChange,
  playTourStep,
  playTourToggle,
} from '../../sound';

export type CameraPreset = 'ISOMETRIC' | 'TOP' | 'ELEVATION' | 'RESET';

export interface FocusWaypoint<T extends string | number = string> {
  id: T;
  position: [number, number, number];
  target: [number, number, number];
}

export function useCinematicFocus<T extends string | number>(
  waypoints: Array<FocusWaypoint<T>>,
  defaultId: T,
  options?: {
    externalId?: T;
    onExternalSelect?: (id: T) => void;
    tourIntervalMs?: number;
  }
) {
  const [internalId, setInternalId] = React.useState<T>(defaultId);
  const [focused, setFocused] = React.useState(false);
  const [cinematicTour, setCinematicTour] = React.useState(false);
  const [focusTrigger, setFocusTrigger] = React.useState(0);

  const selectedId = options?.externalId !== undefined ? options.externalId : internalId;
  const onExternalSelect = options?.onExternalSelect;
  const intervalMs = options?.tourIntervalMs ?? 4200;

  // Sync external selection (e.g. clicking a scenario hop in the Slide 01 sidebar)
  const prevExternalRef = React.useRef<T | undefined>(options?.externalId);
  React.useEffect(() => {
    if (options?.externalId !== undefined && options.externalId !== prevExternalRef.current) {
      prevExternalRef.current = options.externalId;
      setInternalId(options.externalId);
      prevExternalRef.current = options.externalId;
      setCinematicTour(false);
      setFocused(true);
      setFocusTrigger((n) => n + 1);
      playCameraGlide(true);
    }
  }, [options?.externalId]);

  const selectAndFocus = React.useCallback(
    (id: T) => {
      setCinematicTour(false);
      if (focused && selectedId === id) {
        setFocused(false);
        setFocusTrigger((n) => n + 1);
        playCameraGlide(false);
        return;
      }
      setInternalId(id);
      prevExternalRef.current = id;
      onExternalSelect?.(id);
      setFocused(true);
      setFocusTrigger((n) => n + 1);
      playCameraGlide(true);
    },
    [focused, selectedId, onExternalSelect]
  );

  const resetToOverview = React.useCallback(() => {
    if (focused || cinematicTour) {
      playCameraGlide(false);
    }
    setCinematicTour(false);
    setFocused(false);
    setFocusTrigger((n) => n + 1);
  }, [focused, cinematicTour]);

  const toggleCinematicTour = React.useCallback(() => {
    const next = !cinematicTour;
    setCinematicTour(next);
    if (next) {
      setFocused(true);
      setFocusTrigger((n) => n + 1);
    }
    playTourToggle(next);
  }, [cinematicTour]);

  const handleUserInteract = React.useCallback(() => {
    setCinematicTour(false);
  }, []);

  const selectedIdRef = React.useRef(selectedId);
  selectedIdRef.current = selectedId;

  React.useEffect(() => {
    if (!cinematicTour || waypoints.length === 0) return;
    const timer = window.setInterval(() => {
      const idx = waypoints.findIndex((w) => w.id === selectedIdRef.current);
      const nextWp = waypoints[(idx + 1) % waypoints.length];
      prevExternalRef.current = nextWp.id;
      setInternalId(nextWp.id);
      onExternalSelect?.(nextWp.id);
      setFocused(true);
      setFocusTrigger((n) => n + 1);
      playTourStep();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [cinematicTour, waypoints, intervalMs, onExternalSelect]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key.toLowerCase() === 'c') toggleCinematicTour();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleCinematicTour]);

  const activeWaypoint = React.useMemo(
    () => waypoints.find((w) => w.id === selectedId) || waypoints[0] || null,
    [waypoints, selectedId]
  );

  const focusView = focused && activeWaypoint ? activeWaypoint : null;

  return {
    selectedId,
    setSelectedId: selectAndFocus,
    focused,
    cinematicTour,
    focusView,
    focusTrigger,
    resetToOverview,
    toggleCinematicTour,
    handleUserInteract,
  };
}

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
  focusView = null,
  focusTrigger = 0,
  cinematicOrbit = false,
  onUserInteract,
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
  focusView?: { position: [number, number, number]; target: [number, number, number] } | null;
  focusTrigger?: number;
  cinematicOrbit?: boolean;
  onUserInteract?: () => void;
}) {
  const controlsRef = React.useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const targetPos = React.useRef(new THREE.Vector3(...isoPosition));
  const lookTarget = React.useRef(new THREE.Vector3(...target));
  const animating = React.useRef(false);
  const userInteracting = React.useRef(false);

  const latestVectors = React.useRef({ isoPosition, topPosition, elevationPosition, target, focusView });
  latestVectors.current = { isoPosition, topPosition, elevationPosition, target, focusView };

  React.useEffect(() => {
    if (presetTrigger === 0) return;
    const { isoPosition: iso, topPosition: top, elevationPosition: elev, target: tgt } = latestVectors.current;
    switch (preset) {
      case 'TOP':
        targetPos.current.set(...top);
        break;
      case 'ELEVATION':
        targetPos.current.set(...elev);
        break;
      case 'ISOMETRIC':
      case 'RESET':
      default:
        targetPos.current.set(...iso);
        break;
    }
    lookTarget.current.set(...tgt);
    animating.current = true;
  }, [preset, presetTrigger]);

  React.useEffect(() => {
    if (focusTrigger === 0) return;
    const { focusView: fv, isoPosition: iso, target: tgt } = latestVectors.current;
    if (fv) {
      targetPos.current.set(...fv.position);
      lookTarget.current.set(...fv.target);
    } else {
      targetPos.current.set(...iso);
      lookTarget.current.set(...tgt);
    }
    animating.current = true;
  }, [focusTrigger]);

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

  useFrame((_, delta) => {
    if (animating.current) {
      const alpha = 1 - Math.exp(-5.2 * Math.min(delta, 0.05));
      camera.position.lerp(targetPos.current, alpha);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(lookTarget.current, alpha);
        controlsRef.current.update();
      }
      if (
        camera.position.distanceTo(targetPos.current) < 0.04 &&
        (!controlsRef.current || controlsRef.current.target.distanceTo(lookTarget.current) < 0.04)
      ) {
        animating.current = false;
      }
    } else if (cinematicOrbit && controlsRef.current && !userInteracting.current) {
      const offset = camera.position.clone().sub(controlsRef.current.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.16 * Math.min(delta, 0.05));
      camera.position.copy(controlsRef.current.target).add(offset);
      controlsRef.current.update();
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
      autoRotate={autoRotate && !cinematicOrbit}
      autoRotateSpeed={0.55}
      maxPolarAngle={Math.PI / 2 - 0.02}
      minDistance={minDistance}
      maxDistance={maxDistance}
      onStart={() => {
        userInteracting.current = true;
        animating.current = false;
        onUserInteract?.();
      }}
      onEnd={() => {
        userInteracting.current = false;
      }}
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
  cinematicTour,
  onToggleCinematicTour,
  isFocused,
  onResetOverview,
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
  cinematicTour?: boolean;
  onToggleCinematicTour?: () => void;
  isFocused?: boolean;
  onResetOverview?: () => void;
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
              onClick={() => {
                onResetOverview?.();
                onPreset(p);
                playPresetChange();
              }}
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
          onClick={() => {
            onResetOverview?.();
            onPreset('RESET');
            playPresetChange();
          }}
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
        {onToggleCinematicTour && (
          <button
            type="button"
            onClick={onToggleCinematicTour}
            aria-pressed={cinematicTour}
            style={{
              borderColor: cinematicTour ? tokens.accentAmber : tokens.borderStrong,
              backgroundColor: cinematicTour ? tokens.accentAmber : tokens.cardBg,
              color: cinematicTour ? (isLight ? '#FFFFFF' : '#0B0F17') : tokens.accentAmber,
            }}
            className="px-2 py-1 border inline-flex items-center gap-1 transition-colors cursor-pointer font-bold"
            title="Auto-loop cinematic camera tour across every model [C]"
          >
            <Film className="w-3 h-3" />
            <span>{cinematicTour ? 'STOP TOUR [C]' : 'CINEMATIC [C]'}</span>
          </button>
        )}
        {isFocused && onResetOverview && (
          <button
            type="button"
            onClick={onResetOverview}
            style={{
              borderColor: tokens.accentEmerald,
              backgroundColor: isLight ? 'rgba(5,150,105,0.12)' : 'rgba(16,185,129,0.14)',
              color: tokens.accentEmerald,
            }}
            className="px-2 py-1 border inline-flex items-center gap-1 transition-colors cursor-pointer font-bold"
            title="Pull back out to full scene overview"
          >
            <Maximize2 className="w-3 h-3" />
            <span>OVERVIEW</span>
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
            onClick={() => {
              playExplodeToggle(!exploded);
              onToggleExploded();
            }}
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
