import * as THREE from 'three';

const mapCache = new Map<string, THREE.CanvasTexture>();

function makeMap(
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeat: [number, number] = [1, 1],
  srgb = false
): THREE.CanvasTexture {
  const cached = mapCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  mapCache.set(key, tex);
  return tex;
}

function makeSeededRand(seedInit: number) {
  let seed = seedInit;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/** Directional Brushed Aluminum / Titanium Micro-Grain Bump Map */
export function getBrushedMetalBump(): THREE.CanvasTexture {
  return makeMap('pbr-brushed-metal-v2', 256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      const v = 108 + Math.floor(((Math.sin(y * 1.7) + Math.cos(y * 4.3)) * 0.5 + 0.5) * 44);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, s, 1);
    }
  }, [2, 2]);
}

/** Architectural Concrete / Asphalt Mineral Aggregate Bump Map */
export function getConcreteBump(): THREE.CanvasTexture {
  return makeMap('pbr-concrete-v2', 256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    const rand = makeSeededRand(42);
    for (let i = 0; i < 6500; i++) {
      const x = Math.floor(rand() * s);
      const y = Math.floor(rand() * s);
      const v = 88 + Math.floor(rand() * 82);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
    // Subtle architectural formwork seam lines
    ctx.strokeStyle = 'rgba(48,48,48,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, 0, s, s);
    ctx.beginPath();
    ctx.moveTo(0, s / 2);
    ctx.lineTo(s, s / 2);
    ctx.stroke();
  }, [3, 3]);
}

/** Realistic Polished Concrete Floor Albedo (for EOC & Lab Floors) */
export function getPolishedConcreteAlbedo(dark = true): THREE.CanvasTexture {
  return makeMap(
    `pbr-concrete-floor-${dark ? 'dark' : 'light'}`,
    512,
    (ctx, s) => {
      const rand = makeSeededRand(dark ? 901 : 902);
      ctx.fillStyle = dark ? '#2B2F36' : '#D5D8DC';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 9000; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const r = 1 + rand() * 8;
        const a = 0.025 + rand() * 0.045;
        ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
        ctx.fillRect(x, y, r, r);
      }
      // Slab expansion joints
      ctx.strokeStyle = dark ? 'rgba(15,18,24,0.65)' : 'rgba(120,126,136,0.38)';
      ctx.lineWidth = 2;
      const step = s / 2;
      for (let g = 0; g <= s; g += step) {
        ctx.beginPath();
        ctx.moveTo(g, 0);
        ctx.lineTo(g, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, g);
        ctx.lineTo(s, g);
        ctx.stroke();
      }
    },
    [4, 4],
    true
  );
}

/** Realistic Asphalt Road Surface Albedo */
export function getAsphaltAlbedo(): THREE.CanvasTexture {
  return makeMap(
    'pbr-asphalt-albedo',
    256,
    (ctx, s) => {
      const rand = makeSeededRand(777);
      ctx.fillStyle = '#2B3038';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 7200; i++) {
        const x = Math.floor(rand() * s);
        const y = Math.floor(rand() * s);
        const v = 32 + Math.floor(rand() * 36);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(x, y, 2, 2);
      }
    },
    [4, 4],
    true
  );
}

/** Realistic Running-Bond Red/Terracotta Brick Albedo + Mortar */
export function getBrickAlbedo(): THREE.CanvasTexture {
  return makeMap(
    'pbr-brick-albedo',
    256,
    (ctx, s) => {
      const rand = makeSeededRand(555);
      ctx.fillStyle = '#9E968D'; // mortar
      ctx.fillRect(0, 0, s, s);
      const rows = 16;
      const cols = 8;
      const rh = s / rows;
      const cw = s / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw / 2);
        for (let c = -1; c <= cols; c++) {
          const baseR = 112 + Math.floor(rand() * 38);
          const baseG = 58 + Math.floor(rand() * 20);
          const baseB = 46 + Math.floor(rand() * 16);
          ctx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
          ctx.fillRect(c * cw + offset + 1.5, r * rh + 1.5, cw - 3, rh - 3);
        }
      }
    },
    [2, 2],
    true
  );
}

