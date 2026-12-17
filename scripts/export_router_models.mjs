import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';

const ROOT = path.resolve('c:/Users/bhaskar/Desktop/Zero');
const MODELS_DIR = path.join(ROOT, 'assets', 'models');
fs.mkdirSync(MODELS_DIR, { recursive: true });

function addBox(group, size, pos, colorHex, metalness = 0.4, roughness = 0.35, rot = [0, 0, 0], name = 'box') {
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), metalness, roughness });
  const m = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), mat);
  m.name = name;
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.updateMatrixWorld(true);
  group.add(m);
}

function addCyl(group, rTop, rBot, h, seg, pos, colorHex, metalness = 0.5, roughness = 0.3, rot = [0, 0, 0], name = 'cyl') {
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), metalness, roughness });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
  m.name = name;
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.updateMatrixWorld(true);
  group.add(m);
}

function buildRouterInternals(group, pcbColor, sinkColor, prefix) {
  // M3 Standoffs
  for (const [sx, sz] of [[-1.12, -0.78], [1.12, -0.78], [-1.12, 0.78], [1.12, 0.78]]) {
    addCyl(group, 0.036, 0.036, 0.08, 6, [sx, 0.09, sz], 0xc9973b, 0.85, 0.28, [0, 0, 0], `${prefix}_standoff`);
  }
  // FR4 PCB
  addBox(group, [2.44, 0.045, 1.72], [0, 0.16, 0], pcbColor, 0.25, 0.42, [0, 0, 0], `${prefix}_pcb`);
  // SoC, DDR3, Flash, GbE Switch ICs
  addBox(group, [0.48, 0.045, 0.48], [-0.22, 0.208, 0.06], 0x16181c, 0.3, 0.35, [0, 0, 0], `${prefix}_soc`);
  addBox(group, [0.28, 0.038, 0.2], [0.42, 0.205, 0.14], 0x1d2025, 0.3, 0.35, [0, 0, 0], `${prefix}_ddr3`);
  addBox(group, [0.2, 0.035, 0.16], [0.42, 0.205, -0.18], 0x23272d, 0.3, 0.35, [0, 0, 0], `${prefix}_flash`);
  addBox(group, [0.32, 0.038, 0.26], [-0.18, 0.205, -0.42], 0x1a1d22, 0.3, 0.35, [0, 0, 0], `${prefix}_switch_ic`);
  // Crystal
  addBox(group, [0.14, 0.042, 0.085], [-0.62, 0.206, 0.08], 0xd2d6dc, 0.9, 0.22, [0, 0, 0], `${prefix}_crystal`);
  // 5x Magnetics + 5x RJ45 Jacks + USB + DC + Reset
  for (const [idx, px] of [-0.78, -0.44, -0.1, 0.24, 0.58].entries()) {
    addBox(group, [0.2, 0.085, 0.16], [px, 0.225, -0.46], 0x191b20, 0.3, 0.4, [0, 0, 0], `${prefix}_mag_${idx}`);
    addBox(group, [0.24, 0.2, 0.26], [px, 0.285, -0.74], idx === 0 ? 0xd98a2b : 0x3b424c, 0.55, 0.35, [0, 0, 0], `${prefix}_rj45_${idx}`);
  }
  addBox(group, [0.18, 0.14, 0.24], [0.88, 0.26, -0.74], 0xc8cdd4, 0.88, 0.22, [0, 0, 0], `${prefix}_usb3`);
  addCyl(group, 0.065, 0.065, 0.18, 14, [-1.06, 0.255, -0.75], 0x17191c, 0.4, 0.4, [Math.PI / 2, 0, 0], `${prefix}_dc_jack`);
  // Caps & VRM Inductors
  for (const [cx, cz] of [[-0.72, -0.25], [-0.72, 0.32], [-0.54, 0.42], [0.86, 0.38], [0.98, 0.18]]) {
    addCyl(group, 0.052, 0.052, 0.14, 14, [cx, 0.25, cz], 0x22252a, 0.65, 0.3, [0, 0, 0], `${prefix}_cap`);
  }
  // 3x RF EMI Shield Cans
  addBox(group, [0.64, 0.1, 0.62], [-0.22, 0.25, 0.06], 0xbcc2cb, 0.88, 0.24, [0, 0, 0], `${prefix}_emi_1`);
  addBox(group, [0.46, 0.09, 0.68], [0.58, 0.24, 0.02], 0xaeb5bf, 0.88, 0.24, [0, 0, 0], `${prefix}_emi_2`);
  addBox(group, [0.42, 0.08, 0.34], [-0.18, 0.24, -0.42], 0xb6bdc7, 0.88, 0.24, [0, 0, 0], `${prefix}_emi_3`);
  // Extruded Heatsink Fins
  addBox(group, [0.72, 0.045, 0.64], [-0.2, 0.32, 0.06], sinkColor, 0.86, 0.28, [0, 0, 0], `${prefix}_hs_base`);
  for (let f = 0; f < 8; f++) {
    const fx = -0.2 - 0.32 + (f / 7) * 0.64;
    addBox(group, [0.042, 0.12, 0.62], [fx, 0.4, 0.06], sinkColor, 0.88, 0.26, [0, 0, 0], `${prefix}_hs_fin_${f}`);
  }
}

