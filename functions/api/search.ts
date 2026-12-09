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
} from '../../src/data/movies';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const YT_CONSENT_COOKIE =
  'CONSENT=YES+cb.20210328-17-p0.en+FX+634; SOCS=CAESHAgBEhJnd3NfMjAyMzA4MTAtMF9SQzIaAmVuIAEaBgiA_LyaBg';
const CHANNEL_BY_ID = new Map(CHANNELS.map((c) => [c.channelId, c]));

async function filterEmbeddableMovies(list: MovieItem[]): Promise<MovieItem[]> {
  const valid = list.filter((m) => isValidFullLengthMovie(m));
  if (valid.length === 0) return [];
  const kept = new Array<MovieItem | null>(valid.length).fill(null);
  let idx = 0;
  const workers = Math.min(18, valid.length);
  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (idx < valid.length) {
        const cur = idx++;
        const item = valid[cur];
        if (SEED_RESTRICTED_IDS.has(item.videoId)) continue;
        try {
          const r = await fetch(
            `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${item.videoId}`)}&format=json`,
            { signal: AbortSignal.timeout(2500) }
          );
          if (r.status === 200 || (r.status !== 401 && r.status !== 403 && r.status !== 404)) {
            kept[cur] = item;
          }
        } catch {
          kept[cur] = item;
        }
      }
    })
  );
  return kept.filter((m): m is MovieItem => m !== null);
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

function extractVideoRenderers(html: string, ch: ChannelDef, query: string) {
  const strict: MovieItem[] = [];
  const meta: MovieItem[] = [];
  const channelRelevant: MovieItem[] = [];
  const hasExplicitNoResults =
    html.includes('This channel has no videos that match') || html.includes('No results found');

  for (const marker of ['"videoRenderer":{', '"gridVideoRenderer":{', '"compactVideoRenderer":{']) {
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
          if (escaped) escaped = false;
          else if (c === '\\') escaped = true;
          else if (c === '"') inString = false;
        } else {
          if (c === '"') inString = true;
          else if (c === '{') depth++;
          else if (c === '}') {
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
        const vr = JSON.parse(html.slice(objStart, end + 1)) as {
          videoId?: string;
          upcomingEventData?: unknown;
          title?: { runs?: Array<{ text?: string }>; simpleText?: string };
          descriptionSnippet?: { runs?: Array<{ text?: string }>; simpleText?: string };
          detailedMetadataSnippets?: Array<{
            snippetText?: { runs?: Array<{ text?: string }>; simpleText?: string };
          }>;
          ownerText?: {
            runs?: Array<{ navigationEndpoint?: { browseEndpoint?: { browseId?: string } } }>;
          };
          lengthText?: {
            simpleText?: string;
            accessibility?: { accessibilityData?: { label?: string } };
          };
          badges?: Array<{ metadataBadgeRenderer?: { label?: string } }>;
          thumbnailOverlays?: Array<{
            thumbnailOverlayTimeStatusRenderer?: { text?: { simpleText?: string } };
          }>;
          navigationEndpoint?: { commandMetadata?: { webCommandMetadata?: { url?: string } } };
        };

        if (!vr.videoId || vr.upcomingEventData) continue;
        const navUrl = vr.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || '';
        const title = (vr.title?.runs?.map((r) => r.text || '').join('') || vr.title?.simpleText || '').trim();
        if (!title || isShortOrClip(navUrl, title)) continue;

        const isPaid = vr.badges?.some((b) => /buy|rent/i.test(b?.metadataBadgeRenderer?.label || ''));
        if (isPaid) continue;

        const ownerId =
          vr.ownerText?.runs?.find((r) => r.navigationEndpoint?.browseEndpoint?.browseId)?.navigationEndpoint?.browseEndpoint
            ?.browseId || '';
        let resolvedChannel = ch;
        if (ownerId) {
          const matchedCh = CHANNEL_BY_ID.get(ownerId);
          if (!matchedCh) continue;
          resolvedChannel = matchedCh;
        }

        const overlayDur =
          vr.thumbnailOverlays?.find((o) => o?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText)
            ?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText || '';
        let durationLabel = (vr.lengthText?.simpleText || overlayDur).trim();
        let secs = parseDurationSeconds(durationLabel);
        if (!secs && vr.lengthText?.accessibility?.accessibilityData?.label) {
          secs = parseAccessibilityDurationSeconds(vr.lengthText.accessibility.accessibilityData.label);
          if (secs > 0 && !durationLabel) durationLabel = formatSecondsCompact(secs);
        }
        if (secs < MIN_MOVIE_DURATION_SECONDS) continue;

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
          channelRelevant.push(candidate);
        }
      } catch {
        // Ignore invalid chunk
      }
    }
  }
  return { strict, meta, channelRelevant };
}

export async function onRequestGet({ request }: { request: Request }): Promise<Response> {
  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim();
  if (!q) {
    return Response.json({ results: [] }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const core = extractCoreSearchQuery(q);
  const ytQuery = core && core.length >= 3 ? core : q;
  const encoded = encodeURIComponent(ytQuery);

  const strictById = new Map<string, MovieItem>();
  const metaById = new Map<string, MovieItem>();
  const channelRelevantById = new Map<string, MovieItem>();

  for (const s of SEED_MOVIES) {
    if (matchesMovieQuery(q, s)) strictById.set(s.videoId, s);
    else if (matchesMovieQueryRelaxed(q, s)) metaById.set(s.videoId, s);
  }

  const settled = await Promise.allSettled(
    CHANNELS.map(async (ch) => {
      const res = await fetch(`https://www.youtube.com/channel/${ch.channelId}/search?query=${encoded}`, {
        headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', Cookie: YT_CONSENT_COOKIE },
        signal: AbortSignal.timeout(4200),
      });
      if (!res.ok) return { strict: [], meta: [], channelRelevant: [] };
      const html = await res.text();
      return extractVideoRenderers(html, ch, q);
    })
  );

  for (const res of settled) {
    if (res.status !== 'fulfilled') continue;
    for (const item of res.value.strict) if (!strictById.has(item.videoId)) strictById.set(item.videoId, item);
    for (const item of res.value.meta) {
      if (!strictById.has(item.videoId) && !metaById.has(item.videoId)) metaById.set(item.videoId, item);
    }
    for (const item of res.value.channelRelevant) {
      if (!strictById.has(item.videoId) && !metaById.has(item.videoId) && !channelRelevantById.has(item.videoId)) {
        channelRelevantById.set(item.videoId, item);
      }
    }
  }

  const merged = new Map<string, { item: MovieItem; weight: number }>();
  for (const [id, item] of strictById) merged.set(id, { item, weight: 2000 });
  for (const [id, item] of metaById) if (!merged.has(id)) merged.set(id, { item, weight: 400 });
  if (merged.size === 0) {
    for (const [id, item] of channelRelevantById) merged.set(id, { item, weight: 100 });
  }

  const qLow = q.toLowerCase();
  const sorted = Array.from(merged.values())
    .sort((a, b) => (b.weight + scoreQueryMatch(qLow, b.item.title)) - (a.weight + scoreQueryMatch(qLow, a.item.title)))
    .map((entry) => entry.item);

  const playableResults = await filterEmbeddableMovies(sorted);
  return Response.json({ results: playableResults }, { headers: { 'Cache-Control': 'no-store' } });
}
