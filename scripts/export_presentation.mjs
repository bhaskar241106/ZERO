import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright-core';
import PptxGenJS from 'pptxgenjs';

const ROOT = path.resolve('c:/Users/bhaskar/Desktop/Zero');
const SLIDES_PNG_DIR = path.join(ROOT, 'exports', 'slides');
const CAD_PNG_DIR = path.join(ROOT, 'exports', 'cad_pngs');
const PDF_PATH = path.join(ROOT, 'exports', 'HERO_Architecture_Presentation.pdf');
const PPTX_PATH = path.join(ROOT, 'exports', 'HERO_Architecture_Presentation.pptx');

fs.mkdirSync(SLIDES_PNG_DIR, { recursive: true });
fs.mkdirSync(CAD_PNG_DIR, { recursive: true });

function startStaticServer(rootDir) {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const full = path.join(rootDir, rel);
      if (fs.existsSync(full) && fs.statSync(full).isFile()) {
        const ext = path.extname(full).toLowerCase();
        res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
        fs.createReadStream(full).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function capturePngsAndPdf(baseUrl) {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const executablePath = fs.existsSync(edgePath) ? edgePath : chromePath;

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox'],
  });

  try {
    // 1. Capture all 11 slides at exact 1920x1080
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    // Hide interactive HUD nav buttons for clean exports while keeping slide folio
    await page.addStyleTag({ content: '.folio-controls, #overview-modal { display: none !important; }' });

    for (let i = 1; i <= 11; i++) {
      if (i > 1) {
        await page.click('#btn-next');
      }
      await page.waitForTimeout(380);
      const activeText = await page.textContent('#folio-counter');
      const outPng = path.join(SLIDES_PNG_DIR, `slide-${String(i).padStart(2, '0')}.png`);
      await page.screenshot({ path: outPng, type: 'png' });
      console.log(`Captured PNG (${activeText?.trim()}): exports/slides/slide-${String(i).padStart(2, '0')}.png`);
    }

    // 2. Rasterize standalone CAD SVGs to high-res PNGs for PowerPoint embedding
    const cadFiles = fs.readdirSync(path.join(ROOT, 'assets', 'cad')).filter((f) => f.endsWith('.svg'));
    for (const file of cadFiles) {
      const svgContent = fs.readFileSync(path.join(ROOT, 'assets', 'cad', file), 'utf8');
      const m = svgContent.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
      const w = Math.round((m ? Number(m[1]) : 420) * 2);
      const h = Math.round((m ? Number(m[2]) : 476) * 2);
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`${baseUrl}/assets/cad/${file}`, { waitUntil: 'networkidle' });
      await page.screenshot({ path: path.join(CAD_PNG_DIR, file.replace('.svg', '.png')), type: 'png' });
      console.log(`Rasterized CAD PNG: exports/cad_pngs/${file.replace('.svg', '.png')}`);
    }

    // 3. Export 11-page PDF in exact 16:9 widescreen (?export=all)
    const pdfPage = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await pdfPage.goto(`${baseUrl}/index.html?export=all`, { waitUntil: 'networkidle' });
    await pdfPage.evaluate(() => document.fonts.ready);
    await pdfPage.addStyleTag({
      content: `
        @page { size: 1920px 1080px; margin: 0; }
        body.export-all-mode { margin: 0 !important; padding: 0 !important; }
        body.export-all-mode #stage-shell { width: 1920px !important; min-height: 0 !important; }
        body.export-all-mode .slide {
          width: 1920px !important;
          height: 1080px !important;
          border-bottom: none !important;
          page-break-after: always !important;
          break-after: page !important;
        }
        body.export-all-mode .slide:last-of-type { page-break-after: auto !important; break-after: auto !important; }
        .folio-controls, #overview-modal { display: none !important; }
      `,
    });
    await pdfPage.waitForTimeout(400);
    await pdfPage.pdf({
      path: PDF_PATH,
      width: '1920px',
      height: '1080px',
      printBackground: true,
      margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
    });
    console.log(`Exported PDF: exports/HERO_Architecture_Presentation.pdf`);
  } finally {
    await browser.close();
  }
}

