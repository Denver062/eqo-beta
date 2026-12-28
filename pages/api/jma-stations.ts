import { NextApiRequest, NextApiResponse } from 'next';
import { JMA_STATIONS_URL, JmaStation, parseJmaStations } from '../../lib/jma-stations';

interface JmaStationsApiResponse {
  success: boolean;
  data?: {
    points: JmaStation[];
    totalStations: number;
    source: string;
  };
  error?: string;
}

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
let cached: { points: JmaStation[]; fetchedAt: number } | null = null;

async function loadPoints(): Promise<JmaStation[]> {
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.points;
  }
  const res = await fetch(JMA_STATIONS_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error(`JMA stations responded with ${res.status}`);
  const points = parseJmaStations(await res.text());
  if (points.length === 0) throw new Error('JMA stations returned no points');
  cached = { points, fetchedAt: Date.now() };
  return points;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<JmaStationsApiResponse>
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  try {
    const points = await loadPoints();
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({
      success: true,
      data: { points, totalStations: points.length, source: JMA_STATIONS_URL },
    });
  } catch (error) {
    console.error('Failed to fetch JMA stations.json:', error);
    if (cached) {
      return res.status(200).json({
        success: true,
        data: { points: cached.points, totalStations: cached.points.length, source: JMA_STATIONS_URL },
      });
    }
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch JMA stations.json',
    });
  }
}
