/**
 * Structured asset discovery, scenario isolation, and resilient preload/decode
 * pipeline for the HERO 3-stage newspaper & photo-dump intro.
 */

export type ScenarioId = 1 | 2 | 3;

export interface SupportingPhotoAsset {
  key: string;
  url: string;
  label: string;
}

export interface ScenarioAssetSet {
  scenarioId: ScenarioId;
  folioCode: string;
  editionTitle: string;
  locationLine: string;
  newspaperKey: string;
  newspaperUrl: string;
  fallbackTitle: string;
  fallbackSubtitle: string;
  photos: SupportingPhotoAsset[];
}

export interface PreloadResult {
  scenarios: ScenarioAssetSet[];
  loadedUrls: Set<string>;
  failedUrls: Set<string>;
  timedOut: boolean;
  readyForPlayback: boolean;
}

const ALL_GLOB = import.meta.glob<string>('/intro-assets/**/*.{png,jpg,jpeg,webp,avif,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const RASTER_EXT = /\.(png|jpe?g|webp|avif)$/i;

function baseNameNoExt(filePath: string): string {
  const file = filePath.split('/').pop() || filePath;
  return file.replace(/\.[^.]+$/, '').toLowerCase();
}

function buildInlineBroadsheetFallback(title: string, subtitle: string, folio: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1040" width="800" height="1040">
    <rect width="800" height="1040" fill="#E8DFCE"/>
    <rect x="28" y="28" width="744" height="984" fill="none" stroke="#1F1A15" stroke-width="2.5"/>
    <text x="400" y="108" text-anchor="middle" font-family="Georgia, serif" font-size="40" font-weight="700" fill="#1F1A15">${title}</text>
    <line x1="56" y1="132" x2="744" y2="132" stroke="#1F1A15" stroke-width="1.5"/>
    <text x="400" y="162" text-anchor="middle" font-family="monospace" font-size="14" fill="#5D5143">${folio}</text>
    <text x="400" y="240" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="22" fill="#2F2820">${subtitle}</text>
    <rect x="70" y="290" width="660" height="320" fill="#D5C7AE" stroke="#1F1A15" stroke-width="1.2"/>
    <rect x="70" y="650" width="660" height="290" fill="none" stroke="#1F1A15" stroke-width="0.9"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function resolveScenarioFolder(
  scenarioId: ScenarioId,
  meta: Omit<ScenarioAssetSet, 'scenarioId' | 'newspaperKey' | 'newspaperUrl' | 'photos'>
): ScenarioAssetSet {
  const numStr = String(scenarioId).padStart(2, '0');
  const folderPrefix = `/intro-assets/scenario-${numStr}/`;
  const newspaperLogical = `newspaper_${numStr}`;

  // Group files in this scenario folder by logical basename; raster formats override SVG mocks
  const byBase = new Map<string, { url: string; isRaster: boolean; path: string }>();
  for (const [path, url] of Object.entries(ALL_GLOB)) {
    if (!path.startsWith(folderPrefix)) continue;
    const base = baseNameNoExt(path);
    const isRaster = RASTER_EXT.test(path);
    const existing = byBase.get(base);
    if (!existing || (isRaster && !existing.isRaster)) {
      byBase.set(base, { url, isRaster, path });
    }
  }

  // Resolve initial newspaper photograph
  let newspaperEntry = byBase.get(newspaperLogical);
  if (!newspaperEntry) {
    // Fallback: any file starting with "newspaper" inside this scenario folder
    for (const [base, entry] of byBase.entries()) {
      if (base.startsWith('newspaper')) {
        newspaperEntry = entry;
        break;
      }
    }
  }

  const newspaperUrl =
    newspaperEntry?.url ||
    buildInlineBroadsheetFallback(meta.editionTitle, meta.fallbackSubtitle, meta.locationLine);

  // Resolve supporting photographs (photo_XX_01..10 first, then any custom filenames in folder)
  const expectedKeys = Array.from({ length: 10 }, (_, idx) => `photo_${numStr}_${String(idx + 1).padStart(2, '0')}`);
  const photos: SupportingPhotoAsset[] = [];
  const usedBases = new Set<string>();
  if (newspaperEntry) {
    usedBases.add(baseNameNoExt(newspaperEntry.path));
  }

  for (const key of expectedKeys) {
    const match = byBase.get(key);
    if (match && !usedBases.has(key)) {
      usedBases.add(key);
      photos.push({ key, url: match.url, label: key.toUpperCase() });
    }
  }

  // If user dropped extra/custom-named raster images into scenario-XX/, include them up to 10
  if (photos.length < 10) {
    const extras = Array.from(byBase.entries())
      .filter(([base]) => !usedBases.has(base))
      .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));

    for (const [base, entry] of extras) {
      if (photos.length >= 10) break;
      usedBases.add(base);
      photos.push({ key: base, url: entry.url, label: base.toUpperCase() });
    }
  }

  return {
    scenarioId,
    ...meta,
    newspaperKey: newspaperLogical,
    newspaperUrl,
    photos,
  };
}

