import express from 'express';
import fs from 'fs';
import path from 'path';
import {
  CHANNELS,
  MIN_MOVIE_DURATION_SECONDS,
  SEED_MOVIES,
  SEED_RESTRICTED_IDS,
  extractCoreSearchQuery,
  isShortOrClip,
  isValidFullLengthMovie,
  matchesMovieQuery,
  matchesMovieQueryRelaxed,
  matchesTextTokens,
  parseDurationSeconds,
  scoreQueryMatch,
  type ChannelDef,
  type MovieItem,
} from './src/data/movies.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectSeoIntoHtml,
} from './src/data/seo.ts';

const PORT = 3000;
const FEED_CACHE_TTL_MS = 180_000;
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const YT_CONSENT_COOKIE =
  'CONSENT=YES+cb.20210328-17-p0.en+FX+634; SOCS=CAESHAgBEhJnd3NfMjAyMzA4MTAtMF9SQzIaAmVuIAEaBgiA_LyaBg';
const CHANNEL_BY_ID = new Map(CHANNELS.map((c) => [c.channelId, c]));

interface FeedCache {
  movies: MovieItem[];
  fetchedAt: number;
}

const embedCheckCache = new Map<string, boolean>();

async function isVideoEmbeddable(videoId: string): Promise<boolean> {
  if (!videoId || SEED_RESTRICTED_IDS.has(videoId)) return false;
  const cached = embedCheckCache.get(videoId);
  if (cached !== undefined) return cached;
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (res.status === 200) {
      if (embedCheckCache.size > 4000) embedCheckCache.clear();
      embedCheckCache.set(videoId, true);
      return true;
    }
    if (res.status === 401 || res.status === 403 || res.status === 404) {
      if (embedCheckCache.size > 4000) embedCheckCache.clear();
      embedCheckCache.set(videoId, false);
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

async function filterEmbeddableMovies(list: MovieItem[]): Promise<MovieItem[]> {
  const valid = list.filter((m) => isValidFullLengthMovie(m));
  if (valid.length === 0) return [];
  const results = new Array<MovieItem | null>(valid.length).fill(null);
  let idx = 0;
  const concurrency = Math.min(16, valid.length);
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      while (idx < valid.length) {
        const cur = idx++;
        const item = valid[cur];
        if (await isVideoEmbeddable(item.videoId)) {
          results[cur] = item;
        }
      }
    })
  );
  return results.filter((m): m is MovieItem => m !== null);
}

function loadInitialCatalog(): MovieItem[] {
  const byId = new Map<string, MovieItem>();
  try {
    const raw = fs.readFileSync(path.resolve('public/catalog.json'), 'utf8');
    const parsed = JSON.parse(raw) as MovieItem[];
    if (Array.isArray(parsed)) {
      for (const m of parsed) {
        if (isValidFullLengthMovie(m)) byId.set(m.videoId, m);
      }
    }
  } catch {
    // Ignore missing static catalog
  }
  for (const s of SEED_MOVIES) {
    if (isValidFullLengthMovie(s) && !byId.has(s.videoId)) byId.set(s.videoId, s);
  }
  return Array.from(byId.values());
}

let feedCache: FeedCache = {
  movies: loadInitialCatalog(),
  fetchedAt: 0,
};

