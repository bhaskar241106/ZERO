import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCachedTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/** Crisp 3D Architectural Nameplate Texture */
export function getPlaqueTexture(
  title: string,
  subtitle: string,
  accentHex = '#F59E0B',
  bgHex = '#11161E'
): THREE.CanvasTexture {
  const key = `plaque-${title}-${subtitle}-${accentHex}-${bgHex}`;
  return makeCachedTexture(key, 512, 160, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = accentHex;
    ctx.fillRect(4, 4, 12, h - 8);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 34px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(title, 32, 68);

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 21px "JetBrains Mono", monospace';
    ctx.fillText(subtitle, 32, 114);
  });
}

/** Realistic Architectural Curtain-Wall Facade with Interior Depth, Ceiling Lights & Reflections */
export function getBuildingFacadeTexture(tint: 'blue' | 'teal' | 'amber' = 'blue'): THREE.CanvasTexture {
  return makeCachedTexture(`arch-facade-real-${tint}-v4`, 512, 512, (ctx, w, h) => {
    const baseGlass = tint === 'blue' ? '#1E2F42' : tint === 'teal' ? '#1A343B' : '#242930';
    const skyReflect = tint === 'blue' ? '#6B8CAE' : tint === 'teal' ? '#5E8E96' : '#65707E';
    const warmOffice = tint === 'amber' ? 'rgba(255, 206, 138, 0.52)' : 'rgba(225, 236, 248, 0.34)';

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, skyReflect);
    grad.addColorStop(0.45, baseGlass);
    grad.addColorStop(1, '#10161E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const cols = 8;
    const rows = 10;
    const cw = w / cols;
    const rh = h / rows;

    for (let r = 0; r < rows; r++) {
      // Concrete/composite spandrel slab band per floor
      ctx.fillStyle = 'rgba(20, 26, 34, 0.86)';
      ctx.fillRect(0, r * rh, w, rh * 0.25);

      for (let c = 0; c < cols; c++) {
        const hash = (r * 17 + c * 11) % 13;
        if (hash <= 5) {
          // Warm interior office glow + ceiling light strip
          ctx.fillStyle = warmOffice;
          ctx.fillRect(c * cw + 4, r * rh + rh * 0.28, cw - 8, rh * 0.65);
          ctx.fillStyle = tint === 'amber' ? 'rgba(255,235,195,0.75)' : 'rgba(240,248,255,0.65)';
          ctx.fillRect(c * cw + 10, r * rh + rh * 0.31, cw - 20, 4);
        }
        // Diagonal subtle sky reflection streak
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.moveTo(c * cw + 4, r * rh + rh * 0.28);
        ctx.lineTo(c * cw + cw * 0.65, r * rh + rh * 0.28);
        ctx.lineTo(c * cw + cw * 0.25, (r + 1) * rh - 3);
        ctx.lineTo(c * cw + 4, (r + 1) * rh - 3);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Fine anodized aluminum mullions
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cw, 0);
      ctx.lineTo(c * cw, h);
      ctx.stroke();
    }
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * rh);
      ctx.lineTo(w, r * rh);
      ctx.stroke();
    }
  });
}

/** Realistic Masonry Brick Facade Window Texture (for Citizen Urban Corner Building) */
export function getBrickWindowsTexture(): THREE.CanvasTexture {
  return makeCachedTexture('arch-brick-windows', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#181E27';
    ctx.fillRect(0, 0, w, h);
    const cols = 4;
    const rows = 3;
    const cw = w / cols;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = (r * 3 + c * 5) % 4 !== 0;
        ctx.fillStyle = lit ? 'rgba(255, 214, 150, 0.72)' : 'rgba(35, 48, 66, 0.85)';
        ctx.fillRect(c * cw + 14, r * rh + 16, cw - 28, rh - 32);
        // Window muntin crossbars
        ctx.strokeStyle = '#1F2937';
        ctx.lineWidth = 4;
        ctx.strokeRect(c * cw + 14, r * rh + 16, cw - 28, rh - 32);
        ctx.beginPath();
        ctx.moveTo(c * cw + cw / 2, r * rh + 16);
        ctx.lineTo(c * cw + cw / 2, (r + 1) * rh - 16);
        ctx.moveTo(c * cw + 14, r * rh + rh / 2);
        ctx.lineTo((c + 1) * cw - 14, r * rh + rh / 2);
        ctx.stroke();
      }
    }
  });
}

