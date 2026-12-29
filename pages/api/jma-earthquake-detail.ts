import type { NextApiRequest, NextApiResponse } from 'next';

const JMA_DETAIL_BASE = 'https://www.jma.go.jp/bosai/quake/data/';
const detailCache = new Map<string, { data: any; fetchedAt: number }>();
const DETAIL_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const jsonName = typeof req.query.json === 'string' ? req.query.json : '';
  if (!jsonName || !/^[-_A-Za-z0-9.]+\.json$/.test(jsonName)) {
    return res.status(400).json({ success: false, error: 'Valid json parameter is required' });
  }

  const cached = detailCache.get(jsonName);
  if (cached && Date.now() - cached.fetchedAt < DETAIL_CACHE_TTL_MS) {
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({ success: true, data: cached.data, source: `${JMA_DETAIL_BASE}${jsonName}` });
  }

  try {
    const response = await fetch(`${JMA_DETAIL_BASE}${encodeURIComponent(jsonName)}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`JMA detail responded with ${response.status}`);
    const data = await response.json();
    detailCache.set(jsonName, { data, fetchedAt: Date.now() });
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({ success: true, data, source: `${JMA_DETAIL_BASE}${jsonName}` });
  } catch (error) {
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
      return res.status(200).json({ success: true, data: cached.data, source: `${JMA_DETAIL_BASE}${jsonName}`, stale: true });
    }
    return res.status(502).json({ success: false, error: 'Failed to fetch JMA earthquake detail' });
  }
}