async function fetchText(url: string, timeoutMs = 6500): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': UA,
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie: YT_CONSENT_COOKIE,
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function extractBalancedJson(src: string, marker: string, startIdx: number): { json: string; nextIdx: number } | null {
  const pos = src.indexOf(marker, startIdx);
  if (pos === -1) return null;
  const objStart = pos + marker.length - 1;
  let depth = 0;
  let inString = false;
  let escaped = false;
  let end = -1;

  for (let i = objStart; i < src.length; i++) {
    const c = src[i];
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
  if (end === -1) return null;
  return { json: src.slice(objStart, end + 1), nextIdx: end + 1 };
}

function extractLongFormVideosFromHtml(html: string, ch: ChannelDef): MovieItem[] {
  const out: MovieItem[] = [];
  const seen = new Set<string>();

  // 1. Parse YouTube 2025/2026 /videos lockupViewModel blocks
  let idx = 0;
  while (idx < html.length) {
    const found = extractBalancedJson(html, '"lockupViewModel":{', idx);
    if (!found) break;
    idx = found.nextIdx;
    try {
      const lk = JSON.parse(found.json) as {
        contentId?: string;
        contentType?: string;
        metadata?: {
          lockupMetadataViewModel?: {
            title?: { content?: string };
          };
        };
        contentImage?: {
          thumbnailViewModel?: {
            overlays?: Array<{
              thumbnailBottomOverlayViewModel?: {
                badges?: Array<{
                  thumbnailBadgeViewModel?: { text?: string; badgeStyle?: string };
                }>;
              };
            }>;
          };
        };
      };
      const videoId = (lk.contentId || '').trim();
      if (!videoId || seen.has(videoId)) continue;
      if (lk.contentType && lk.contentType !== 'LOCKUP_CONTENT_TYPE_VIDEO') continue;

      const title = (lk.metadata?.lockupMetadataViewModel?.title?.content || '').trim();
      if (!title || isShortOrClip('', title)) continue;

      const badges =
        lk.contentImage?.thumbnailViewModel?.overlays?.flatMap(
          (o) => o?.thumbnailBottomOverlayViewModel?.badges || []
        ) || [];
      const durText =
        badges.find((b) => /\d+:\d+/.test(b?.thumbnailBadgeViewModel?.text || ''))
          ?.thumbnailBadgeViewModel?.text?.trim() || '';
      const isShortBadge = badges.some((b) =>
        /short|live|upcoming|premiere/i.test(b?.thumbnailBadgeViewModel?.text || b?.thumbnailBadgeViewModel?.badgeStyle || '')
      );
      if (isShortBadge || !durText) continue;

      const secs = parseDurationSeconds(durText);
      if (secs < MIN_MOVIE_DURATION_SECONDS) continue; // strict >= 1 hour

      seen.add(videoId);
      out.push({
        videoId,
        title,
        channelName: ch.name,
        channelHandle: ch.handle,
        startColor: ch.c1,
        endColor: ch.c2,
        durationLabel: durText,
      });
    } catch {
      // Ignore malformed chunk
    }
  }

  // 2. Fallback: parse gridVideoRenderer / videoRenderer blocks if present
  for (const marker of ['"gridVideoRenderer":{', '"videoRenderer":{']) {
    let vIdx = 0;
    while (vIdx < html.length) {
      const found = extractBalancedJson(html, marker, vIdx);
      if (!found) break;
      vIdx = found.nextIdx;
      try {
        const vr = JSON.parse(found.json) as {
          videoId?: string;
          upcomingEventData?: unknown;
          title?: { runs?: Array<{ text?: string }>; simpleText?: string };
          lengthText?: { simpleText?: string };
          thumbnailOverlays?: Array<{
            thumbnailOverlayTimeStatusRenderer?: { text?: { simpleText?: string } };
          }>;
          navigationEndpoint?: { commandMetadata?: { webCommandMetadata?: { url?: string } } };
        };
        const videoId = (vr.videoId || '').trim();
        if (!videoId || vr.upcomingEventData || seen.has(videoId)) continue;
        const navUrl = vr.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || '';
        const title = (vr.title?.runs?.map((r) => r.text || '').join('') || vr.title?.simpleText || '').trim();
        if (!title || isShortOrClip(navUrl, title)) continue;

        const overlayDur =
          vr.thumbnailOverlays?.find((o) => o?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText)
            ?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText || '';
        const durText = (vr.lengthText?.simpleText || overlayDur).trim();
        const secs = parseDurationSeconds(durText);
        if (secs < MIN_MOVIE_DURATION_SECONDS) continue;

        seen.add(videoId);
        out.push({
          videoId,
          title,
          channelName: ch.name,
          channelHandle: ch.handle,
          startColor: ch.c1,
          endColor: ch.c2,
          durationLabel: durText,
        });
      } catch {
        // Ignore malformed chunk
      }
    }
  }

  return out;
}

async function fetchChannelFeed(ch: ChannelDef): Promise<MovieItem[]> {
  const [latestHtml, popularHtml] = await Promise.all([
    fetchText(`https://www.youtube.com/channel/${ch.channelId}/videos`, 4500),
    fetchText(`https://www.youtube.com/channel/${ch.channelId}/videos?view=0&sort=p`, 4500),
  ]);

  const merged = new Map<string, MovieItem>();
  for (const html of [latestHtml, popularHtml]) {
    if (!html) continue;
    for (const item of extractLongFormVideosFromHtml(html, ch)) {
      if (!merged.has(item.videoId)) merged.set(item.videoId, item);
    }
  }

  return Array.from(merged.values());
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickFreshCarouselSelection(pool: MovieItem[], maxCount = 54): MovieItem[] {
  const byChannel = new Map<string, MovieItem[]>();
  for (const item of pool) {
    const list = byChannel.get(item.channelHandle) || [];
    list.push(item);
    byChannel.set(item.channelHandle, list);
  }
  for (const list of byChannel.values()) {
    shuffleInPlace(list);
  }

  const channelKeys = shuffleInPlace(Array.from(byChannel.keys()));
  const selected: MovieItem[] = [];
  let round = 0;
  while (selected.length < maxCount) {
    let addedInRound = false;
    for (const key of channelKeys) {
      const list = byChannel.get(key);
      if (list && round < list.length) {
        selected.push(list[round]);
        addedInRound = true;
        if (selected.length >= maxCount) break;
      }
    }
    if (!addedInRound) break;
    round++;
  }
  return shuffleInPlace(selected);
}

async function getAllFeedMovies(forceRefresh = false): Promise<MovieItem[]> {
  const now = Date.now();
  if (!forceRefresh && now - feedCache.fetchedAt < FEED_CACHE_TTL_MS && feedCache.movies.length > 0) {
    return feedCache.movies;
  }

  const settled = await Promise.allSettled(CHANNELS.map((ch) => fetchChannelFeed(ch)));
  const perChannel = settled.map((r) => (r.status === 'fulfilled' ? r.value : []));
  const merged = new Map<string, MovieItem>();

  const maxLen = Math.max(0, ...perChannel.map((list) => list.length));
  for (let i = 0; i < maxLen; i++) {
    for (const list of perChannel) {
      const item = list[i];
      if (item && !merged.has(item.videoId)) {
        merged.set(item.videoId, item);
      }
    }
  }

  for (const seed of loadInitialCatalog()) {
    if (!merged.has(seed.videoId)) {
      merged.set(seed.videoId, seed);
    }
  }

  const combined = Array.from(merged.values()).filter((m) => isValidFullLengthMovie(m));
  feedCache = {
    movies: combined,
    fetchedAt: now,
  };
  return combined;
}

function parseAccessibilityDurationSeconds(label?: string): number {
  if (!label) return 0;
  const hrs = Number(label.match(/(\d+)\s*hour/i)?.[1] || 0);
  const mins = Number(label.match(/(\d+)\s*minute/i)?.[1] || 0);
  const secs = Number(label.match(/(\d+)\s*second/i)?.[1] || 0);
  return hrs * 3600 + mins * 60 + secs;
}

function formatSecondsCompact(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds <= 0) return '';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface ExtractedChannelHits {
  strict: MovieItem[];
  meta: MovieItem[];
  channelRelevant: MovieItem[];
}

function extractVideoRenderers(
  html: string,
  ch: ChannelDef,
  query: string
): ExtractedChannelHits {
  const strict: MovieItem[] = [];
  const meta: MovieItem[] = [];
  const channelRelevant: MovieItem[] = [];
  const hasExplicitNoResults =
    html.includes('This channel has no videos that match') ||
    html.includes('No results found');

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
          descriptionSnippet?: { runs?: Array<{ text?: string }>; simpleText?: string };
          detailedMetadataSnippets?: Array<{
            snippetText?: { runs?: Array<{ text?: string }>; simpleText?: string };
          }>;
          ownerText?: {
            runs?: Array<{
              text?: string;
              navigationEndpoint?: { browseEndpoint?: { browseId?: string } };
            }>;
          };
          lengthText?: {
            simpleText?: string;
            accessibility?: { accessibilityData?: { label?: string } };
          };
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

        // Ensure video actually belongs to one of our curated channels when owner metadata is present
        const ownerBrowseId =
          vr.ownerText?.runs?.find((r) => r.navigationEndpoint?.browseEndpoint?.browseId)
            ?.navigationEndpoint?.browseEndpoint?.browseId || '';
        let resolvedChannel = ch;
        if (ownerBrowseId) {
          const matchedCh = CHANNEL_BY_ID.get(ownerBrowseId);
          if (!matchedCh) continue;
          resolvedChannel = matchedCh;
        }

        const overlayDuration =
          vr.thumbnailOverlays?.find((o) => o?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText)
            ?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText || '';
        let durationLabel = (vr.lengthText?.simpleText || overlayDuration).trim();
        let secs = parseDurationSeconds(durationLabel);
        if (!secs && vr.lengthText?.accessibility?.accessibilityData?.label) {
          secs = parseAccessibilityDurationSeconds(vr.lengthText.accessibility.accessibilityData.label);
          if (secs > 0 && !durationLabel) {
            durationLabel = formatSecondsCompact(secs);
          }
        }
        if (secs < MIN_MOVIE_DURATION_SECONDS) continue; // strictly require >= 1 hour (3600s), exclude all shorts/clips/episodes

        const descRuns = vr.descriptionSnippet?.runs?.map((r) => r.text || '').join('') || '';
        const detailRuns =
          vr.detailedMetadataSnippets
            ?.map((s) => s.snippetText?.runs?.map((r) => r.text || '').join('') || s.snippetText?.simpleText || '')
            .join(' ') || '';
        const metaText = `${descRuns} ${vr.descriptionSnippet?.simpleText || ''} ${detailRuns}`.trim();

        const candidate: MovieItem = {
          videoId: vr.videoId,
          title,
          channelName: resolvedChannel.name,
          channelHandle: resolvedChannel.handle,
          startColor: resolvedChannel.c1,
          endColor: resolvedChannel.c2,
          durationLabel,
        };

        if (matchesMovieQuery(query, candidate)) {
          strict.push(candidate);
        } else if (matchesMovieQueryRelaxed(query, candidate) || matchesTextTokens(query, metaText)) {
          meta.push(candidate);
        } else if (!hasExplicitNoResults) {
          // YouTube's channel search confirmed a relevant >=1h movie hit via cast/tags/captions
          channelRelevant.push(candidate);
        }
      } catch {
        // Ignore malformed chunk
      }
    }
  }
  return { strict, meta, channelRelevant };
}