/** High-Detail Tactical GIS City Map (Matches ref_03 & ref_05 displays) */
export function getGisMapTexture(): THREE.CanvasTexture {
  return makeCachedTexture('gis-map-real-v4', 768, 480, (ctx, w, h) => {
    ctx.fillStyle = '#0D1724';
    ctx.fillRect(0, 0, w, h);

    // River / coastline
    ctx.strokeStyle = '#133B5C';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(0, 355);
    ctx.bezierCurveTo(220, 290, 480, 405, w, 305);
    ctx.stroke();

    // Dense city road network (primary + secondary + tertiary)
    ctx.strokeStyle = '#1D324A';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 28; i++) {
      const p = (i / 27) * w;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p + ((i % 3) - 1) * 48, h);
      ctx.stroke();
    }
    for (let j = 0; j < 18; j++) {
      const y = (j / 17) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + ((j % 3) - 1) * 32);
      ctx.stroke();
    }

    // Arterial highways (cyan + amber)
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 195);
    ctx.bezierCurveTo(240, 120, 480, 285, w, 175);
    ctx.stroke();

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(140, 0);
    ctx.bezierCurveTo(280, 175, 420, 260, 560, h);
    ctx.stroke();

    // Tactical radar rings
    const cx = 460;
    const cy = 230;
    [45, 90, 135].forEach((rad) => {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    });

    // OSRM route nodes
    const nodes: Array<[number, number, string]> = [
      [180, 155, '#10B981'],
      [330, 195, '#38BDF8'],
      [460, 230, '#EF4444'],
      [605, 165, '#F59E0B'],
    ];
    for (const [nx, ny, col] of nodes) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(nx, ny, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(10,16,26,0.92)';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('HERO GIS // 1,088 APSAC STATIONS · LIVE OSRM ROUTING', 16, 22);
  });
}

