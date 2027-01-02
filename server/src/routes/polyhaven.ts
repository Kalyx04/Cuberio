import { Router } from 'express';

export const polyhavenRouter = Router();

polyhavenRouter.get('/assets', async (req, res, next) => {
  try {
    const response = await fetch('https://api.polyhaven.com/assets?type=models', {
      headers: { 'User-Agent': 'Cuberio/0.1 (architect builder asset browser)' },
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return res.status(502).json({ error: 'Poly Haven asset search is unavailable' });
    const data = await response.json() as Record<string, { name?: string; category?: string; tags?: string[]; thumbnail_url?: string; type?: number }>;
    const query = String(req.query.q ?? '').trim().toLowerCase();
    const assets = Object.entries(data)
      .filter(([, asset]) => asset.type === 2 && asset.thumbnail_url)
      .map(([id, asset]) => ({
        id,
        name: asset.name ?? id,
        category: asset.category ?? 'Models',
        tags: asset.tags ?? [],
        thumbnailUrl: asset.thumbnail_url!,
        sourceUrl: `https://polyhaven.com/a/${id}`,
        source: 'POLYHAVEN' as const,
      }))
      .filter((asset) => !query || `${asset.name} ${asset.category} ${asset.tags.join(' ')}`.toLowerCase().includes(query))
      .slice(0, 80);
    return res.json(assets);
  } catch (error) {
    return next(error);
  }
});
