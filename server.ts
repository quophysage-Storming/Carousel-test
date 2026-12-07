import express from 'express';
import path from 'path';
import {
  CHANNELS,
  SEED_MOVIES,
  isShortOrClip,
  matchesMovieQuery,
  matchesMovieQueryRelaxed,
  scoreQueryMatch,
  type ChannelDef,
  type MovieItem,
} from './src/data/movies.ts';

const PORT = 3000;
const FEED_CACHE_TTL_MS = 120_000;
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface FeedCache {
  movies: MovieItem[];
  fetchedAt: number;
}

let feedCache: FeedCache = {
  movies: [...SEED_MOVIES],
  fetchedAt: 0,
};

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function parseFeedXml(xml: string, ch: ChannelDef): MovieItem[] {
  const results: MovieItem[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match: RegExpExecArray | null;
  while ((match = entryRegex.exec(xml)) !== null) {
    const entry = match[1];
    const idMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = entry.match(/<link[^>]+href="([^"]+)"/);
    if (!idMatch || !titleMatch) continue;
    const videoId = idMatch[1].trim();
    const title = decodeXmlEntities(titleMatch[1].trim());
    const linkHref = linkMatch ? linkMatch[1] : '';
    if (!videoId || isShortOrClip(linkHref, title)) continue;
    results.push({
      videoId,
      title,
      channelName: ch.name,
      channelHandle: ch.handle,
      startColor: ch.c1,
      endColor: ch.c2,
    });
  }
  return results;
}

async function fetchText(url: string, timeoutMs = 7500): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': UA,
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function fetchChannelFeed(ch: ChannelDef): Promise<MovieItem[]> {
  const uploadsPlaylist = ch.channelId.startsWith('UC') ? 'UULF' + ch.channelId.slice(2) : '';
  if (uploadsPlaylist) {
    const xml = await fetchText(`https://www.youtube.com/feeds/videos.xml?playlist_id=${uploadsPlaylist}`);
    if (xml) {
      const parsed = parseFeedXml(xml, ch);
      if (parsed.length > 0) return parsed;
    }
  }
  const fallbackXml = await fetchText(`https://www.youtube.com/feeds/videos.xml?channel_id=${ch.channelId}`);
  return fallbackXml ? parseFeedXml(fallbackXml, ch) : [];
}

async function getAllFeedMovies(forceRefresh = false): Promise<MovieItem[]> {
  const now = Date.now();
  if (!forceRefresh && now - feedCache.fetchedAt < FEED_CACHE_TTL_MS && feedCache.movies.length > 0) {
    return feedCache.movies;
  }

  const perChannel = await Promise.all(CHANNELS.map((ch) => fetchChannelFeed(ch)));
  const merged = new Map<string, MovieItem>();

  // Interleave channel items cleanly so carousel feels varied across all 9 channels
  const maxLen = Math.max(0, ...perChannel.map((list) => list.length));
  for (let i = 0; i < maxLen; i++) {
    for (const list of perChannel) {
      const item = list[i];
      if (item && !merged.has(item.videoId)) {
        merged.set(item.videoId, item);
      }
    }
  }

  for (const seed of SEED_MOVIES) {
    if (!merged.has(seed.videoId)) {
      merged.set(seed.videoId, seed);
    }
  }

  const combined = Array.from(merged.values());
  feedCache = {
    movies: combined,
    fetchedAt: now,
  };
  return combined;
}

