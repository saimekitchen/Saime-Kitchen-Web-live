import type { IncomingMessage, ServerResponse } from 'http';

const ALLOWED_AIRBNB_EXPERIENCES = new Set(['7138897', '7175203']);

interface AirbnbReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  text: string;
  avatar: string;
}

type VercelReq = IncomingMessage & {
  query?: Record<string, string | string[] | undefined>;
};

type VercelRes = ServerResponse & {
  status?: (code: number) => VercelRes;
  json?: (body: unknown) => void;
};

function sendJson(res: VercelRes, statusCode: number, payload: unknown): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(statusCode).json(payload);
    return;
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

function extractActivityReviews(node: unknown, out: AirbnbReview[], seen: Set<string>): void {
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
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  // Extract experience ID from query (?id=...) or path (/api/airbnb-reviews/:id)
  let rawId = '';
  const queryId = req.query?.id;
  if (typeof queryId === 'string') {
    rawId = queryId;
  } else if (Array.isArray(queryId) && typeof queryId[0] === 'string') {
    rawId = queryId[0];
  } else if (req.url) {
    const urlObj = new URL(req.url, 'https://www.saimekb.com');
    rawId = urlObj.searchParams.get('id') || urlObj.pathname.split('/').pop() || '';
  }

  const id = rawId.trim();
  if (!ALLOWED_AIRBNB_EXPERIENCES.has(id)) {
    res.setHeader('Cache-Control', 'no-store');
    sendJson(res, 404, { success: false, error: 'Experience not found' });
    return;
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
    const reviews: AirbnbReview[] = [];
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

    // Cache at Vercel Edge CDN for 1 hour, serve stale while revalidating for 24h
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    sendJson(res, 200, {
      success: true,
      id,
      source: 'live',
      fetchedAt: Date.now(),
      rating,
      reviewCount,
      coverImage,
      reviews: reviews.slice(0, 10),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to fetch Airbnb reviews';
    console.warn(`[AirbnbReviews Vercel] Failed for ${id}:`, message);
    res.setHeader('Cache-Control', 'no-store');
    sendJson(res, 502, { success: false, error: 'Unable to reach Airbnb right now' });
  }
}
