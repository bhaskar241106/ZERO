import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';

const ROOT = path.resolve('c:/Users/bhaskar/Desktop/Zero');
const CAD_DIR = path.join(ROOT, 'assets', 'cad');
const MODELS_DIR = path.join(ROOT, 'assets', 'models');

fs.mkdirSync(CAD_DIR, { recursive: true });
fs.mkdirSync(MODELS_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// 1. Standalone AutoCAD-Style SVG Plate Extraction
// ---------------------------------------------------------------------------
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function extractSvgByAriaLabel(labelSubstring) {
  const regex = /<svg\b[^>]*aria-label="([^"]*)"[^>]*>[\s\S]*?<\/svg>/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    if (match[1].toLowerCase().includes(labelSubstring.toLowerCase())) {
      return match[0];
    }
  }
  return null;
}

function wrapStandaloneCadSvg(rawSvg, sheetCode, title, statusNote, darkBg = false) {
  const vbMatch = rawSvg.match(/viewBox="([^"]+)"/);
  const viewBox = vbMatch ? vbMatch[1] : '0 0 420 430';
  const inner = rawSvg
    .replace(/^<svg\b[^>]*>/, '')
    .replace(/<\/svg>$/, '');
  const parts = viewBox.split(/\s+/).map(Number);
  const w = parts[2] || 420;
  const h = parts[3] || 430;
  const totalH = h + 46;
  const bg = darkBg ? '#181A1D' : '#F3F1EC';
  const border = darkBg ? '#353A40' : '#17191C';
  const blockBg = darkBg ? '#202428' : '#E7E4DC';
  const ink = darkBg ? '#F4F2ED' : '#17191C';
  const muted = darkBg ? '#9AA1A9' : '#4E545C';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${totalH}" width="${w * 2}" height="${totalH * 2}">
  <rect x="0" y="0" width="${w}" height="${totalH}" fill="${bg}" />
  <rect x="4" y="4" width="${w - 8}" height="${totalH - 8}" fill="none" stroke="${border}" stroke-width="1.2" />
  <g>${inner}</g>
  <rect x="4" y="${h + 4}" width="${w - 8}" height="38" fill="${blockBg}" stroke="${border}" stroke-width="1" />
  <text x="12" y="${h + 20}" fill="${ink}" font-family="monospace" font-size="9.5" font-weight="700">HERO // ${sheetCode} — ${title}</text>
  <text x="12" y="${h + 34}" fill="${muted}" font-family="monospace" font-size="8">${statusNote} | PROJECTION: THIRD ANGLE | SCALE: NTS</text>