/** Realistic Stone Sidewalk Paver Tiles */
export function getStonePaverAlbedo(): THREE.CanvasTexture {
  return makeMap(
    'pbr-stone-paver',
    256,
    (ctx, s) => {
      const rand = makeSeededRand(314);
      ctx.fillStyle = '#747A82';
      ctx.fillRect(0, 0, s, s);
      const n = 4;
      const cell = s / n;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const v = 168 + Math.floor(rand() * 22);
          ctx.fillStyle = `rgb(${v},${v + 1},${v - 2})`;
          ctx.fillRect(c * cell + 2, r * cell + 2, cell - 4, cell - 4);
        }
      }
    },
    [2, 2],
    true
  );
}

/** Realistic Natural Grass / Turf Albedo */
export function getGrassAlbedo(): THREE.CanvasTexture {
  return makeMap(
    'pbr-grass-albedo',
    256,
    (ctx, s) => {
      const rand = makeSeededRand(888);
      ctx.fillStyle = '#4B633A';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 9000; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const g = 86 + Math.floor(rand() * 44);
        const r = Math.floor(g * 0.72);
        const b = Math.floor(g * 0.52);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, 2, 3);
      }
    },
    [3, 3],
    true
  );
}

/** Realistic Water Ripple Bump + Albedo */
export function getWaterRippleBump(): THREE.CanvasTexture {
  return makeMap('pbr-water-ripple', 256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const wave =
          Math.sin(x * 0.14 + Math.cos(y * 0.08) * 1.6) * 28 +
          Math.cos(y * 0.18 - Math.sin(x * 0.09) * 1.4) * 24;
        const v = Math.max(0, Math.min(255, Math.floor(128 + wave)));
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, [4, 2]);
}

/** Solar Photovoltaic Panel Albedo */
export function getSolarPanelAlbedo(): THREE.CanvasTexture {
  return makeMap(
    'pbr-solar-pv',
    256,
    (ctx, s) => {
      ctx.fillStyle = '#122640';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      const cols = 6;
      const rows = 10;
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        ctx.moveTo((c * s) / cols, 0);
        ctx.lineTo((c * s) / cols, s);
        ctx.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, (r * s) / rows);
        ctx.lineTo(s, (r * s) / rows);
        ctx.stroke();
      }
    },
    [1, 1],
    true
  );
}

/** Copper Woven Faraday Mesh Alpha Map (for GhostESP Faraday Cage) */
export function getFaradayMeshAlpha(): THREE.CanvasTexture {
  return makeMap('pbr-faraday-alpha', 256, (ctx, s) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.5;
    const step = 16;
    for (let x = 0; x <= s; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, s);
      ctx.stroke();
    }
    for (let y = 0; y <= s; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y);
      ctx.stroke();
    }
  }, [6, 6]);
}

/** Honeycomb Perforated Steel Mesh Bump for Server Racks & Cooling Grilles */
export function getHoneycombMeshBump(): THREE.CanvasTexture {
  return makeMap('pbr-honeycomb-v2', 256, (ctx, s) => {
    ctx.fillStyle = '#D4D4D4';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#141414';
    const step = 14;
    for (let r = 0; r < s / step + 1; r++) {
      for (let c = 0; c < s / step + 1; c++) {
        const cx = c * step + (r % 2 === 0 ? 0 : step / 2);
        const cy = r * step;
        ctx.beginPath();
        ctx.arc(cx, cy, 4.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [3, 4]);
}

/** Matte Bead-Blasted Polymer / Carbon Stipple Bump for Routers & Rugged Cases */
export function getPolymerStippleBump(): THREE.CanvasTexture {
  return makeMap('pbr-stipple-v2', 256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    const rand = makeSeededRand(1337);
    for (let i = 0; i < 7200; i++) {
      const x = Math.floor(rand() * s);
      const y = Math.floor(rand() * s);
      const v = 102 + Math.floor(rand() * 52);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }, [4, 4]);
}
