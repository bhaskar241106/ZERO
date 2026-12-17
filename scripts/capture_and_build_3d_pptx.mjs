import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright-core';
import PptxGenJS from 'pptxgenjs';

const ROOT = path.resolve('c:/Users/bhaskar/Desktop/Zero');
const DIST = path.join(ROOT, 'dist');
const SLIDES_DIR = path.join(ROOT, 'exports', 'slides');
const RENDERS_DIR = path.join(ROOT, 'assets', 'renders');
const PPTX_PATH = path.join(ROOT, 'exports', 'HERO_Architecture_Presentation.pptx');
const PDF_PATH = path.join(ROOT, 'exports', 'HERO_Architecture_Presentation.pdf');

fs.mkdirSync(SLIDES_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

function startServer(rootDir) {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const clean = (req.url || '/').split('?')[0];
      const rel = clean === '/' ? 'index.html' : clean.replace(/^\/+/, '');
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

async function capture3DScenes(baseUrl) {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const executablePath = fs.existsSync(edgePath) ? edgePath : chromePath;

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader-webgl',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  });

  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`CONSOLE: ${msg.text()}`);
    });

    // Slide 01 Assembled + Exploded
    await page.goto(`${baseUrl}/index.html?slide=1`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1800);
    await page.screenshot({ path: path.join(SLIDES_DIR, 'slide-01.png') });
    await page.screenshot({ path: path.join(RENDERS_DIR, '3d_scene_01_assembled.png') });
    console.log('Captured 3D Slide 01 (Assembled 3 Routers)');

    // Click EXPLODE on Slide 01
    await page.goto(`${baseUrl}/index.html?slide=1&explode=1`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1900);
    await page.screenshot({ path: path.join(SLIDES_DIR, 'slide-01-exploded.png') });
    await page.screenshot({ path: path.join(RENDERS_DIR, '3d_scene_01_exploded.png') });
    console.log('Captured 3D Slide 01 (Exploded 3 Routers + Internal PCBs)');

    // Slides 02..11
    for (let i = 2; i <= 11; i++) {
      await page.goto(`${baseUrl}/index.html?slide=${i}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1600);
      const fname = `slide-${String(i).padStart(2, '0')}.png`;
      await page.screenshot({ path: path.join(SLIDES_DIR, fname) });
      await page.screenshot({ path: path.join(RENDERS_DIR, `3d_scene_${String(i).padStart(2, '0')}.png`) });
      console.log(`Captured 3D Slide ${String(i).padStart(2, '0')}`);
    }

    // Export 11-page PDF directly from the crisp 1920x1080 3D slide captures (guaranteed exact 11 pages!)
    const pdfPage = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    const imgTags = Array.from({ length: 11 }, (_, idx) => {
      const f = idx === 0 ? 'slide-01-exploded.png' : `slide-${String(idx + 1).padStart(2, '0')}.png`;
      const b64 = fs.readFileSync(path.join(SLIDES_DIR, f)).toString('base64');
      return `<div class="p"><img src="data:image/png;base64,${b64}" /></div>`;
    }).join('');
    await pdfPage.setContent(
      `<!doctype html><html><head><style>@page{size:1920px 1080px;margin:0}body{margin:0;background:#0B0C0E}.p{width:1920px;height:1080px;page-break-after:always;overflow:hidden}.p:last-child{page-break-after:auto}img{width:100%;height:100%;display:block}</style></head><body>${imgTags}</body></html>`,
      { waitUntil: 'load' }
    );
    await pdfPage.pdf({ path: PDF_PATH, width: '1920px', height: '1080px', printBackground: true, margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' } });
    console.log('Exported 11-page 3D PDF: exports/HERO_Architecture_Presentation.pdf');
  } finally {
    await browser.close();
  }
  return errors;
}

async function build3DPptx() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
  pptx.title = 'HERO — 3D CAD & Blender Architecture Presentation';
  pptx.author = 'HERO Architecture Engineering Team';

  const C = {
    bg: '0B0C0E',
    surface: '131519',
    border: '2A2F37',
    text: 'F4F2ED',
    muted: '9CA3AB',
    amber: 'D98A2B',
    red: 'B83B32',
    sage: '4E7A66',
  };

  const slidesMeta = [
    {
      num: 1,
      kicker: '01 // INITIAL HARDWARE GATEWAYS',
      title: 'HERO: TP-Link, D-Link & NETGEAR 3D Routers',
      badge: 'ASSEMBLED + EXPLODED PCB · 3D CALLOUT TAGS',
      imgMain: path.join(RENDERS_DIR, '3d_scene_01_exploded.png'),
      imgSub: path.join(RENDERS_DIR, '3d_scene_01_assembled.png'),
    },
    {
      num: 2,
      kicker: '02 // UNIFIED ECOSYSTEM TOPOLOGY',
      title: 'The Complete HERO Ecosystem',
      badge: 'STATE (/admin) → DISTRICT (/command) → CITY (/city/*) → STATION (/station) → FIELD (/officer) + SAFEWALK & RECEIVER',
      imgMain: path.join(RENDERS_DIR, '3d_scene_02.png'),
    },
    {
      num: 3,
      kicker: '03 // COMMAND & FIELD INFRASTRUCTURE',
      title: 'Command and Field Operations',
      badge: 'TRIPLE GIS RIG · CNC DISPATCH CONSOLE · ELECTRON 42.4.1 · CAPACITOR 8.4.0',
      imgMain: path.join(RENDERS_DIR, '3d_scene_03.png'),
    },
    {
      num: 4,
      kicker: '04 // RESILIENT DUAL-PATH SOS INGRESS',
      title: 'Citizen SOS and Emergency Communication',
      badge: 'PATH A (HTTPS) + PATH B (NATIVE SMS → HERO RECEIVER /receiver BRIDGE)',
      imgMain: path.join(RENDERS_DIR, '3d_scene_04.png'),
    },
    {
      num: 5,
      kicker: '05 // INCIDENT INTELLIGENCE, DISPATCH & GIS',
      title: 'Incident Intelligence, Dispatch and Escalation',
      badge: '1,088 APSAC STATIONS · OSRM HTTP · EVENT ≠ INCIDENT · ASSIGNMENT ≠ CLOSURE',
      imgMain: path.join(RENDERS_DIR, '3d_scene_05.png'),
    },
    {
      num: 6,
      kicker: '06 // VERIFIED SOFTWARE STACK',
      title: 'Complete Technical Architecture',
      badge: 'NEXT 16.2.7 · REACT 19.2.4 · NODE 22.19.0 :5001 · LEAFLET 1.9.4 ≠ CESIUMJS 1.147.0 · SUPABASE',
      imgMain: path.join(RENDERS_DIR, '3d_scene_06.png'),
    },
    {
      num: 7,
      kicker: '07 // DATABASE, REALTIME & OFFLINE RESILIENCE',
      title: 'Database, Realtime, GIS and Offline Resilience',
      badge: 'CONVERGING FAN-IN · SQLITE WAL (26 TBL) · SUPABASE POSTGRES (14+2 TBL) · DEXIE 4.4.3',
      imgMain: path.join(RENDERS_DIR, '3d_scene_07.png'),
    },
    {
      num: 8,
      kicker: '08 // EXPLODABLE HARDWARE CAD',
      title: 'Engineering and 3D Infrastructure Design',
      badge: 'FIELD RECEIVER GATEWAY + 4U COMMAND NODE CHASSIS (CONCEPTUAL CAD + 3D)',
      imgMain: path.join(RENDERS_DIR, '3d_scene_08.png'),
    },
    {
      num: 9,
      kicker: '09 // SECURITY (72%) + RESTRICTED GHOSTESP (28%)',
      title: 'Security Architecture & Restricted GhostESP',
      badge: '7 SECURITY LAYERS · IMPLEMENTED VS PROPOSED · GHOSTESP DEFENSIVE TELEMETRY ONLY',
      imgMain: path.join(RENDERS_DIR, '3d_scene_09.png'),
    },
    {
      num: 10,
      kicker: '10 // TRANSPARENT AUDIT REGISTRY',
      title: 'Deployment, Validation and Engineering Gaps',
      badge: 'VERCEL · ELECTRON · ANDROID · :5001 · SUPABASE · 8 KNOWN GAPS · NPM AUDIT NOT VERIFIED',
      imgMain: path.join(RENDERS_DIR, '3d_scene_10.png'),
    },
    {
      num: 11,
      kicker: '11 // UNIFIED INFRASTRUCTURE VISION',
      title: 'HERO: A Connected Emergency Response Future',
      badge: 'CITIZEN → ROUTERS / RECEIVER → STATION → CITY → DISTRICT → STATE COMMAND',
      imgMain: path.join(RENDERS_DIR, '3d_scene_11.png'),
    },
  ];

  for (const m of slidesMeta) {
    const s = pptx.addSlide();
    s.background = { color: C.bg };

    if (m.num === 1 && m.imgSub) {
      // Slide 01: Full-bleed Exploded 3-Router 3D Viewport + Inset Assembled 3-Router View (Zero boring text!)
      s.addImage({ path: m.imgMain, x: 0.15, y: 0.15, w: 13.03, h: 7.2 });
      // Sleek top-right Assembled inset so BOTH assembled & exploded 3-router views appear together!
      s.addShape(pptx.ShapeType.rect, { x: 9.48, y: 0.72, w: 3.55, h: 2.02, fill: { color: C.surface }, line: { color: C.amber, width: 1.2 } });
      s.addImage({ path: m.imgSub, x: 9.52, y: 0.76, w: 3.47, h: 1.94 });
      s.addShape(pptx.ShapeType.rect, { x: 9.52, y: 2.48, w: 3.47, h: 0.22, fill: { color: '0B0C0E', transparency: 15 } });
      s.addText('ASSEMBLED VIEW // TP-LINK · D-LINK · NETGEAR', {
        x: 9.56, y: 2.48, w: 3.39, h: 0.22, fontFace: 'JetBrains Mono', fontSize: 7.5, bold: true, color: C.amber, valign: 'middle',
      });
    } else {
      // Slides 02–11: Full-bleed 3D WebGL CAD+Blender Scene with floating 3D Callout Tags
      s.addImage({ path: m.imgMain, x: 0.15, y: 0.15, w: 13.03, h: 7.2 });
    }

    // Minimal floating corner badge strip for slide identity without text clutter
    s.addShape(pptx.ShapeType.rect, { x: 0.28, y: 6.95, w: 12.77, h: 0.34, fill: { color: '0B0C0E', transparency: 12 }, line: { color: C.border, width: 0.6 } });
    s.addText(`${m.kicker}  —  ${m.title}`, {
      x: 0.4, y: 6.96, w: 6.6, h: 0.32, fontFace: 'Space Grotesk', fontSize: 9.5, bold: true, color: C.text, valign: 'middle',
    });
    s.addText(m.badge, {
      x: 6.8, y: 6.96, w: 6.1, h: 0.32, align: 'right', fontFace: 'JetBrains Mono', fontSize: 7.5, color: C.amber, valign: 'middle',
    });
  }

  await pptx.writeFile({ fileName: PPTX_PATH });
  console.log('Exported 3D-First Editable PPTX: exports/HERO_Architecture_Presentation.pptx');
}

async function main() {
  const { server, baseUrl } = await startServer(DIST);
  try {
    const errors = await capture3DScenes(baseUrl);
    if (errors.length) {
      console.warn('Runtime warnings/errors:', errors);
    } else {
      console.log('ZERO runtime console/page errors across all 11 3D WebGL slides!');
    }
    await build3DPptx();
  } finally {
    server.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