export function getIntroScenarioAssets(): ScenarioAssetSet[] {
  return [
    resolveScenarioFolder(1, {
      folioCode: 'FOLIO I // 00.0 – 03.5S',
      editionTitle: 'THE MADRAS CHRONICLE',
      locationLine: 'COASTAL CORRIDOR ARCHIVE · PLATE SERIES 01',
      fallbackTitle: 'THE MADRAS CHRONICLE',
      fallbackSubtitle: 'Coastal Telegraph & Civic Corridor Dispatch',
    }),
    resolveScenarioFolder(2, {
      folioCode: 'FOLIO II // 03.5 – 07.0S',
      editionTitle: 'THE BOMBAY HERALD',
      locationLine: 'MONSOON RELAY ARCHIVE · PLATE SERIES 02',
      fallbackTitle: 'THE BOMBAY HERALD',
      fallbackSubtitle: 'Monsoon Network & Field Switchboard Dispatch',
    }),
    resolveScenarioFolder(3, {
      folioCode: 'FOLIO III // 07.0 – 10.5S',
      editionTitle: 'THE CALCUTTA GAZETTE',
      locationLine: 'CIVIC COMMAND ARCHIVE · PLATE SERIES 03',
      fallbackTitle: 'THE CALCUTTA GAZETTE',
      fallbackSubtitle: 'Unified Command & Architectural Infrastructure',
    }),
  ];
}

function decodeSingleImage(url: string): Promise<{ url: string; ok: boolean }> {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve({ url, ok });
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish(true)).catch(() => finish(true));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = url;
  });
}

/**
 * Preload and decode all initial newspaper images and supporting photographs
 * with a strict maximum timeout so the preloader can never trap the visitor.
 */
export async function preloadIntroAssets(maxTimeoutMs = 3500): Promise<PreloadResult> {
  const scenarios = getIntroScenarioAssets();
  const allUrls = new Set<string>();

  for (const s of scenarios) {
    allUrls.add(s.newspaperUrl);
    for (const p of s.photos) {
      allUrls.add(p.url);
    }
  }

  const loadedUrls = new Set<string>();
  const failedUrls = new Set<string>();
  let timedOut = false;

  const decodeAllPromise = Promise.all(
    Array.from(allUrls).map(async (url) => {
      const res = await decodeSingleImage(url);
      if (res.ok) loadedUrls.add(url);
      else failedUrls.add(url);
    })
  );

  const timeoutPromise = new Promise<void>((resolve) => {
    window.setTimeout(() => {
      timedOut = true;
      resolve();
    }, maxTimeoutMs);
  });

  await Promise.race([decodeAllPromise, timeoutPromise]);

  // If timed out before any critical newspaper loaded, mark readyForPlayback false
  const anyNewspaperLoaded = scenarios.some((s) => loadedUrls.has(s.newspaperUrl));
  const readyForPlayback = !timedOut || anyNewspaperLoaded;

  return {
    scenarios,
    loadedUrls,
    failedUrls,
    timedOut,
    readyForPlayback,
  };
}
