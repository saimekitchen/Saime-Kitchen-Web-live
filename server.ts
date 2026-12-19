import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const REGISTRY_FILE = path.resolve(__dirname, 'src/data/hardcodedImages.ts');
const PUBLIC_DIR = path.resolve(__dirname, 'public');

// Helper to read existing hardcoded images
function loadHardcodedRegistry(): { food: Record<string, string>; cocktails: Record<string, string> } {
  try {
    if (fs.existsSync(REGISTRY_FILE)) {
      const content = fs.readFileSync(REGISTRY_FILE, 'utf-8');
      const match = content.match(/export const HARDCODED_IMAGES:\s*HardcodedImageRegistry\s*=\s*(\{[\s\S]*?\});/);
      if (match && match[1]) {
        return JSON.parse(match[1]);
      }
    }
  } catch (err) {
    console.error('Error reading hardcoded images registry:', err);
  }
  return { food: {}, cocktails: {} };
}

// Helper to persist hardcoded images registry to src/data/hardcodedImages.ts
function saveHardcodedRegistry(registry: { food: Record<string, string>; cocktails: Record<string, string> }) {
  const content = `// Hardcoded images for live deployment
// Auto-synced and permanently written into the project source code
export interface HardcodedImageRegistry {
  food: Record<string, string>;
  cocktails: Record<string, string>;
}

export const HARDCODED_IMAGES: HardcodedImageRegistry = ${JSON.stringify(registry, null, 2)};
`;
  fs.writeFileSync(REGISTRY_FILE, content, 'utf-8');
}

// Helper to save base64 dataUrl to file on disk
function saveBase64ToFile(type: 'food' | 'cocktail', id: string, dataUrl: string): string {
  const folder = type === 'cocktail' ? 'cocktails' : 'food';
  const targetDir = path.resolve(PUBLIC_DIR, 'images', folder);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Check if it's a data URL
  const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
  if (match) {
    const rawExt = match[1].toLowerCase();
    let ext = '.jpg';
    if (rawExt.includes('png')) ext = '.png';
    else if (rawExt.includes('webp')) ext = '.webp';
    else if (rawExt.includes('jpeg') || rawExt.includes('jpg')) ext = '.jpg';

    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, 'base64');
    const safeId = id.replace(/[^a-zA-Z0-9-_]/g, '_');
    const fileName = `${safeId}${ext}`;
    const filePath = path.resolve(targetDir, fileName);

    fs.writeFileSync(filePath, buffer);
    return `/images/${folder}/${fileName}`;
  }

  // If already a valid URL or path
  return dataUrl;
}