/** Radar Sweep & Telemetry Analytics Screen (for ref_03 right-side video wall) */
export function getRadarAnalyticsTexture(): THREE.CanvasTexture {
  return makeCachedTexture('eoc-radar-v4', 640, 400, (ctx, w, h) => {
    ctx.fillStyle = '#09121D';
    ctx.fillRect(0, 0, w, h);

    // Left circular radar sweep
    const rx = 185;
    const ry = 200;
    [45, 90, 135, 170].forEach((r) => {
      ctx.strokeStyle = '#1E435A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rx, ry, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    const sweep = ctx.createRadialGradient(rx, ry, 10, rx, ry, 170);
    sweep.addColorStop(0, 'rgba(56,189,248,0.42)');
    sweep.addColorStop(1, 'rgba(56,189,248,0.0)');
    ctx.fillStyle = sweep;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.arc(rx, ry, 170, -0.7, 0.15);
    ctx.closePath();
    ctx.fill();

    // Right stacked telemetry bars & area chart
    for (let r = 0; r < 8; r++) {
      const y = 38 + r * 24;
      ctx.fillStyle = '#14263B';
      ctx.fillRect(390, y, 220, 15);
      ctx.fillStyle = r % 3 === 0 ? '#F59E0B' : r % 2 === 0 ? '#38BDF8' : '#10B981';
      ctx.fillRect(390, y, 70 + ((r * 47) % 145), 15);
    }

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 390; x <= 610; x += 10) {
      const y = 330 + Math.sin(x * 0.06) * 28 + Math.cos(x * 0.13) * 14;
      if (x === 390) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
}

/** Command Center Incident Matrix & Telemetry UI */
export function getCommandDashboardTexture(): THREE.CanvasTexture {
  return makeCachedTexture('cmd-dash-v4', 640, 400, (ctx, w, h) => {
    ctx.fillStyle = '#0B1320';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#142238';
    ctx.fillRect(0, 0, w, 36);
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('HERO COMMAND MATRIX // /admin · /command · /city', 16, 23);

    const kpis = [
      { label: 'ACTIVE SOS', val: '04', color: '#EF4444' },
      { label: 'UNITS EN ROUTE', val: '12', color: '#38BDF8' },
      { label: 'APSAC ONLINE', val: '1,088', color: '#10B981' },
      { label: 'SYNC LATENCY', val: '18ms', color: '#F59E0B' },
    ];
    kpis.forEach((k, i) => {
      const x = 18 + i * 154;
      ctx.fillStyle = '#111C2E';
      ctx.fillRect(x, 52, 142, 68);
      ctx.strokeStyle = k.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 52, 142, 68);
      ctx.fillStyle = '#94A3B8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(k.label, x + 10, 72);
      ctx.fillStyle = k.color;
      ctx.font = 'bold 24px monospace';
      ctx.fillText(k.val, x + 10, 104);
    });

    const rows = [
      ['#4092', 'CRITICAL SOS · SECTOR 4', 'DISPATCHED', '#EF4444'],
      ['#4091', 'SMS GATEWAY · BRIDGE OK', 'ACKNOWLEDGED', '#F59E0B'],
      ['#4089', 'PATROL UNIT-07 · ROUTE', 'EN ROUTE', '#38BDF8'],
      ['#4085', 'PRECINCT-12 · VERIFIED', 'ON SCENE', '#10B981'],
    ];
    rows.forEach((r, i) => {
      const y = 142 + i * 44;
      ctx.fillStyle = '#132036';
      ctx.fillRect(18, y, 604, 36);
      ctx.fillStyle = r[3];
      ctx.fillRect(18, y, 6, 36);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(r[0], 34, y + 23);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(r[1], 102, y + 23);
      ctx.fillStyle = r[3];
      ctx.fillText(r[2], 460, y + 23);
    });

    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 18; x < 622; x += 8) {
      const y = 356 + Math.sin(x * 0.07) * 16 + Math.cos(x * 0.19) * 7;
      if (x === 18) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
}

/** Light Vector Street Map Tablet Display (Matches ref_06 iPad Pro) */
export function getLightVectorMapTexture(): THREE.CanvasTexture {
  return makeCachedTexture('light-vector-map-v4', 512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#F1F3EE';
    ctx.fillRect(0, 0, w, h);

    // Park green zones
    ctx.fillStyle = '#D5E5C8';
    ctx.fillRect(42, 42, 130, 95);
    ctx.fillRect(320, 210, 145, 115);

    // River ribbon
    ctx.strokeStyle = '#B8D9EA';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(0, 310);
    ctx.bezierCurveTo(160, 240, 330, 270, w, 125);
    ctx.stroke();

    // Crisp vector streets
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    for (let x = 60; x < w; x += 92) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 28, h);
      ctx.stroke();
    }
    for (let y = 55; y < h; y += 84) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y - 18);
      ctx.stroke();
    }

    // Highway highlight
    ctx.strokeStyle = '#F6D178';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.bezierCurveTo(180, 180, 310, 95, w, 140);
    ctx.stroke();
  });
}