</svg>
`;
}

const cadSpecs = [
  {
    file: 'cad_02_ecosystem_hierarchy.svg',
    aria: 'HERO 7-application hierarchy',
    code: 'ARCH-02.A',
    title: '7-APPLICATION SYSTEM HIERARCHY',
    note: 'STATE TO FIELD OFFICER + CITIZEN INGRESS',
    dark: true,
  },
  {
    file: 'cad_03_command_console.svg',
    aria: 'AutoCAD orthographic elevation and floor plan of HERO command console',
    code: 'CAD-03.B',
    title: 'COMMAND OPERATIONS CONSOLE & FLOOR PLAN',
    note: 'CONCEPTUAL HARDWARE & OPS LAYOUT',
    dark: false,
  },
  {
    file: 'cad_04_smartphone_exploded.svg',
    aria: 'AutoCAD exploded smartphone stackup',
    code: 'CAD-04.A',
    title: 'MOBILE SOS DEVICE EXPLODED STACK & DUAL PATHS',
    note: 'CONCEPTUAL DEVICE STACK // HTTPS & SMS BRIDGE',
    dark: true,
  },
  {
    file: 'cad_07_sync_topology.svg',
    aria: 'Converging fan-in offline and cloud database synchronization pipeline',
    code: 'ARCH-07.A',
    title: 'OFFLINE FAN-IN & CLOUD SYNCHRONIZATION PIPELINE',
    note: 'EVENTUAL SYNCHRONISATION ARCHITECTURE',
    dark: true,
  },
  {
    file: 'cad_08_field_terminal.svg',
    aria: 'AutoCAD orthographic front, side, and top elevations of Field Terminal',
    code: 'CAD-08.A',
    title: 'FIELD RECEIVER / SMS GATEWAY NODE',
    note: 'CONCEPTUAL // NOT TO MANUFACTURE',
    dark: false,
  },
  {
    file: 'cad_08_command_node_4u.svg',
    aria: 'AutoCAD orthographic front, side, and top elevations of Command Node Server Chassis',
    code: 'CAD-08.B',
    title: 'LOCAL COMMAND NODE 4U CHASSIS',
    note: 'CONCEPTUAL // NOT TO MANUFACTURE',
    dark: false,
  },
  {
    file: 'cad_09_ghostesp_enclosure.svg',
    aria: 'Conceptual GhostESP orthographic elevation',
    code: 'CAD-09.B',
    title: 'GHOSTESP SECONDARY TELEMETRY MODULE',
    note: 'CONCEPTUAL RESTRICTED SUBSYSTEM',
    dark: true,
  },
];

for (const spec of cadSpecs) {
  const svg = extractSvgByAriaLabel(spec.aria);
  if (!svg) {
    console.warn(`Warning: SVG not found for "${spec.aria}"`);
    continue;
  }
  const out = wrapStandaloneCadSvg(svg, spec.code, spec.title, spec.note, spec.dark);
  fs.writeFileSync(path.join(CAD_DIR, spec.file), out, 'utf8');
  console.log(`Wrote CAD SVG: assets/cad/${spec.file}`);
}

// ---------------------------------------------------------------------------
// 2. Procedural 3D Models (.obj + binary .glb glTF 2.0) via Three.js
// ---------------------------------------------------------------------------
function addPart(group, geometry, colorHex, metallic, roughness, pos = [0, 0, 0], rot = [0, 0, 0], name = 'part') {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    metalness: metallic,
    roughness: roughness,
  });
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.name = name;
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.updateMatrixWorld(true);
  group.add(mesh);
  return mesh;
}

function exportOBJ(group, outPath) {
  const lines = ['# HERO Conceptual 3D Model (Wavefront OBJ)', '# Generated via Three.js geometry builder — conceptual study only', ''];
  let vertexOffset = 1;
  group.traverse((obj) => {
    if (!obj.isMesh) return;
    const geom = obj.geometry.clone();
    geom.applyMatrix4(obj.matrixWorld);
    const pos = geom.attributes.position;
    const norm = geom.attributes.normal;
    const idx = geom.index;

    lines.push(`o ${obj.name || 'mesh'}`);
    for (let i = 0; i < pos.count; i++) {
      lines.push(`v ${pos.getX(i).toFixed(5)} ${pos.getY(i).toFixed(5)} ${pos.getZ(i).toFixed(5)}`);
    }
    if (norm) {
      for (let i = 0; i < norm.count; i++) {
        lines.push(`vn ${norm.getX(i).toFixed(5)} ${norm.getY(i).toFixed(5)} ${norm.getZ(i).toFixed(5)}`);
      }
    }
    const count = idx ? idx.count : pos.count;
    for (let i = 0; i < count; i += 3) {
      const a = (idx ? idx.getX(i) : i) + vertexOffset;
      const b = (idx ? idx.getX(i + 1) : i + 1) + vertexOffset;
      const c = (idx ? idx.getX(i + 2) : i + 2) + vertexOffset;
      if (norm) {
        lines.push(`f ${a}//${a} ${b}//${b} ${c}//${c}`);
      } else {
        lines.push(`f ${a} ${b} ${c}`);
      }
    }
    lines.push('');
    vertexOffset += pos.count;
  });
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
}

