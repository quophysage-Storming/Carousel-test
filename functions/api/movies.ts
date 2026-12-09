import {
  CHANNELS,
  MIN_MOVIE_DURATION_SECONDS,
  SEED_MOVIES,
  SEED_RESTRICTED_IDS,
  isShortOrClip,
  isValidFullLengthMovie,
  parseDurationSeconds,
  type ChannelDef,
  type MovieItem,
} from '../../src/data/movies';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const YT_CONSENT_COOKIE =
  'CONSENT=YES+cb.20210328-17-p0.en+FX+634; SOCS=CAESHAgBEhJnd3NfMjAyMzA4MTAtMF9SQzIaAmVuIAEaBgiA_LyaBg';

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
  return end === -1 ? null : { json: src.slice(objStart, end + 1), nextIdx: end + 1 };
}

function extractLongFormVideos(html: string, ch: ChannelDef): MovieItem[] {
  const out: MovieItem[] = [];
  const seen = new Set<string>();
  for (const marker of ['"lockupViewModel":{', '"gridVideoRenderer":{', '"videoRenderer":{']) {
    let idx = 0;
    while (idx < html.length) {
      const found = extractBalancedJson(html, marker, idx);
      if (!found) break;
      idx = found.nextIdx;
      try {
        const obj = JSON.parse(found.json) as Record<string, unknown>;
        if (obj.upcomingEventData) continue;
        let videoId = '';
        let title = '';
        let durText = '';
        let navUrl = '';
        if (marker === '"lockupViewModel":{') {
          videoId = String(obj.contentId || '').trim();
          if (!videoId || (obj.contentType && obj.contentType !== 'LOCKUP_CONTENT_TYPE_VIDEO')) continue;
          const meta = obj.metadata as { lockupMetadataViewModel?: { title?: { content?: string } } } | undefined;
          title = (meta?.lockupMetadataViewModel?.title?.content || '').trim();
          const cImg = obj.contentImage as {
            thumbnailViewModel?: {
              overlays?: Array<{
                thumbnailBottomOverlayViewModel?: {
                  badges?: Array<{ thumbnailBadgeViewModel?: { text?: string } }>;
                };
              }>;
            };
          } | undefined;
          const badges = cImg?.thumbnailViewModel?.overlays?.flatMap((o) => o?.thumbnailBottomOverlayViewModel?.badges || []) || [];
          durText =
            badges.find((b) => /\d+:\d+/.test(b?.thumbnailBadgeViewModel?.text || ''))?.thumbnailBadgeViewModel?.text?.trim() || '';
        } else {
          videoId = String(obj.videoId || '').trim();
          const tObj = obj.title as { runs?: Array<{ text?: string }>; simpleText?: string } | undefined;
          title = (tObj?.runs?.map((r) => r.text || '').join('') || tObj?.simpleText || '').trim();
          const nav = obj.navigationEndpoint as { commandMetadata?: { webCommandMetadata?: { url?: string } } } | undefined;
          navUrl = nav?.commandMetadata?.webCommandMetadata?.url || '';
          const lenObj = obj.lengthText as { simpleText?: string } | undefined;
          const ovs = obj.thumbnailOverlays as Array<{ thumbnailOverlayTimeStatusRenderer?: { text?: { simpleText?: string } } }> | undefined;
          durText = (
            lenObj?.simpleText ||
            ovs?.find((o) => o?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText)?.thumbnailOverlayTimeStatusRenderer?.text
              ?.simpleText ||
            ''
          ).trim();
        }
        if (!videoId || !title || seen.has(videoId) || isShortOrClip(navUrl, title)) continue;
        if (parseDurationSeconds(durText) < MIN_MOVIE_DURATION_SECONDS) continue;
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
        // Skip invalid JSON chunk
      }
    }
  }
  return out;
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function onRequestGet(): Promise<Response> {
  try {
    const settled = await Promise.allSettled(
      CHANNELS.map(async (ch) => {
        const res = await fetch(`https://www.youtube.com/channel/${ch.channelId}/videos`, {
          headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', Cookie: YT_CONSENT_COOKIE },
          signal: AbortSignal.timeout(4500),
        });
        if (!res.ok) return [];
        const html = await res.text();
        return extractLongFormVideos(html, ch);
      })
    );

    const byId = new Map<string, MovieItem>();
    for (const r of settled) {
      if (r.status === 'fulfilled') {
        for (const item of r.value) {
          if (!byId.has(item.videoId)) byId.set(item.videoId, item);
        }
      }
    }
    for (const seed of SEED_MOVIES) {
      if (!byId.has(seed.videoId)) byId.set(seed.videoId, seed);
    }

    const candidates = shuffleInPlace(Array.from(byId.values()).filter((m) => isValidFullLengthMovie(m))).slice(0, 84);
    const selection = (await filterEmbeddableMovies(candidates)).slice(0, 54);
    return Response.json(
      { movies: selection },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json(
      { movies: shuffleInPlace([...SEED_MOVIES]) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