const SEARCH_CACHE_TTL_MS = 60_000;
const searchCache = new Map<string, { results: MovieItem[]; fetchedAt: number }>();

async function fetchSingleChannelSearch(
  ch: ChannelDef,
  searchQuery: string,
  matchQuery: string
): Promise<ExtractedChannelHits> {
  const encoded = encodeURIComponent(searchQuery);
  let html = await fetchText(
    `https://www.youtube.com/channel/${ch.channelId}/search?query=${encoded}`,
    3800
  );
  if (!html) {
    html = await fetchText(
      `https://www.youtube.com/${ch.handle}/search?query=${encoded}`,
      3500
    );
  }
  if (!html) return { strict: [], meta: [], channelRelevant: [] };
  return extractVideoRenderers(html, ch, matchQuery);
}

async function searchAllChannels(query: string): Promise<MovieItem[]> {
  const qTrim = query.trim();
  if (!qTrim) return [];

  const qLow = qTrim.toLowerCase();
  const cached = searchCache.get(qLow);
  if (cached && Date.now() - cached.fetchedAt < SEARCH_CACHE_TTL_MS) {
    return cached.results;
  }

  const baseCatalog = await getAllFeedMovies(false);
  const strictById = new Map<string, MovieItem>();
  const metaById = new Map<string, MovieItem>();
  const channelRelevantById = new Map<string, MovieItem>();

  for (const item of baseCatalog) {
    if (matchesMovieQuery(qTrim, item)) {
      strictById.set(item.videoId, item);
    } else if (matchesMovieQueryRelaxed(qTrim, item)) {
      metaById.set(item.videoId, item);
    }
  }

  const coreQuery = extractCoreSearchQuery(qTrim);
  const ytQuery = coreQuery && coreQuery.length >= 3 ? coreQuery : qTrim;

  const settled = await Promise.allSettled(
    CHANNELS.map((ch) => fetchSingleChannelSearch(ch, ytQuery, qTrim))
  );

  for (const res of settled) {
    if (res.status !== 'fulfilled') continue;
    const { strict, meta, channelRelevant } = res.value;
    for (const item of strict) {
      if (!strictById.has(item.videoId)) strictById.set(item.videoId, item);
    }
    for (const item of meta) {
      if (!strictById.has(item.videoId) && !metaById.has(item.videoId)) {
        metaById.set(item.videoId, item);
      }
    }
    for (const item of channelRelevant) {
      if (
        !strictById.has(item.videoId) &&
        !metaById.has(item.videoId) &&
        !channelRelevantById.has(item.videoId)
      ) {
        channelRelevantById.set(item.videoId, item);
      }
    }
  }

  // Prefer strict title hits + description/relaxed hits; fall back to YouTube channel-relevant full movies if empty
  const merged = new Map<string, { item: MovieItem; tierWeight: number }>();
  for (const [id, item] of strictById) {
    merged.set(id, { item, tierWeight: 2000 });
  }
  for (const [id, item] of metaById) {
    if (!merged.has(id)) {
      merged.set(id, { item, tierWeight: 400 });
    }
  }
  if (merged.size === 0) {
    for (const [id, item] of channelRelevantById) {
      merged.set(id, { item, tierWeight: 100 });
    }
  }

  const sorted = Array.from(merged.values())
    .sort((a, b) => {
      const sa = a.tierWeight + scoreQueryMatch(qLow, a.item.title);
      const sb = b.tierWeight + scoreQueryMatch(qLow, b.item.title);
      return sb - sa;
    })
    .map((entry) => entry.item);

  const filtered = await filterEmbeddableMovies(sorted);

  if (filtered.length > 0) {
    if (searchCache.size > 80) {
      const firstKey = searchCache.keys().next().value;
      if (firstKey !== undefined) searchCache.delete(firstKey);
    }
    searchCache.set(qLow, { results: filtered, fetchedAt: Date.now() });
  }
  return filtered;
}