function buildEditablePptx() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in (16:9)
  pptx.author = 'HERO Architecture Engineering Team';
  pptx.company = 'HERO — Hybrid Emergency Response & Operations';
  pptx.title = 'HERO — Complete Engineering & 3D Infrastructure Dossier (11 Slides)';

  const C = {
    graphite: '141618',
    charcoal: '1B1E21',
    gunmetal: '24282C',
    steel: '2F343A',
    lineDark: '34393F',
    cadWhite: 'F3F1EC',
    vellum: 'E7E4DC',
    lineLight: 'CFCAC0',
    warmWhite: 'F4F2ED',
    muted: '9CA3AB',
    carbon: '17191C',
    carbonMuted: '4E545C',
    amber: 'D98A2B',
    red: 'B83B32',
    sage: '4E7A66',
  };

  const F = {
    display: 'Space Grotesk',
    body: 'IBM Plex Sans',
    mono: 'JetBrains Mono',
  };

  function addFolio(slide, num, light = false) {
    const bg = light ? C.cadWhite : C.graphite;
    const fg = light ? C.carbon : C.warmWhite;
    const sub = light ? C.carbonMuted : C.muted;
    const line = light ? C.lineLight : C.lineDark;
    slide.background = { color: bg };
    slide.addShape(pptx.ShapeType.line, { x: 0.45, y: 7.05, w: 12.43, h: 0, line: { color: line, width: 0.75 } });
    slide.addText(`HERO // HYBRID EMERGENCY RESPONSE & OPERATIONS`, {
      x: 0.45, y: 7.12, w: 6.2, h: 0.28, fontFace: F.mono, fontSize: 8.5, color: sub,
    });
    slide.addText(`SLIDE ${String(num).padStart(2, '0')} / 11`, {
      x: 10.8, y: 7.12, w: 2.08, h: 0.28, align: 'right', fontFace: F.mono, fontSize: 8.5, bold: true, color: fg,
    });
  }

  function addHeader(slide, kicker, title, badgeText = null, badgeColor = C.amber, light = false) {
    const fg = light ? C.carbon : C.warmWhite;
    const line = light ? C.lineLight : C.lineDark;
    slide.addText(kicker, {
      x: 0.45, y: 0.28, w: 8.5, h: 0.22, fontFace: F.mono, fontSize: 9, bold: true, color: C.amber,
    });
    slide.addText(title, {
      x: 0.45, y: 0.50, w: 9.6, h: 0.44, fontFace: F.display, fontSize: 22, bold: true, color: fg,
    });
    if (badgeText) {
      slide.addShape(pptx.ShapeType.rect, {
        x: 10.2, y: 0.48, w: 2.68, h: 0.34,
        fill: { color: light ? C.vellum : C.gunmetal },
        line: { color: badgeColor, width: 1 },
      });
      slide.addText(badgeText, {
        x: 10.2, y: 0.48, w: 2.68, h: 0.34,
        align: 'center', valign: 'middle', fontFace: F.mono, fontSize: 8.5, bold: true, color: badgeColor,
      });
    }
    slide.addShape(pptx.ShapeType.line, { x: 0.45, y: 1.02, w: 12.43, h: 0, line: { color: line, width: 0.75 } });
  }

  function addCard(slide, x, y, w, h, title, bodyLines, opts = {}) {
    const light = opts.light || false;
    const fill = opts.fill || (light ? 'FAF8F4' : C.charcoal);
    const border = opts.border || (light ? C.lineLight : C.lineDark);
    const accent = opts.accent || null;
    const fg = light ? C.carbon : C.warmWhite;
    const sub = light ? C.carbonMuted : C.muted;

    slide.addShape(pptx.ShapeType.rect, {
      x, y, w, h, fill: { color: fill }, line: { color: border, width: 0.75 },
    });
    if (accent) {
      slide.addShape(pptx.ShapeType.rect, { x, y, w: 0.05, h, fill: { color: accent }, line: { width: 0 } });
    }
    if (title) {
      slide.addText(title, {
        x: x + 0.14, y: y + 0.10, w: w - 0.28, h: 0.28,
        fontFace: F.display, fontSize: opts.titleSize || 12, bold: true, color: fg,
      });
    }
    if (bodyLines && bodyLines.length) {
      const startY = title ? y + 0.40 : y + 0.12;
      slide.addText(
        bodyLines.map((t) => ({ text: t, options: { breakLine: true } })),
        {
          x: x + 0.14, y: startY, w: w - 0.28, h: h - (startY - y) - 0.10,
          fontFace: opts.mono ? F.mono : F.body,
          fontSize: opts.fontSize || 9.5,
          color: sub,
          valign: 'top',
          paraSpaceAfter: 3,
        }
      );
    }
  }

  // ---------------- SLIDE 01 ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 1, false);
    s.addText('ARCHITECTURE & INFRASTRUCTURE DOSSIER // REV 1.0', {
      x: 0.45, y: 0.36, w: 6.0, h: 0.24, fontFace: F.mono, fontSize: 9, bold: true, color: C.amber,
    });
    s.addText('HERO', {
      x: 0.45, y: 0.90, w: 5.4, h: 1.25, fontFace: F.display, fontSize: 64, bold: true, color: C.warmWhite,
    });
    s.addText('Hybrid Emergency Response & Operations', {
      x: 0.45, y: 2.15, w: 5.4, h: 0.42, fontFace: F.display, fontSize: 18, color: C.amber, bold: true,
    });
    s.addText(
      'Unified multi-tier emergency ecosystem integrating Citizen SOS reporting, dual-path emergency communication, police coordination, field response, GIS intelligence, and State-to-Station command oversight.',
      { x: 0.45, y: 2.72, w: 5.2, h: 1.35, fontFace: F.body, fontSize: 11.5, color: C.muted, valign: 'top' }
    );
    addCard(s, 0.45, 4.35, 5.2, 2.35, 'OPERATIONAL HIERARCHY & SCOPE', [
      '• Hierarchy: State (/admin) → District (/command) → City (/city/*) → Station (/station) → Field Officer (/officer)',
      '• Citizen Interface: SafeWalk App + HERO Receiver (/receiver) SMS Bridge',
      '• GIS Coverage: 1,088 APSAC Police Stations (Leaflet 1.9.4 + CesiumJS 1.147.0)',
      '• Runtime Node: Node.js 22.19.0 (:5001) + SQLite WAL (26 tables) + Supabase Cloud',
    ], { accent: C.amber, fontSize: 9.2 });

    s.addImage({ path: path.join(ROOT, 'assets', 'renders', 'slide01_city_isometric.jpg'), x: 5.95, y: 0.42, w: 6.93, h: 6.28, sizing: { type: 'cover', w: 6.93, h: 6.28 } });
    s.addShape(pptx.ShapeType.rect, { x: 5.95, y: 6.32, w: 6.93, h: 0.38, fill: { color: '141618', transparency: 15 } });
    s.addText('CONCEPTUAL ARCHITECTURAL DIORAMA // BLENDER PBR STUDY — COMMAND INFRASTRUCTURE & STATION GRID', {
      x: 6.08, y: 6.34, w: 6.68, h: 0.32, fontFace: F.mono, fontSize: 8.5, color: C.warmWhite, valign: 'middle',
    });
  }

  // ---------------- SLIDE 02 ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 2, false);
    addHeader(s, '02 // UNIFIED ECOSYSTEM TOPOLOGY', 'The Complete HERO Ecosystem', '7 CONNECTED APPLICATIONS', C.amber);

    const tiers = [
      { route: '/admin', name: '1. State Command Portal', desc: 'State-wide monitoring, district overview, cross-district operational oversight.', accent: C.red },
      { route: '/command', name: '2. District Command Portal', desc: 'District monitoring, city coordination, escalation oversight.', accent: C.amber },
      { route: '/city/*', name: '3. City Command Portal', desc: 'City incident monitoring, DispatchService, police station coordination.', accent: C.amber },
      { route: '/station', name: '4. Police Station Workspace', desc: 'Station incident handling, officer assignment monitoring, operational updates.', accent: C.sage },
      { route: '/officer', name: '5. HERO Police', desc: 'Field officer acknowledgement, navigation, response & status updates.', accent: C.sage },
    ];
    tiers.forEach((t, i) => {
      const y = 1.24 + i * 1.08;
      addCard(s, 0.45, y, 6.25, 0.94, `${t.name}   [${t.route}]`, [t.desc], { accent: t.accent, fontSize: 9.5, titleSize: 11.5 });
    });

    addCard(s, 7.0, 1.24, 5.88, 1.48, '7. SafeWalk Citizen Application', [
      '• Citizen SOS initiation, emergency submission, live location sharing, and citizen safety interface.',
      '• React 18.3.1 • Vite 5.4.19 • Capacitor 8.0.2 • localStorage offline persistence.',
      '• Dual independent paths: Path A (HTTPS) & Path B (Native SMS fallback).',
    ], { accent: C.red, fontSize: 9.5 });

    addCard(s, 7.0, 2.90, 5.88, 1.48, '6. HERO Receiver   [/receiver]', [
      '• Communication bridge: native SMS-based SOS intake & delivery to Backend / Supabase.',
      '• Local edge buffer: Android SQLite (hero_sms_gateway.db) with gateway key auth.',
    ], { accent: C.amber, fontSize: 9.5 });

    addCard(s, 7.0, 4.56, 5.88, 1.98, 'SHARED COMMAND BACKBONE (:5001 + STATE CLOUD)', [
      '• Local Operational Node: Node.js 22.19.0 + Express 4.22.3 + Socket.IO 4.8.3 + SQLite WAL (26 tables).',
      '• State Cloud Infrastructure: Supabase (PostgreSQL 14 app + 2 migration tables, GoTrue, PostgREST, Realtime, Storage, Edge Functions).',
      '• Realtime Bus: Socket.IO rooms + Supabase Realtime across Tiers 1–5.',
    ], { accent: C.sage, fontSize: 9.5 });
  }

  // ---------------- SLIDE 03 ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 3, false);
    addHeader(s, '03 // COMMAND & FIELD INFRASTRUCTURE', 'Command and Field Operations', 'CAD + PBR STUDY', C.amber);

    s.addImage({ path: path.join(ROOT, 'assets', 'renders', 'slide03_command_workstation.jpg'), x: 0.45, y: 1.22, w: 6.3, h: 3.55, sizing: { type: 'cover', w: 6.3, h: 3.55 } });
    s.addImage({ path: path.join(CAD_PNG_DIR, 'cad_03_command_console.png'), x: 0.45, y: 4.88, w: 6.3, h: 2.04, sizing: { type: 'contain', w: 6.3, h: 2.04 } });

    const ops = [
      ['State Command Centre (/admin)', 'Multi-district oversight console, macro telemetry wall, state escalation review.'],
      ['District Operations Centre (/command)', 'Cross-city coordination, escalation triage, district resource balance.'],
      ['City Command Environment (/city/*)', 'Primary incident triage, DispatchService engine, OSRM routing & station allocation.'],
      ['Police Station Workspace (/station)', 'Electron 42.4.1 / web desk shell, station assignment queue & officer tracking.'],
      ['Field Officer Mobile Unit (/officer)', 'Capacitor 8.4.0 Android unit, MissionOfflineQueue, En Route → On Scene telemetry.'],
    ];
    ops.forEach((o, i) => {
      addCard(s, 7.0, 1.22 + i * 1.14, 5.88, 1.02, o[0], [o[1]], { accent: i < 3 ? C.amber : C.sage, fontSize: 9.5 });
    });
  }

  // ---------------- SLIDE 04 ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 4, false);
    addHeader(s, '04 // RESILIENT DUAL-PATH SOS INGRESS', 'Citizen SOS and Emergency Communication', 'DUAL-PATH BRIDGE', C.red);

    s.addImage({ path: path.join(ROOT, 'assets', 'renders', 'slide04_smartphone_exploded.jpg'), x: 0.45, y: 1.22, w: 5.95, h: 3.35, sizing: { type: 'cover', w: 5.95, h: 3.35 } });
    s.addImage({ path: path.join(CAD_PNG_DIR, 'cad_04_smartphone_exploded.png'), x: 0.45, y: 4.68, w: 5.95, h: 2.24, sizing: { type: 'contain', w: 5.95, h: 2.24 } });

    addCard(s, 6.65, 1.22, 6.23, 1.85, 'PATH A — PRIMARY IP / HTTPS DELIVERY', [
      'SafeWalk Citizen App  →  HTTPS (TLS)  →  HERO Backend (:5001)',
      '• Carries rich SOS payload, coordinates, and HTTP evidence attachments (size/MIME validated, SHA-256 hashed).',
      '• Protected by Express rate limiting, Helmet, CORS, JWT auth, and idempotency keys.',
    ], { accent: C.sage, fontSize: 9.5 });

    addCard(s, 6.65, 3.22, 6.23, 2.20, 'PATH B — NATIVE SMS BRIDGE (CELLULAR FALLBACK)', [
      'SafeWalk  →  Native SMS  →  HERO Receiver (/receiver)  →  Backend / Supabase',
      '• Functions strictly as a communication bridge when mobile data/IP connectivity degrades.',
      '• Persists queued SMS packets locally in Android SQLite (hero_sms_gateway.db).',
      '• Authenticates gateway handoff using x-hero-gateway-key and x-hero-device-id.',
    ], { accent: C.amber, fontSize: 9.5 });

    addCard(s, 6.65, 5.56, 6.23, 1.36, 'EXPLODED DEVICE STACKUP (CONCEPTUAL ENGINEERING VIEW)', [
      '[01] Anti-reflective Cover Glass  •  [02] OLED Panel  •  [03] CNC Gunmetal Frame',
      '[04] Cellular/GNSS Logic PCB  •  [05] Li-Ion Cell  •  [06] Rear Optics & Housing',
    ], { accent: C.muted, mono: true, fontSize: 8.8 });
  }

  // ---------------- SLIDE 05 ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 5, false);
    addHeader(s, '05 // CORRELATION, DISPATCH & ESCALATION', 'Incident Intelligence, Dispatch and Escalation', '1,088 APSAC STATIONS', C.amber);

    addCard(s, 0.45, 1.20, 12.43, 0.92, 'EMERGENCY INTAKE PIPELINE', [
      'Event Intake   →   Incident Correlation   →   Verification   →   Classification   →   Triage   →   Dispatch',
    ], { accent: C.amber, mono: true, fontSize: 11 });

    addCard(s, 0.45, 2.26, 6.1, 1.48, 'DISPATCH WORKFLOW & OPERATIONAL LIFECYCLE', [
      'City Portal (/city/*) → DispatchService → Police Station (/station) → Field Officer (/officer)',
      'States: Pending → Assigned → Acknowledged → En Route → On Scene → Assistance Provided / Completed',
    ], { accent: C.sage, fontSize: 9.5 });

    addCard(s, 0.45, 3.88, 6.1, 1.42, 'ESCALATION WORKFLOW (VISIBILITY WITHOUT OWNERSHIP TRANSFER)', [
      'City  →  District  →  State',
      '• Escalation elevates visibility and authority-level coordination.',
      '• The original authority retains incident ownership throughout escalation.',
    ], { accent: C.red, fontSize: 9.5 });

    addCard(s, 0.45, 5.44, 6.1, 1.46, 'NON-NEGOTIABLE DATA & LIFECYCLE INVARIANTS', [
      '• Events, Incidents, Assignments, and Escalations are distinct records.',
      '• Multiple events associate with one incident; merging preserves original source records.',
      '• Assignment completion does NOT automatically close the parent incident.',
    ], { accent: C.amber, fontSize: 9.2 });

    s.addImage({ path: path.join(ROOT, 'assets', 'renders', 'slide05_gis_terrain.jpg'), x: 6.75, y: 2.26, w: 6.13, h: 3.45, sizing: { type: 'cover', w: 6.13, h: 3.45 } });
    addCard(s, 6.75, 5.84, 6.13, 1.06, 'GIS DISPATCH INTELLIGENCE', [
      'APSAC GeoJSON (1,088 police stations) • Leaflet 1.9.4 (2D tactical) • CesiumJS 1.147.0 (3D globe/terrain) • OSRM HTTP routing',
    ], { accent: C.amber, fontSize: 9.2 });
  }

  // ---------------- SLIDE 06 ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 6, false);
    addHeader(s, '06 // VERIFIED SOFTWARE STACK', 'Complete Technical Architecture', 'EXACT VERSIONS PRESERVED', C.sage);

    const layers = [
      ['FRONTEND PORTALS', [
        '• Next.js 16.2.7  |  React 19.2.4  |  TypeScript 5.9.3',
        '• Tailwind CSS 4.3.0  |  Lucide React 1.17.0',
        '• Routes: /admin, /command, /city/*, /station, /officer, /receiver',
      ], C.amber],
      ['BACKEND & REALTIME NODE', [
        '• Node.js 22.19.0  |  Express 4.22.3  |  TypeScript 5.9.3',
        '• Socket.IO 4.8.3 (room-isolated realtime)',
        '• better-sqlite3 11.10.0 (WAL, 26 tables)  |  Port: 5001',
      ], C.sage],
      ['SAFEWALK & ANDROID APPS', [
        '• SafeWalk: React 18.3.1, Vite 5.4.19, TS 5.8.3, Tailwind 3.4.17, React Router 6.30.1, Capacitor 8.0.2',
        '• Android: Capacitor 8.4.0, Java 17, Gradle 8.14.3, AGP 8.13.0',
        '• Desktop Shell: Electron 42.4.1',
      ], C.amber],
      ['GIS & SPATIAL ENGINE', [
        '• Leaflet 1.9.4: 2D tactical map tiles, markers, station overlays',
        '• CesiumJS 1.147.0: 3D globe & terrain visualization (distinct role)',
        '• Vite 6.4.6  |  OSRM HTTP  |  APSAC GeoJSON (1,088 stations)',
      ], C.sage],
      ['SUPABASE STATE CLOUD', [
        '• PostgreSQL (14 app + 2 migration tables)  |  Row Level Security',
        '• GoTrue Auth  |  PostgREST  |  Realtime  |  Storage  |  Edge Functions',
      ], C.amber],
      ['VISUALISATION (CONCEPTUAL ONLY)', [
        '• Three.js, Blender, React Three Fiber, Drei',
        '• NOT claimed as verified production dependencies — used for conceptual modelling & presentation visualisation only.',
      ], C.muted],
    ];
    layers.forEach((l, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      addCard(s, 0.45 + col * 6.32, 1.22 + row * 1.88, 6.11, 1.72, l[0], l[1], { accent: l[2], fontSize: 9.2 });
    });
  }

  // ---------------- SLIDE 07 ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 7, false);
    addHeader(s, '07 // DATA FLOW, STORAGE & RESILIENCE', 'Database, Realtime, GIS and Offline Resilience', 'EVENTUAL SYNC', C.amber);

    s.addImage({ path: path.join(CAD_PNG_DIR, 'cad_07_sync_topology.png'), x: 0.45, y: 1.20, w: 12.43, h: 2.35, sizing: { type: 'contain', w: 12.43, h: 2.35 } });

    addCard(s, 0.45, 3.70, 4.0, 3.15, 'EDGE & OFFLINE STORES', [
      '• SafeWalk localStorage: SOS draft/ping cache.',
      '• Police MissionOfflineQueue: queued field acknowledgements.',
      '• Dexie 4.4.3 / IndexedDB: browser offline store.',
      '• Android SQLite (hero_sms_gateway.db): Receiver SMS buffer.',
      '• Supports eventual sync without claiming guaranteed delivery.',
    ], { accent: C.amber, fontSize: 9.2 });

    addCard(s, 4.66, 3.70, 4.0, 3.15, 'LOCAL & CLOUD DATABASES', [
      '• Local Command Node: SQLite WAL (26 tables) via better-sqlite3 11.10.0 on port 5001.',
      '• Cloud Synchronisation Queue bridges local node to cloud.',
      '• Supabase State Cloud: PostgreSQL with 14 application tables + 2 migration tables.',
    ], { accent: C.sage, fontSize: 9.2 });

    addCard(s, 8.88, 3.70, 4.0, 3.15, 'REALTIME & DISTINCT GIS', [
      '• Socket.IO 4.8.3 (local rooms) + Supabase Realtime (cloud state).',
      '• Leaflet 1.9.4: Lightweight 2D operational dispatch & 1,088 APSAC station markers.',
      '• CesiumJS 1.147.0: 3D terrain & multi-district situational visualization (non-interchangeable).',
      '• OSRM HTTP: Route calculation.',
    ], { accent: C.red, fontSize: 9.2 });
  }

  // ---------------- SLIDE 08 (LIGHT CAD SHEET) ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 8, true);
    addHeader(s, '08 // INDUSTRIAL & ARCHITECTURAL ENGINEERING', 'Engineering and 3D Infrastructure Design', 'CONCEPTUAL CAD + PBR', C.amber, true);

    addCard(s, 0.45, 1.18, 6.1, 0.42, 'UNIT A // FIELD RECEIVER / SMS GATEWAY NODE (CONCEPTUAL)', [], { light: true, accent: C.amber, titleSize: 10.5 });
    s.addImage({ path: path.join(CAD_PNG_DIR, 'cad_08_field_terminal.png'), x: 0.45, y: 1.66, w: 3.15, h: 3.45, sizing: { type: 'contain', w: 3.15, h: 3.45 } });
    s.addImage({ path: path.join(ROOT, 'assets', 'renders', 'slide08_field_terminal_3d.jpg'), x: 3.70, y: 1.66, w: 2.85, h: 1.60, sizing: { type: 'cover', w: 2.85, h: 1.60 } });
    addCard(s, 3.70, 3.34, 2.85, 1.77, 'SPECIFICATION NOTES', [
      '• Dual SMA RF Bulkhead',
      '• CNC Gunmetal Heatsink',
      '• HERO Receiver / SMS Bridge',
      '• Status: Conceptual Study',
    ], { light: true, mono: true, fontSize: 8.5 });

    addCard(s, 6.78, 1.18, 6.1, 0.42, 'UNIT B // LOCAL COMMAND NODE 4U CHASSIS (CONCEPTUAL)', [], { light: true, accent: C.amber, titleSize: 10.5 });
    s.addImage({ path: path.join(CAD_PNG_DIR, 'cad_08_command_node_4u.png'), x: 6.78, y: 1.66, w: 3.15, h: 3.45, sizing: { type: 'contain', w: 3.15, h: 3.45 } });
    s.addImage({ path: path.join(ROOT, 'assets', 'renders', 'slide08_server_rack_3d.jpg'), x: 10.03, y: 1.66, w: 2.85, h: 1.60, sizing: { type: 'cover', w: 2.85, h: 1.60 } });
    addCard(s, 10.03, 3.34, 2.85, 1.77, 'SPECIFICATION NOTES', [
      '• Node.js 22.19.0 (:5001)',
      '• SQLite WAL (26 tables)',
      '• 4U Brushed Al / Steel',
      '• Status: Conceptual Study',
    ], { light: true, mono: true, fontSize: 8.5 });

    addCard(s, 0.45, 5.26, 12.43, 1.60, 'STATION & COMMAND ENVIRONMENT INTEGRATION', [
      '• Pairs orthographic front/side/top CAD elevations with physically based Blender-style industrial product visualisations.',
      '• Station Infrastructure: Electron 42.4.1 desktop shell, Capacitor 8.4.0 field handsets, and 1,088 APSAC GeoJSON station locations.',
      '• Transparency Notice: Physical hardware enclosures and CAD dimensions shown are conceptual engineering studies — not manufactured units.',
    ], { light: true, accent: C.carbon, fontSize: 9.2 });
  }

  // ---------------- SLIDE 09 (72% HERO / 28% GHOSTESP) ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 9, false);
    addHeader(s, '09 // DEFENSE-IN-DEPTH & RESTRICTED SUBSYSTEM', 'Security Architecture & Restricted GhostESP', '7 SECURITY LAYERS', C.sage);

    // Area A (~71% width: 8.85 in)
    addCard(s, 0.45, 1.20, 8.85, 1.70, 'AREA A // HERO 7-LAYER SECURITY ARCHITECTURE', [
      '1. Device Security   •   2. Identity & Auth   •   3. Authorisation   •   4. Communication Security   •   5. Application Security   •   6. Database Security   •   7. Monitoring & Incident Response',
    ], { accent: C.sage, fontSize: 9.5 });

    addCard(s, 0.45, 3.04, 4.35, 3.82, 'IMPLEMENTED CONTROLS (AUDIT VERIFIED)', [
      '• HS256 JWT + Supabase JWT validation',
      '• bcrypt PIN hashing, 6 roles, 17 permissions',
      '• Authoritative DB user re-resolution + active checks',
      '• Gateway auth: x-hero-gateway-key & x-hero-device-id',
      '• Socket.IO room isolation, Helmet, CORS, rate limit',
      '• Supabase RLS, SHA-256 evidence integrity, size/MIME checks',
      '• Idempotency / duplicate-event protection & audit logging',
    ], { accent: C.sage, fontSize: 8.8 });

    addCard(s, 4.95, 3.04, 4.35, 3.82, 'PROPOSED ENHANCEMENTS (NOT YET IMPLEMENTED)', [
      '• Zero-trust architecture & certificate management',
      '• Gateway-key rotation, encryption at rest, secure KMS',
      '• Multi-factor auth (MFA) & privileged-session monitoring',
      '• Tamper-evident auditing & advanced security monitoring',
      '• Suspicious login & API abuse detection',
      '• Backup integrity verification & disaster recovery',
      '• Vulnerability management, supply-chain scan & pen-testing',
    ], { accent: C.amber, fontSize: 8.8 });

    // Area B (~27% width: 3.38 in)
    addCard(s, 9.50, 1.20, 3.38, 5.66, 'AREA B // GHOSTESP (SECONDARY)', [
      'RESTRICTED DEFENSIVE SUBSYSTEM',
      '• Authorised wireless observation',
      '• Wireless telemetry & metadata analysis',
      '• Wireless mapping & event correlation',
      '• Defensive security reporting only',
      '• No private interception or exploitation.',
    ], { accent: C.red, fontSize: 8.6 });
    s.addImage({ path: path.join(ROOT, 'assets', 'renders', 'slide09_ghostesp_device_3d.jpg'), x: 9.64, y: 3.82, w: 3.10, h: 1.74, sizing: { type: 'cover', w: 3.10, h: 1.74 } });
    s.addImage({ path: path.join(CAD_PNG_DIR, 'cad_09_ghostesp_enclosure.png'), x: 9.64, y: 5.64, w: 3.10, h: 1.10, sizing: { type: 'contain', w: 3.10, h: 1.10 } });
  }

  // ---------------- SLIDE 10 ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 10, false);
    addHeader(s, '10 // ENGINEERING TRANSPARENCY & AUDIT LOG', 'Deployment, Validation and Engineering Gaps', '8 KNOWN AUDIT GAPS', C.red);

    addCard(s, 0.45, 1.20, 12.43, 0.92, 'DEPLOYMENT ENVIRONMENTS', [
      'Vercel (Next.js 16.2.7 Portals)  |  Electron 42.4.1 (Desktop)  |  Android APKs (Capacitor 8.4.0)  |  Backend Service (Node 22.19.0 :5001)  |  Supabase Cloud',
    ], { accent: C.sage, mono: true, fontSize: 9.5 });

    const rows = [
      [{ text: 'ID', options: { bold: true } }, { text: 'AUDIT FINDING', options: { bold: true } }, { text: 'STATUS', options: { bold: true } }, { text: 'VERIFICATION NOTE', options: { bold: true } }],
      ['G-01', 'CORS PATCH omission', 'KNOWN GAP', 'PATCH method missing in CORS allowlist'],
      ['G-02', 'State Cloud service parity gaps', 'KNOWN GAP', 'Local SQLite node and Supabase workflows diverge'],
      ['G-03', 'Socket.IO evidence validation gap', 'KNOWN GAP', 'HTTP size/MIME checks not mirrored on Socket.IO'],
      ['G-04', 'Station portal socket event mismatch', 'KNOWN GAP', 'Station event listener / emitter naming drift'],
      ['G-05', 'Electron packaging limitations', 'KNOWN GAP', 'Desktop wrapper packaging constraints (Electron 42.4.1)'],
      ['G-06', 'Next.js dynamic route limitation', 'KNOWN GAP', 'Static/dynamic route export constraints on Next 16.2.7'],
      ['G-07', 'SafeWalk offline ping & persistence gaps', 'KNOWN GAP', 'Edge ping & localStorage reliability limitations'],
      ['G-08', 'Supabase hardcoded dev gateway-key issue', 'KNOWN GAP', 'Development gateway key hardcoded in Supabase config'],
    ];
    s.addTable(rows, {
      x: 0.45, y: 2.26, w: 12.43, h: 3.55,
      colW: [0.85, 4.25, 1.65, 5.68],
      fontFace: F.mono, fontSize: 8.8, color: C.warmWhite,
      fill: { color: C.charcoal },
      border: { type: 'solid', color: C.lineDark, pt: 0.75 },
      rowH: 0.38,
      valign: 'middle',
    });

    addCard(s, 0.45, 5.96, 12.43, 0.92, 'VALIDATION TRANSPARENCY (STATUS: NOT VERIFIED)', [
      '• npm audit, formal penetration testing, and external security certifications are NOT VERIFIED and are NOT claimed as completed.',
      '• Implemented controls are distinguished strictly from Proposed enhancements and Known Gaps.',
    ], { accent: C.amber, fontSize: 9.2 });
  }

  // ---------------- SLIDE 11 ----------------
  {
    const s = pptx.addSlide();
    addFolio(s, 11, false);
    addHeader(s, '11 // UNIFIED INFRASTRUCTURE VISION', 'HERO: A Connected Emergency Response Future', 'ECOSYSTEM SYNTHESIS', C.amber);

    s.addImage({ path: path.join(ROOT, 'assets', 'renders', 'slide11_ecosystem_isometric.jpg'), x: 0.45, y: 1.22, w: 7.45, h: 5.64, sizing: { type: 'cover', w: 7.45, h: 5.64 } });

    addCard(s, 8.15, 1.22, 4.73, 2.55, 'ONE CONNECTED ARCHITECTURE', [
      '• Citizen SafeWalk  →  Dual HTTPS / Native SMS Bridge',
      '• Local Operational Node (:5001 SQLite WAL) + State Cloud',
      '• Police Station → Field Officer Dispatch Lifecycle',
      '• City → District → State Escalation with Retained Ownership',
      '• 1,088 APSAC Stations across Leaflet 2D & CesiumJS 3D GIS',
    ], { accent: C.amber, fontSize: 9.4 });

    addCard(s, 8.15, 3.92, 4.73, 1.18, 'SECONDARY SUBSYSTEM BOUNDARY', [
      'GhostESP remains strictly isolated as a restricted defensive wireless telemetry module within the 7-layer security model.',
    ], { accent: C.red, fontSize: 9.0 });

    addCard(s, 8.15, 5.25, 4.73, 1.61, 'CLOSING ENGINEERING MANDATE', [
      'Unified emergency response demands architectural clarity, resilient multi-path communication, and honest engineering discipline—turning fragmented signals into coordinated civic protection.',
    ], { accent: C.sage, fontSize: 9.8 });
  }

  return pptx.writeFile({ fileName: PPTX_PATH }).then(() => {
    console.log('Exported Editable PPTX: exports/HERO_Architecture_Presentation.pptx');
  });
}

async function main() {
  const { server, baseUrl } = await startStaticServer(ROOT);
  try {
    await capturePngsAndPdf(baseUrl);
    await buildEditablePptx();
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