async function startServer() {
  const app = express();

  // Canonical Domain Enforcement: 301 Redirect apex saimekb.com -> www.saimekb.com
  app.use((req, res, next) => {
    const host = (req.headers.host || '').toLowerCase().split(':')[0];
    if (host === 'saimekb.com') {
      return res.redirect(301, `https://www.saimekb.com${req.originalUrl}`);
    }
    next();
  });

  // Allow larger payload for base64 images
  app.use(express.json({ limit: '60mb' }));
  app.use(express.urlencoded({ limit: '60mb', extended: true }));

  // Serve static public assets directly
  app.use(express.static(PUBLIC_DIR));

  // Explicit SEO files serving with headers
  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=UTF-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(path.resolve(PUBLIC_DIR, 'robots.txt'));
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=UTF-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(path.resolve(PUBLIC_DIR, 'sitemap.xml'));
  });


  // -------------------------------------------------------------
  // API: Get hardcoded images
  // -------------------------------------------------------------
  app.get('/api/hardcoded-images', (_req, res) => {
    const registry = loadHardcodedRegistry();
    res.json({ success: true, images: registry });
  });

  // -------------------------------------------------------------
  // API: Save single image into source code
  // -------------------------------------------------------------
  app.post('/api/save-image', (req, res) => {
    try {
      const { type, id, dataUrl } = req.body;
      if (!type || !id || !dataUrl) {
        return res.status(400).json({ success: false, error: 'Missing type, id, or dataUrl' });
      }

      const category = type === 'cocktail' ? 'cocktails' : 'food';
      const fileUrl = saveBase64ToFile(type, id, dataUrl);

      const registry = loadHardcodedRegistry();
      registry[category][id] = fileUrl;
      saveHardcodedRegistry(registry);

      console.log(`[SourceSync] Hardcoded ${type} image for "${id}" -> ${fileUrl}`);
      res.json({ success: true, url: fileUrl, images: registry });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save image';
      console.error('[SourceSync] Error saving image:', err);
      res.status(500).json({ success: false, error: message });
    }
  });

  // -------------------------------------------------------------
  // API: Sync all uploaded images into source code (Bulk)
  // -------------------------------------------------------------
  app.post('/api/sync-all-images', (req, res) => {
    try {
      const { foodImages = {}, cocktailImages = {} } = req.body;
      const registry = loadHardcodedRegistry();
      let savedCount = 0;

      // Process Food Images
      for (const [id, dataUrl] of Object.entries(foodImages)) {
        if (typeof dataUrl === 'string' && dataUrl.length > 0) {
          const fileUrl = saveBase64ToFile('food', id, dataUrl);
          registry.food[id] = fileUrl;
          savedCount++;
        }
      }

      // Process Cocktail Images
      for (const [id, dataUrl] of Object.entries(cocktailImages)) {
        if (typeof dataUrl === 'string' && dataUrl.length > 0) {
          const fileUrl = saveBase64ToFile('cocktail', id, dataUrl);
          registry.cocktails[id] = fileUrl;
          savedCount++;
        }
      }

      saveHardcodedRegistry(registry);
      console.log(`[SourceSync] Bulk synced ${savedCount} images into source code.`);
      res.json({ success: true, count: savedCount, images: registry });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to sync images';
      console.error('[SourceSync] Error bulk syncing images:', err);
      res.status(500).json({ success: false, error: message });
    }
  });

  // -------------------------------------------------------------
  // API: Remove an image from hardcoded registry
  // -------------------------------------------------------------
  app.post('/api/remove-image', (req, res) => {
    try {
      const { type, id } = req.body;
      if (!type || !id) {
        return res.status(400).json({ success: false, error: 'Missing type or id' });
      }

      const category = type === 'cocktail' ? 'cocktails' : 'food';
      const registry = loadHardcodedRegistry();
      if (registry[category][id]) {
        delete registry[category][id];
        saveHardcodedRegistry(registry);
      }
      res.json({ success: true, images: registry });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to remove image';
      res.status(500).json({ success: false, error: message });
    }
  });

  // -------------------------------------------------------------
  // API: Live Airbnb Experience Reviews & Cover (allowlisted + cached 1h)
  // -------------------------------------------------------------
  const ALLOWED_AIRBNB_EXPERIENCES = new Set(['7138897', '7175203']);
  const AIRBNB_CACHE_TTL_MS = 60 * 60 * 1000;
  interface AirbnbCachedReview {
    id: string;
    author: string;
    location: string;
    rating: number;
    date: string;
    text: string;
    avatar: string;
  }
  interface AirbnbCacheEntry {
    fetchedAt: number;
    rating?: string;
    reviewCount?: number;
    coverImage?: string;
    reviews: AirbnbCachedReview[];
  }
  const airbnbReviewsCache = new Map<string, AirbnbCacheEntry>();

  const extractActivityReviews = (node: unknown, out: AirbnbCachedReview[], seen: Set<string>) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) extractActivityReviews(item, out, seen);
      return;
    }
    const obj = node as Record<string, unknown>;
    if (obj.__typename === 'ActivityListingReview' && typeof obj.id === 'string' && !seen.has(obj.id)) {
      const reviewer = (obj.contextualReviewer as Record<string, unknown> | undefined) || {};
      const commentObj =
        (obj.localizedCommentV2 as Record<string, unknown> | undefined) ||
        (obj.commentV2 as Record<string, unknown> | undefined) ||
        {};
      const text =
        (typeof commentObj.localizedString === 'string' && commentObj.localizedString) ||
        (typeof commentObj.source === 'string' && commentObj.source) ||
        '';
      if (text.trim().length > 0) {
        seen.add(obj.id);
        out.push({
          id: obj.id,
          author: typeof reviewer.displayFirstName === 'string' ? reviewer.displayFirstName : 'Guest',
          location: typeof reviewer.location === 'string' ? reviewer.location : '',
          rating: typeof obj.rating === 'number' ? obj.rating : 5,
          date: typeof obj.localizedCreatedAtDate === 'string' ? obj.localizedCreatedAtDate : '',
          text: text.trim(),
          avatar: typeof reviewer.profilePictureUrl === 'string' ? reviewer.profilePictureUrl : '',
        });
      }
    }
    for (const val of Object.values(obj)) {
      if (val && typeof val === 'object') extractActivityReviews(val, out, seen);
    }
  };

  app.get('/api/airbnb-reviews/:id', async (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!ALLOWED_AIRBNB_EXPERIENCES.has(id)) {
      return res.status(404).json({ success: false, error: 'Experience not found' });
    }

    const cached = airbnbReviewsCache.get(id);
    if (cached && Date.now() - cached.fetchedAt < AIRBNB_CACHE_TTL_MS) {
      return res.json({ success: true, id, source: 'cache', ...cached });
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`https://www.airbnb.com.sg/experiences/${id}`, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`Airbnb responded with ${response.status}`);
      }

      const html = await response.text();

      // Cover image from og:image
      const ogMatch = html.match(/property="og:image"\s+content="(https:\/\/a0\.muscache\.com\/[^"]+)"/);
      const coverImage = ogMatch ? ogMatch[1] : undefined;

      // Aggregate rating from LD+JSON
      let rating: string | undefined;
      let reviewCount: number | undefined;
      const ldMatches = html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g);
      for (const m of ldMatches) {
        try {
          const parsed = JSON.parse(m[1]);
          if (parsed && parsed.aggregateRating) {
            const rv = parsed.aggregateRating.ratingValue;
            const rc = parsed.aggregateRating.ratingCount;
            if (typeof rv === 'number' || typeof rv === 'string') {
              rating = Number(rv).toFixed(Number(rv) % 1 === 0 ? 1 : 2);
            }
            if (typeof rc === 'number' || typeof rc === 'string') {
              reviewCount = Number(rc);
            }
          }
        } catch {
          // ignore malformed ld+json block
        }
      }

      // Reviews embedded in SSR JSON state (top 10)
      const reviews: AirbnbCachedReview[] = [];
      const seen = new Set<string>();
      const jsonMatches = html.matchAll(/<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/g);
      for (const m of jsonMatches) {
        const body = m[1];
        if (!body.includes('ActivityListingReview')) continue;
        try {
          const data = JSON.parse(body);
          extractActivityReviews(data, reviews, seen);
        } catch {
          // ignore non-standard JSON block
        }
      }

      const topReviews = reviews.slice(0, 10);
      const entry: AirbnbCacheEntry = {
        fetchedAt: Date.now(),
        rating,
        reviewCount,
        coverImage,
        reviews: topReviews,
      };
      airbnbReviewsCache.set(id, entry);

      return res.json({ success: true, id, source: 'live', ...entry });
    } catch (err: unknown) {
      if (cached) {
        return res.json({ success: true, id, source: 'stale-cache', ...cached });
      }
      const message = err instanceof Error ? err.message : 'Unable to fetch Airbnb reviews';
      console.warn(`[AirbnbReviews] Failed for ${id}:`, message);
      return res.status(502).json({ success: false, error: 'Unable to reach Airbnb right now' });
    }
  });

  // -------------------------------------------------------------
  // Vite Integration (Dev) vs Static Dist (Prod)
  // -------------------------------------------------------------
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');

    // Normalize trailing slashes on non-root paths to avoid canonical duplicates
    app.use((req, res, next) => {
      if (req.method === 'GET' && req.path.length > 1 && req.path.endsWith('/')) {
        const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
        return res.redirect(301, `${req.path.slice(0, -1)}${query}`);
      }
      next();
    });

    app.use(express.static(distDir, { redirect: false, index: false }));

    app.get('*', (req, res) => {
      const cleanPath = req.path.replace(/^\/+|\/+$/g, '');
      if (cleanPath) {
        const flatHtml = path.resolve(distDir, `${cleanPath}.html`);
        if (fs.existsSync(flatHtml)) {
          return res.sendFile(flatHtml);
        }
        const dirIndexHtml = path.resolve(distDir, cleanPath, 'index.html');
        if (fs.existsSync(dirIndexHtml)) {
          return res.sendFile(dirIndexHtml);
        }
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`> Saime application running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