function exportGLB(group, outPath) {
  const meshes = [];
  const materials = [];
  const matMap = new Map();
  const bufferChunks = [];
  const bufferViews = [];
  const accessors = [];
  const nodes = [];
  let byteOffset = 0;

  function pad4(buf) {
    const rem = buf.length % 4;
    if (rem === 0) return buf;
    return Buffer.concat([buf, Buffer.alloc(4 - rem, 0)]);
  }

  function appendBuffer(typedArray, target) {
    const raw = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const padded = pad4(raw);
    const bvIndex = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: raw.length,
      ...(target ? { target } : {}),
    });
    bufferChunks.push(padded);
    byteOffset += padded.length;
    return bvIndex;
  }

  group.traverse((obj) => {
    if (!obj.isMesh) return;
    const geom = obj.geometry.clone();
    geom.applyMatrix4(obj.matrixWorld);

    const posAttr = geom.attributes.position;
    const normAttr = geom.attributes.normal;
    const posArr = new Float32Array(posAttr.array);
    const normArr = new Float32Array(normAttr.array);

    let min = [Infinity, Infinity, Infinity];
    let max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < posArr.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        if (posArr[i + k] < min[k]) min[k] = posArr[i + k];
        if (posArr[i + k] > max[k]) max[k] = posArr[i + k];
      }
    }

    const posBV = appendBuffer(posArr, 34962);
    const normBV = appendBuffer(normArr, 34962);

    const posAcc = accessors.length;
    accessors.push({ bufferView: posBV, componentType: 5126, count: posAttr.count, type: 'VEC3', min, max });
    const normAcc = accessors.length;
    accessors.push({ bufferView: normBV, componentType: 5126, count: normAttr.count, type: 'VEC3' });

    const prim = { attributes: { POSITION: posAcc, NORMAL: normAcc } };

    if (geom.index) {
      const idxArr = new Uint32Array(geom.index.array);
      const idxBV = appendBuffer(idxArr, 34963);
      const idxAcc = accessors.length;
      accessors.push({ bufferView: idxBV, componentType: 5125, count: idxArr.length, type: 'SCALAR' });
      prim.indices = idxAcc;
    }

    const m = obj.material;
    const key = `${m.color.getHexString()}_${m.metalness}_${m.roughness}`;
    if (!matMap.has(key)) {
      matMap.set(key, materials.length);
      materials.push({
        name: `mat_${key}`,
        pbrMetallicRoughness: {
          baseColorFactor: [m.color.r, m.color.g, m.color.b, 1.0],
          metallicFactor: m.metalness,
          roughnessFactor: m.roughness,
        },
      });
    }
    prim.material = matMap.get(key);

    const meshIndex = meshes.length;
    meshes.push({ name: obj.name, primitives: [prim] });
    nodes.push({ name: obj.name, mesh: meshIndex });
  });

  const gltf = {
    asset: { version: '2.0', generator: 'HERO Three.js Conceptual 3D Exporter' },
    scene: 0,
    scenes: [{ name: 'HERO_Conceptual_Assembly', nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: byteOffset }],
  };

  let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
  const jsonRem = jsonBuf.length % 4;
  if (jsonRem !== 0) {
    jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(4 - jsonRem, 0x20)]);
  }
  const binBuf = Buffer.concat(bufferChunks);
  const totalLength = 12 + 8 + jsonBuf.length + 8 + binBuf.length;

  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // glTF
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLength, 8);

  const jsonHdr = Buffer.alloc(8);
  jsonHdr.writeUInt32LE(jsonBuf.length, 0);
  jsonHdr.writeUInt32LE(0x4e4f534a, 4); // JSON

  const binHdr = Buffer.alloc(8);
  binHdr.writeUInt32LE(binBuf.length, 0);
  binHdr.writeUInt32LE(0x004e4942, 4); // BIN

  fs.writeFileSync(outPath, Buffer.concat([header, jsonHdr, jsonBuf, binHdr, binBuf]));
}

function saveModel(group, baseName) {
  exportOBJ(group, path.join(MODELS_DIR, `${baseName}.obj`));
  exportGLB(group, path.join(MODELS_DIR, `${baseName}.glb`));
  console.log(`Wrote 3D Models: assets/models/${baseName}.glb & .obj`);
}

// Model 1: Rugged Field Receiver / SMS Gateway Node
{
  const g = new THREE.Group();
  addPart(g, new THREE.BoxGeometry(0.24, 0.068, 0.18), 0x454a50, 0.78, 0.35, [0, 0.034, 0], [0, 0, 0], 'enclosure_body');
  // Elastomer corner bumpers
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(g, new THREE.BoxGeometry(0.036, 0.074, 0.036), 0x1a1c1f, 0.05, 0.85, [sx * 0.11, 0.034, sz * 0.078], [0, 0, 0], 'corner_bumper');
    }
  }
  // Lateral cooling fins
  for (let i = -4; i <= 4; i++) {
    addPart(g, new THREE.BoxGeometry(0.244, 0.005, 0.006), 0x8b9096, 0.85, 0.28, [0, 0.034, i * 0.014], [0, 0, 0], 'heatsink_fin');
  }
  // Front recessed bezel + amber LEDs
  addPart(g, new THREE.BoxGeometry(0.16, 0.022, 0.008), 0x141618, 0.1, 0.2, [0, 0.034, 0.09], [0, 0, 0], 'front_bezel');
  for (const x of [-0.05, -0.02, 0.01]) {
    addPart(g, new THREE.CylinderGeometry(0.003, 0.003, 0.004, 16), 0xd98a2b, 0.1, 0.2, [x, 0.034, 0.094], [Math.PI / 2, 0, 0], 'amber_status_led');
  }
  // Rear SMA bulkhead connectors
  for (const x of [-0.055, 0.055]) {
    addPart(g, new THREE.CylinderGeometry(0.009, 0.009, 0.028, 20), 0xc4c6c8, 0.92, 0.22, [x, 0.078, -0.06], [0, 0, 0], 'sma_rf_bulkhead');
  }
  saveModel(g, 'hero_field_receiver_gateway_conceptual');
}