/** Dark Topographic Contour Map Display (Matches ref_07 angled right display) */
export function getTopoContourTexture(): THREE.CanvasTexture {
  return makeCachedTexture('topo-contour-v4', 512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#2A3038';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.lineWidth = 1.6;
    for (let r = 24; r < 260; r += 18) {
      ctx.beginPath();
      ctx.ellipse(210, 190, r * 1.1, r * 0.72, 0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let r = 20; r < 180; r += 16) {
      ctx.beginPath();
      ctx.ellipse(390, 130, r * 0.85, r * 0.65, -0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
}

/** VS Code IDE Dark Screen (Matches ref_06 laptop & ref_10 workstation monitor) */
export function getCodeIdeTexture(): THREE.CanvasTexture {
  return makeCachedTexture('code-ide-v4', 640, 400, (ctx, w, h) => {
    ctx.fillStyle = '#131720';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1B212E';
    ctx.fillRect(0, 0, 96, h); // sidebar
    ctx.fillRect(0, 0, w, 28); // titlebar

    const colors = ['#60A5FA', '#F472B6', '#34D399', '#FBBF24', '#A78BFA', '#CBD5E1'];
    for (let line = 0; line < 22; line++) {
      const y = 44 + line * 15;
      const indent = ((line * 3) % 4) * 18;
      let x = 114 + indent;
      const segs = 2 + (line % 4);
      for (let s = 0; s < segs; s++) {
        const len = 24 + ((line * 19 + s * 31) % 68);
        ctx.fillStyle = colors[(line + s) % colors.length];
        ctx.fillRect(x, y, len, 6);
        x += len + 10;
      }
    }
  });
}

/** High-DPI iPhone Pro SafeWalk SOS Display with Dynamic Island */
export function getSafeWalkPhoneTexture(): THREE.CanvasTexture {
  return makeCachedTexture('iphone-safewalk-v4', 512, 1024, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#F1EEF4');
    grad.addColorStop(0.5, '#E2DCE8');
    grad.addColorStop(1, '#D5DEE8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('9:41', 36, 48);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('5G  98%', 392, 48);

    // Dynamic Island
    ctx.fillStyle = '#090B0E';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 78, 22, 156, 40, 20);
    ctx.fill();

    // Clean map backdrop lines
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.lineTo(w, 260);
    ctx.moveTo(140, 0);
    ctx.lineTo(290, h);
    ctx.stroke();

    // Central High-Contrast Emergency SOS Button (matches ref_04)
    const btnGrad = ctx.createRadialGradient(w / 2, 740, 12, w / 2, 740, 108);
    btnGrad.addColorStop(0, '#EF4444');
    btnGrad.addColorStop(1, '#B91C1C');
    ctx.fillStyle = btnGrad;
    ctx.beginPath();
    ctx.arc(w / 2, 740, 108, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 58px system-ui, sans-serif';
    ctx.fillText('SOS', w / 2 - 60, 760);

    // Status pill
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(42, 118, w - 84, 72, 18);
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('SafeWalk Active · GPS ±4m', 74, 162);

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 86, h - 28, 172, 8, 4);
    ctx.fill();
  });
}

/** High-DPI iPhone Pro Battery Pack Label Texture */
export function getBatteryLabelTexture(): THREE.CanvasTexture {
  return makeCachedTexture('iphone-battery-v4', 256, 384, (ctx, w, h) => {
    ctx.fillStyle = '#18181B';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3F3F46';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#D97706';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('LI-ION POLYMER', 24, 54);
    ctx.fillStyle = '#E4E4E7';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('4,685 mAh', 24, 102);
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '16px monospace';
    ctx.fillText('3.89V  18.22 Wh', 24, 138);
  });
}

/** Officer Field MDT / Rugged Tablet UI */
export function getOfficerMdtTexture(): THREE.CanvasTexture {
  return makeCachedTexture('officer-mdt-v4', 512, 340, (ctx, w, h) => {
    ctx.fillStyle = '#0D1829';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(0, 0, w, 38);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('HERO POLICE MDT // UNIT-04 EN ROUTE', 16, 25);

    ctx.fillStyle = '#14243D';
    ctx.fillRect(16, 54, 280, 266);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(42, 280);
    ctx.lineTo(148, 190);
    ctx.lineTo(255, 105);
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(255, 105, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#16253E';
    ctx.fillRect(312, 54, 184, 266);
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('INCIDENT #4092', 326, 84);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '14px monospace';
    ctx.fillText('ETA: 02m 14s', 326, 116);
    ctx.fillText('DIST: 1.4 km', 326, 140);

    ctx.fillStyle = '#10B981';
    ctx.fillRect(326, 178, 156, 48);
    ctx.fillStyle = '#052E16';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('ACKNOWLEDGE', 348, 208);

    ctx.fillStyle = '#2563EB';
    ctx.fillRect(326, 244, 156, 48);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('ON SCENE', 362, 274);
  });
}

/** Server Rack Perforated Mesh + Drive Bays + Status LEDs */
export function getServerRackTexture(): THREE.CanvasTexture {
  return makeCachedTexture('server-rack-v4', 320, 640, (ctx, w, h) => {
    ctx.fillStyle = '#10141C';
    ctx.fillRect(0, 0, w, h);

    for (let u = 0; u < 12; u++) {
      const y = 14 + u * 51;
      ctx.fillStyle = '#1A202C';
      ctx.fillRect(16, y, w - 32, 42);
      ctx.strokeStyle = '#2D3748';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(16, y, w - 32, 42);

      for (let b = 0; b < 7; b++) {
        const bx = 24 + b * 34;
        ctx.fillStyle = '#0A0E14';
        ctx.fillRect(bx, y + 7, 26, 28);
        ctx.fillStyle = (u + b) % 4 === 0 ? '#38BDF8' : '#22C55E';
        ctx.fillRect(bx + 18, y + 11, 4, 4);
      }
      ctx.fillStyle = u % 5 === 0 ? '#F59E0B' : '#22C55E';
      ctx.beginPath();
      ctx.arc(w - 30, y + 21, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Realistic Natural Earth Globe Texture (Oceans, Continents, Ice Caps, Clouds) */
export function getEarthGlobeTexture(): THREE.CanvasTexture {
  return makeCachedTexture('earth-globe-real-v4', 512, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#E2E8F0');
    grad.addColorStop(0.12, '#1B4965');
    grad.addColorStop(0.5, '#1D5E8A');
    grad.addColorStop(0.88, '#1B4965');
    grad.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Continents with realistic olive/tan variation
    const landmasses: Array<{ cx: number; cy: number; rx: number; ry: number; rot: number; col: string }> = [
      { cx: 112, cy: 84, rx: 46, ry: 32, rot: 0.2, col: '#4F774B' },
      { cx: 146, cy: 158, rx: 28, ry: 44, rot: 0.15, col: '#588157' },
      { cx: 262, cy: 76, rx: 56, ry: 36, rot: 0.1, col: '#5A7D50' },
      { cx: 274, cy: 148, rx: 34, ry: 42, rot: -0.1, col: '#B59B6D' },
      { cx: 356, cy: 90, rx: 64, ry: 42, rot: 0.25, col: '#52794E' },
      { cx: 418, cy: 178, rx: 32, ry: 22, rot: -0.2, col: '#A47E58' },
    ];
    for (const m of landmasses) {
      ctx.fillStyle = m.col;
      ctx.beginPath();
      ctx.ellipse(m.cx, m.cy, m.rx, m.ry, m.rot, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle atmospheric cloud wisps
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 43) % w, 45 + ((i * 29) % 165), 32, 8, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** GhostESP RF Spectrum Analyzer OLED Screen */
export function getSpectrumTexture(): THREE.CanvasTexture {
  return makeCachedTexture('ghost-spectrum-v4', 320, 200, (ctx, w, h) => {
    ctx.fillStyle = '#090D14';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('2.4 / 5 GHz SPECTRUM', 12, 20);

    for (let i = 0; i < 30; i++) {
      const barH = 22 + Math.abs(Math.sin(i * 0.72) * 84 + Math.cos(i * 1.35) * 34);
      ctx.fillStyle = barH > 102 ? '#EF4444' : barH > 68 ? '#F59E0B' : '#10B981';
      ctx.fillRect(12 + i * 10, h - 18 - barH, 7, barH);
    }
  });
}

/** Dual-Channel Digital Oscilloscope Display (Matches ref_10 bench scope) */
export function getDiagnosticScopeTexture(): THREE.CanvasTexture {
  return makeCachedTexture('diag-scope-v4', 384, 240, (ctx, w, h) => {
    ctx.fillStyle = '#091119';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1B2D3E';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Channel 1 Cyan Sine
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x < w; x += 3) {
      const y = 92 + Math.sin(x * 0.07) * 42;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Channel 2 Amber Sine
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x < w; x += 3) {
      const y = 160 + Math.cos(x * 0.055) * 34;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#CBD5E1';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('CH1: 50mV/div  CH2: 100mV/div  2.5GSa/s', 12, 20);
  });
}

/** Police Interceptor SUV Door Emblem & Livery Texture */
export function getPoliceDoorTexture(): THREE.CanvasTexture {
  return makeCachedTexture('police-door-v4', 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 18, w, 18);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 42px "Space Grotesk", sans-serif';
    ctx.fillText('POLICE', 44, 78);
    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.arc(24, 64, 14, 0, Math.PI * 2);
    ctx.fill();
  });
}