function parseDurationSeconds(label?: string): number {
  if (!label) return 0;
  const parts = label.trim().split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function extractVideoRenderers(
  html: string,
  ch: ChannelDef,
  query: string
): { strict: MovieItem[]; relaxed: MovieItem[] } {
  const strict: MovieItem[] = [];
  const relaxed: MovieItem[] = [];
  const markers = ['"videoRenderer":{', '"gridVideoRenderer":{', '"compactVideoRenderer":{'];

  for (const marker of markers) {
    let idx = 0;
    while (idx < html.length) {
      const start = html.indexOf(marker, idx);
      if (start === -1) break;
      const objStart = start + marker.length - 1;
      let depth = 0;
      let inString = false;
      let escaped = false;
      let end = -1;

      for (let i = objStart; i < html.length; i++) {
        const c = html[i];
        if (inString) {
          if (escaped) {
            escaped = false;
          } else if (c === '\\') {
            escaped = true;
          } else if (c === '"') {
            inString = false;
          }
        } else {
          if (c === '"') {
            inString = true;
          } else if (c === '{') {
            depth++;
          } else if (c === '}') {
            depth--;
            if (depth === 0) {
              end = i;
              break;
            }
          }
        }
      }

      if (end === -1) break;
      idx = end + 1;

      try {
        const raw = html.slice(objStart, end + 1);
        const vr = JSON.parse(raw) as {
          videoId?: string;
          upcomingEventData?: unknown;
          title?: { runs?: Array<{ text?: string }>; simpleText?: string };
          lengthText?: { simpleText?: string };
          badges?: Array<{ metadataBadgeRenderer?: { label?: string; style?: string } }>;
          thumbnailOverlays?: Array<{
            thumbnailOverlayTimeStatusRenderer?: { text?: { simpleText?: string } };
          }>;
          navigationEndpoint?: { commandMetadata?: { webCommandMetadata?: { url?: string } } };
        };
        if (!vr.videoId || vr.upcomingEventData) continue;
        const navUrl = vr.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || '';
        const title = (vr.title?.runs?.map((r) => r.text || '').join('') || vr.title?.simpleText || '').trim();
        if (!title || isShortOrClip(navUrl, title)) continue;

        const isPaidRental = vr.badges?.some((b) => {
          const lbl = (b?.metadataBadgeRenderer?.label || '').toLowerCase();
          return lbl.includes('buy') || lbl.includes('rent');
        });
        if (isPaidRental) continue;

        const overlayDuration =
          vr.thumbnailOverlays?.find((o) => o?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText)
            ?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText || '';
        const durationLabel = (vr.lengthText?.simpleText || overlayDuration).trim();
        if (durationLabel) {
          const secs = parseDurationSeconds(durationLabel);
          if (secs > 0 && secs < 900) continue; // exclude < 15min clips/trailers
        } else {
          // Live streams or premieres without fixed duration
          continue;
        }

        const candidate: MovieItem = {
          videoId: vr.videoId,
          title,
          channelName: ch.name,
          channelHandle: ch.handle,
          startColor: ch.c1,
          endColor: ch.c2,
          durationLabel,
        };
        if (matchesMovieQuery(query, candidate)) {
          strict.push(candidate);
        } else if (matchesMovieQueryRelaxed(query, candidate)) {
          relaxed.push(candidate);
        }
      } catch {
        // Ignore malformed chunk
      }
    }
  }
  return { strict, relaxed };
}

const SEARCH_CACHE_TTL_MS = 60_000;
const searchCache = new Map<string, { results: MovieItem[]; fetchedAt: number }>();

async function searchAllChannels(query: string): Promise<MovieItem[]> {
  const qTrim = query.trim();
  if (!qTrim) return [];

  const qLow = qTrim.toLowerCase();
  const cached = searchCache.get(qLow);
  if (cached && Date.now() - cached.fetchedAt < SEARCH_CACHE_TTL_MS) {
    return cached.results;
  }

  const baseCatalog = await getAllFeedMovies(false);
  const byId = new Map<string, MovieItem>();
  const relaxedById = new Map<string, MovieItem>();

  for (const item of baseCatalog) {
    if (matchesMovieQuery(qTrim, item)) {
      byId.set(item.videoId, item);
    } else if (matchesMovieQueryRelaxed(qTrim, item)) {
      relaxedById.set(item.videoId, item);
    }
  }

  const encoded = encodeURIComponent(qTrim);
  const remotePerChannel = await Promise.all(
    CHANNELS.map(async (ch) => {
      const html = await fetchText(
        `https://www.youtube.com/channel/${ch.channelId}/search?query=${encoded}`,
        6500
      );
      if (!html) return { strict: [], relaxed: [] };
      return extractVideoRenderers(html, ch, qTrim);
    })
  );

  for (const { strict, relaxed } of remotePerChannel) {
    for (const item of strict) {
      if (!byId.has(item.videoId)) {
        byId.set(item.videoId, item);
      }
    }
    for (const item of relaxed) {
      if (!byId.has(item.videoId) && !relaxedById.has(item.videoId)) {
        relaxedById.set(item.videoId, item);
      }
    }
  }

  const finalMap = byId.size > 0 ? byId : relaxedById;
  const sorted = Array.from(finalMap.values()).sort(
    (a, b) => scoreQueryMatch(qLow, b.title) - scoreQueryMatch(qLow, a.title)
  );
  if (sorted.length > 0) {
    if (searchCache.size > 80) {
      const firstKey = searchCache.keys().next().value;
      if (firstKey !== undefined) searchCache.delete(firstKey);
    }
    searchCache.set(qLow, { results: sorted, fetchedAt: Date.now() });
  }
  return sorted;
}

async function startServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/movies', async (req, res) => {
    const refresh = req.query.refresh === '1';
    try {
      const movies = await getAllFeedMovies(refresh);
      res.json({ movies });
    } catch {
      res.json({ movies: SEED_MOVIES });
    }
  });

  app.get('/api/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      res.json({ results: [] });
      return;
    }
    try {
      const results = await searchAllChannels(q);
      res.json({ results });
    } catch {
      const fallback = SEED_MOVIES.filter((m) => matchesMovieQuery(q, m));
      res.json({ results: fallback });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve('dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Free flix server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