function buildTpLink(offsetX = 0) {
  const g = new THREE.Group();
  g.position.set(offsetX, 0, 0);
  addBox(g, [2.64, 0.14, 1.92], [0, 0.07, 0], 0x16181c, 0.25, 0.5, [0, 0, 0], 'tplink_base');
  buildRouterInternals(g, 0x193829, 0xb5bcc6, 'tplink');
  addBox(g, [2.62, 0.24, 1.9], [0, 0.28, 0], 0x1d2025, 0.3, 0.34, [0, 0, 0], 'tplink_shell');
  addBox(g, [2.1, 0.045, 0.08], [0, 0.41, 0], 0x2a2f37, 0.55, 0.25, [0, 0.56, 0], 'tplink_xrib1');
  addBox(g, [2.1, 0.045, 0.08], [0, 0.41, 0], 0x2a2f37, 0.55, 0.25, [0, -0.56, 0], 'tplink_xrib2');
  addBox(g, [2.46, 0.04, 0.05], [0, 0.22, 0.96], 0x9ba3ae, 0.85, 0.25, [0, 0, 0], 'tplink_trim');
  for (const ax of [-0.85, 0.85]) {
    addBox(g, [0.14, 1.38, 0.06], [ax, 0.94, -1.1], 0x1b1e23, 0.32, 0.38, [-0.08, 0, 0], 'tplink_ant_rear');
  }
  addBox(g, [0.06, 1.35, 0.14], [-1.46, 0.92, 0.25], 0x1b1e23, 0.32, 0.38, [0, 0, 0.08], 'tplink_ant_left');
  addBox(g, [0.06, 1.35, 0.14], [1.46, 0.92, 0.25], 0x1b1e23, 0.32, 0.38, [0, 0, -0.08], 'tplink_ant_right');
  g.updateMatrixWorld(true);
  return g;
}

function buildDLink(offsetX = 0) {
  const g = new THREE.Group();
  g.position.set(offsetX, 0, 0);
  addBox(g, [2.6, 0.14, 1.88], [0, 0.07, 0], 0x15171a, 0.28, 0.48, [0, 0, 0], 'dlink_base');
  buildRouterInternals(g, 0x1e2c27, 0x2a2e35, 'dlink');
  addBox(g, [2.58, 0.22, 1.86], [0, 0.27, 0], 0x23272e, 0.35, 0.35, [0, 0, 0], 'dlink_shell');
  addBox(g, [2.16, 0.07, 1.48], [0, 0.4, -0.04], 0x191c21, 0.35, 0.4, [0, 0, 0], 'dlink_crown');
  for (const lz of [-0.56, -0.34, -0.12, 0.1, 0.32, 0.54]) {
    addBox(g, [1.95, 0.03, 0.06], [0, 0.445, lz - 0.04], 0x2f343d, 0.4, 0.35, [0, 0, 0], 'dlink_louver');
  }
  for (const ax of [-0.95, -0.32, 0.32, 0.95]) {
    addCyl(g, 0.032, 0.056, 1.42, 16, [ax, 0.96, -1.07], 0x1b1e23, 0.32, 0.34, [-0.06, 0, 0], 'dlink_ant');
  }
  g.updateMatrixWorld(true);
  return g;
}

