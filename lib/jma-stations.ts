export const JMA_STATIONS_URL =
  'https://www.jma.go.jp/jma/kishou/know/jishin/intens-st/stations.json';

export interface JmaStationRaw {
  lat: string;
  lon: string;
  name: string;
  pref: string;
  affi: string;
}

export interface JmaStation {
  code: string;
  name: string;
  latitude: number;
  longitude: number;
  pref: string;
}

/** Parse JMA's intensity observation station list (lat/lon are decimal degrees). */
export function parseJmaStations(input: string | JmaStationRaw[]): JmaStation[] {
  const rows: JmaStationRaw[] = typeof input === 'string' ? JSON.parse(input) : input;
  if (!Array.isArray(rows)) return [];

  const points: JmaStation[] = [];
  for (const row of rows) {
    const latitude = Number(row.lat);
    const longitude = Number(row.lon);
    const name = (row.name ?? '').trim();
    if (!name || !Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) continue;

    points.push({
      code: `${row.pref ?? ''}-${row.affi ?? ''}`,
      name,
      latitude,
      longitude,
      pref: String(row.pref ?? ''),
    });
  }
  return points;
}

/** Normalize observation point names so p2pquake "addr" can match JMA station names. */
export function normalizeStationName(name: string): string {
  return name
    .trim()
    .replace(/[＊*]/g, '')
    .replace(/（旧）|\(旧\)/g, '')
    .replace(/\s+/g, '');
}

export type StationNameIndex = Map<string, JmaStation[]>;

/** Build a lookup index keyed by normalized station name. */
export function buildStationNameIndex(points: JmaStation[]): StationNameIndex {
  const index: StationNameIndex = new Map();
  for (const pt of points) {
    const key = normalizeStationName(pt.name);
    if (!key) continue;
    const list = index.get(key) ?? [];
    list.push(pt);
    index.set(key, list);
  }
  return index;
}

/** Find the JMA station matching a p2pquake point name. */
export function matchStationByName(
  name: string | undefined,
  index: StationNameIndex
): JmaStation | null {
  if (!name) return null;
  const key = normalizeStationName(name);
  if (!key) return null;
  const candidates = index.get(key);
  return candidates && candidates.length > 0 ? candidates[0] : null;
}