// Model 2: Local Command Node 4U Chassis
{
  const g = new THREE.Group();
  addPart(g, new THREE.BoxGeometry(0.44, 0.177, 0.48), 0x2a2e33, 0.65, 0.42, [0, 0.0885, 0], [0, 0, 0], 'chassis_shell');
  addPart(g, new THREE.BoxGeometry(0.482, 0.177, 0.016), 0xb8b5ac, 0.85, 0.3, [0, 0.0885, 0.244], [0, 0, 0], 'brushed_front_bezel');
  for (const sx of [-1, 1]) {
    addPart(g, new THREE.BoxGeometry(0.016, 0.14, 0.035), 0x35393f, 0.8, 0.32, [sx * 0.215, 0.0885, 0.268], [0, 0, 0], 'rack_handle');
  }
  // 8 hot-swap drive bays
  for (let b = 0; b < 8; b++) {
    addPart(g, new THREE.BoxGeometry(0.11, 0.014, 0.012), 0x1d2024, 0.4, 0.55, [0.125, 0.028 + b * 0.017, 0.252], [0, 0, 0], `drive_bay_${b + 1}`);
  }
  addPart(g, new THREE.BoxGeometry(0.24, 0.135, 0.01), 0x181a1d, 0.45, 0.5, [-0.075, 0.0885, 0.252], [0, 0, 0], 'intake_grille');
  saveModel(g, 'hero_command_node_4u_conceptual');
}

// Model 3: Command Workstation Console
{
  const g = new THREE.Group();
  addPart(g, new THREE.BoxGeometry(1.5, 0.08, 0.72), 0x202327, 0.55, 0.45, [0, 0.74, 0], [0, 0, 0], 'console_desk_deck');
  addPart(g, new THREE.BoxGeometry(0.08, 0.74, 0.62), 0x2c3035, 0.65, 0.4, [-0.68, 0.37, 0], [0, 0, 0], 'left_pedestal');
  addPart(g, new THREE.BoxGeometry(0.08, 0.74, 0.62), 0x2c3035, 0.65, 0.4, [0.68, 0.37, 0], [0, 0, 0], 'right_pedestal');
  // Triple monitors
  const monConfigs = [
    { pos: [0, 1.06, -0.22], rotY: 0 },
    { pos: [-0.52, 1.06, -0.14], rotY: 0.26 },
    { pos: [0.52, 1.06, -0.14], rotY: -0.26 },
  ];
  monConfigs.forEach((mc, idx) => {
    addPart(g, new THREE.BoxGeometry(0.48, 0.29, 0.022), 0x15171a, 0.3, 0.45, mc.pos, [0, mc.rotY, 0], `display_${idx + 1}`);
  });
  // Dispatch handset
  addPart(g, new THREE.BoxGeometry(0.09, 0.045, 0.19), 0x181a1d, 0.15, 0.65, [0.46, 0.80, 0.14], [0, 0, 0], 'dispatch_handset_cradle');
  saveModel(g, 'hero_command_workstation_conceptual');
}

// Model 4: GhostESP Secondary Telemetry Module
{
  const g = new THREE.Group();
  addPart(g, new THREE.BoxGeometry(0.092, 0.026, 0.064), 0x2b2f35, 0.8, 0.32, [0, 0.013, 0], [0, 0, 0], 'cnc_al_enclosure');
  addPart(g, new THREE.CylinderGeometry(0.005, 0.005, 0.012, 16), 0xb88b3a, 0.9, 0.25, [-0.046, 0.013, -0.018], [0, 0, Math.PI / 2], 'sma_collar');
  addPart(g, new THREE.CylinderGeometry(0.004, 0.0055, 0.105, 16), 0x191b1e, 0.1, 0.7, [-0.056, 0.065, -0.018], [0, 0, 0], 'whip_antenna');
  addPart(g, new THREE.CylinderGeometry(0.002, 0.002, 0.003, 12), 0xd98a2b, 0.1, 0.2, [0.032, 0.0265, -0.018], [0, 0, 0], 'amber_status_pip');
  saveModel(g, 'hero_ghostesp_module_conceptual');
}
