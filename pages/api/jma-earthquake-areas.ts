import type { NextApiRequest, NextApiResponse } from 'next';

const JMA_AREAS_URL = 'https://www.jma.go.jp/bosai/common/const/geojson/earthquake.json';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

let cachedAreas: any | null = null;
let cachedAt = 0;

async function loadAreas(): Promise<any> {
  if (cachedAreas && Date.now() - cachedAt < CACHE_TTL_MS) return cachedAreas;

  const response = await fetch(JMA_AREAS_URL, { cache: 'no-store' });
  if (!response.ok) throw new Error(`JMA areas responded with ${response.status}`);

  const data = await response.json();
  if (!data || data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
    throw new Error('Invalid JMA earthquake areas GeoJSON');
  }

  cachedAreas = data;
  cachedAt = Date.now();
  return data;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const data = await loadAreas();
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({ success: true, data, source: JMA_AREAS_URL });
  } catch (error) {
    if (cachedAreas) {
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
      return res.status(200).json({ success: true, data: cachedAreas, source: JMA_AREAS_URL, stale: true });
    }
    return res.status(502).json({ success: false, error: 'Failed to fetch JMA earthquake area GeoJSON' });
  }
}