function getRequestOrigin(req: express.Request): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const fwdProto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim();
  const proto = fwdProto || req.protocol || 'https';
  const fwdHost = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim();
  const host = fwdHost || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`.replace(/\/+$/, '');
}

const STATIC_EXT_RE = /\.(?:js|css|json|xml|txt|png|jpe?g|webp|svg|ico|woff2?|map|swb|tsx?|mjs|cjs)$/i;

async function startServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/robots.txt', (req, res) => {
    res.type('text/plain; charset=utf-8').send(buildRobotsTxt(getRequestOrigin(req)));
  });

  app.get('/sitemap.xml', (_req, res) => {
    const origin = getRequestOrigin(_req);
    const pool = feedCache.movies.length > 0 ? feedCache.movies : SEED_MOVIES;
    res
      .type('application/xml; charset=utf-8')
      .set('Cache-Control', 'public, max-age=3600')
      .send(buildSitemapXml(origin, pool));
  });

  app.get('/api/movies', async (req, res) => {
    const refresh = req.query.refresh === '1';
    try {
      const pool = await getAllFeedMovies(refresh);
      const candidates = pickFreshCarouselSelection(pool, 84);
      const movies = (await filterEmbeddableMovies(candidates)).slice(0, 54);
      res.json({ movies });
    } catch {
      res.json({ movies: pickFreshCarouselSelection([...SEED_MOVIES], 45) });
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
      const fallback = SEED_MOVIES.filter((m) => isValidFullLengthMovie(m) && matchesMovieQuery(q, m));
      res.json({ results: fallback });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });

    app.use(async (req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.path.startsWith('/api/') ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/src/') ||
        req.path.startsWith('/node_modules/') ||
        STATIC_EXT_RE.test(req.path) ||
        !req.accepts('html')
      ) {
        return next();
      }
      try {
        const rawHtml = fs.readFileSync(path.resolve('index.html'), 'utf8');
        const q = typeof req.query.q === 'string' ? req.query.q : undefined;
        const pool = feedCache.movies.length > 0 ? feedCache.movies : SEED_MOVIES;
        const seoHtml = injectSeoIntoHtml(rawHtml, req.path, getRequestOrigin(req), pool, q);
        const transformed = await vite.transformIndexHtml(req.originalUrl, seoHtml);
        res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(transformed);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve('dist');
    const distTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    app.use(express.static(distDir, { index: false }));
    app.get('/{*splat}', (req, res) => {
      const q = typeof req.query.q === 'string' ? req.query.q : undefined;
      const pool = feedCache.movies.length > 0 ? feedCache.movies : SEED_MOVIES;
      const seoHtml = injectSeoIntoHtml(distTemplate, req.path, getRequestOrigin(req), pool, q);
      res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(seoHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Free flix server listening on http://0.0.0.0:${PORT}`);
    // Pre-warm rich >=1h catalog across all 9 channels for instant search & home feeds
    void getAllFeedMovies(true);
  });
}

startServer();