function buildNetgear(offsetX = 0) {
  const g = new THREE.Group();
  g.position.set(offsetX, 0, 0);
  addBox(g, [2.76, 0.15, 1.98], [0, 0.075, 0], 0x131518, 0.32, 0.45, [0, 0, 0], 'netgear_base');
  buildRouterInternals(g, 0x16212a, 0x484e57, 'netgear');
  addBox(g, [2.74, 0.24, 1.96], [0, 0.29, 0], 0x1a1d22, 0.38, 0.3, [0, 0, 0], 'netgear_shell');
  addBox(g, [1.15, 0.07, 1.72], [-0.7, 0.42, -0.02], 0x23272f, 0.48, 0.28, [0, 0, 0.09], 'netgear_wing_l');
  addBox(g, [1.15, 0.07, 1.72], [0.7, 0.42, -0.02], 0x23272f, 0.48, 0.28, [0, 0, -0.09], 'netgear_wing_r');
  addBox(g, [0.38, 0.085, 1.78], [0, 0.44, -0.02], 0x14161a, 0.4, 0.35, [0, 0, 0], 'netgear_crest');
  for (const ax of [-1.02, 0, 1.02]) {
    addCyl(g, 0.055, 0.055, 0.13, 14, [ax, 0.23, -1.07], 0xd4a044, 0.92, 0.2, [Math.PI / 2, 0, 0], 'netgear_sma');
    addBox(g, [0.24, 1.48, 0.055], [ax, 1.01, -1.12], 0x1a1d22, 0.36, 0.32, [-0.07, 0, 0], 'netgear_paddle');
  }
  g.updateMatrixWorld(true);
  return g;
}

function exportOBJ(group, outPath) {
  const lines = ['# HERO Conceptual 3D Router Assembly (Wavefront OBJ)', ''];
  let vOffset = 1;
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
      const a = (idx ? idx.getX(i) : i) + vOffset;
      const b = (idx ? idx.getX(i + 1) : i + 1) + vOffset;
      const c = (idx ? idx.getX(i + 2) : i + 2) + vOffset;
      lines.push(norm ? `f ${a}//${a} ${b}//${b} ${c}//${c}` : `f ${a} ${b} ${c}`);
    }
    vOffset += pos.count;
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

  const pad4 = (buf) => (buf.length % 4 === 0 ? buf : Buffer.concat([buf, Buffer.alloc(4 - (buf.length % 4), 0)]));
  const appendBuffer = (typedArray, target) => {
    const raw = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const padded = pad4(raw);
    const bvIndex = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: raw.length, ...(target ? { target } : {}) });
    bufferChunks.push(padded);
    byteOffset += padded.length;
    return bvIndex;
  };

  group.traverse((obj) => {
    if (!obj.isMesh) return;
    const geom = obj.geometry.clone();
    geom.applyMatrix4(obj.matrixWorld);
    const posAttr = geom.attributes.position;
    const normAttr = geom.attributes.normal;
    const posArr = new Float32Array(posAttr.array);
    const normArr = new Float32Array(normAttr.array);

    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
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
        pbrMetallicRoughness: { baseColorFactor: [m.color.r, m.color.g, m.color.b, 1.0], metallicFactor: m.metalness, roughnessFactor: m.roughness },
      });
    }
    prim.material = matMap.get(key);
    const meshIndex = meshes.length;
    meshes.push({ name: obj.name, primitives: [prim] });
    nodes.push({ name: obj.name, mesh: meshIndex });
  });

  const gltf = {
    asset: { version: '2.0', generator: 'HERO Three.js Conceptual Router Exporter' },
    scene: 0,
    scenes: [{ name: 'HERO_Three_Routers', nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: byteOffset }],
  };

  let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
  if (jsonBuf.length % 4 !== 0) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(4 - (jsonBuf.length % 4), 0x20)]);
  const binBuf = Buffer.concat(bufferChunks);
  const totalLength = 12 + 8 + jsonBuf.length + 8 + binBuf.length;

  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLength, 8);
  const jsonHdr = Buffer.alloc(8);
  jsonHdr.writeUInt32LE(jsonBuf.length, 0);
  jsonHdr.writeUInt32LE(0x4e4f534a, 4);
  const binHdr = Buffer.alloc(8);
  binHdr.writeUInt32LE(binBuf.length, 0);
  binHdr.writeUInt32LE(0x004e4942, 4);

  fs.writeFileSync(outPath, Buffer.concat([header, jsonHdr, jsonBuf, binHdr, binBuf]));
}

function save(group, base) {
  exportGLB(group, path.join(MODELS_DIR, `${base}.glb`));
  exportOBJ(group, path.join(MODELS_DIR, `${base}.obj`));
  console.log(`Exported ${base}.glb & .obj`);
}

save(buildTpLink(0), 'router_tplink_archer_schematic');
save(buildDLink(0), 'router_dlink_dir825_schematic');
save(buildNetgear(0), 'router_netgear_r7000_schematic');

const combined = new THREE.Group();
combined.add(buildTpLink(-3.75));
combined.add(buildDLink(0));
combined.add(buildNetgear(3.75));
combined.updateMatrixWorld(true);
save(combined, 'hero_three_routers_schematic');
