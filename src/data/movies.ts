export interface ChannelDef {
  handle: string;
  channelId: string;
  name: string;
  c1: string;
  c2: string;
}

export interface MovieItem {
  videoId: string;
  title: string;
  channelName: string;
  channelHandle: string;
  startColor: string;
  endColor: string;
  durationLabel?: string;
}

export const ADSTERRA_DIRECT_URL = 'https://asiafilm.org/4/f539427a6197d7e0d367ca529ed71fdd';

export const CHANNELS: ChannelDef[] = [
  { handle: '@popcornflix', channelId: 'UCVFYikepF-avelvuIaQ_lHA', name: 'Popcornflix', c1: '#FF2D55', c2: '#FF9500' },
  { handle: '@pizzaflix', channelId: 'UCE34fwgW7kWr7tc7YiOWtRw', name: 'PizzaFlix', c1: '#34C759', c2: '#30B0C7' },
  { handle: '@omoniobolitv', channelId: 'UCbvdwZvZgdl-pPyomEmaEfg', name: 'Omoni Oboli TV', c1: '#FFCC00', c2: '#FF2D55' },
  { handle: '@cctv6-english', channelId: 'UCGhGr_hznZxISOI_kaLWpfw', name: 'China Movie Channel ENGLISH', c1: '#30B0C7', c2: '#007AFF' },
  { handle: '@ultramovieparlour', channelId: 'UCYauDsl-rswjQGpA0_-Z9Pw', name: 'Ultra Movie Parlour', c1: '#FF3B30', c2: '#FF9500' },
  { handle: '@sci-ficentral', channelId: 'UCOpzwVUNsep7FpN5687XYEA', name: 'Sci-Fi Central', c1: '#5856D6', c2: '#00C7BE' },
  { handle: '@tvnolly', channelId: 'UCoMmHHH65XqnS-nFcGjjbIg', name: 'NollywoodTVNOLLY', c1: '#FF9500', c2: '#FF2D55' },
  { handle: '@twifilms8295', channelId: 'UC25DPaqDEjyGxBqDEMqfoFw', name: 'Twi Films', c1: '#34C759', c2: '#FFD60A' },
  { handle: '@trendingtwimovies', channelId: 'UC-PbWiwIaL3qGES2io9otBw', name: 'TRENDING TWI MOVIES', c1: '#AF52DE', c2: '#FF2D55' },
];

export const SEED_MOVIES: MovieItem[] = [
  // Popcornflix
  { videoId: 'bopJV_Xk_Ls', title: "A Birder's Guide To Everything | FULL MOVIE | Comedy", channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500' },
  { videoId: 'NG4UEfI2qes', title: 'Fever | FULL MOVIE | Mystery, Dark Thriller', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500' },
  { videoId: 'wgBnLO4Pnb0', title: 'Saturn 3 | FULL MOVIE | Sci-Fi Cult Classic', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500' },
  { videoId: 'ra0vF8YSvps', title: 'Rendel: Dark Vengeance | FULL MOVIE | Action, Crime', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500' },
  { videoId: 'oOzODYq1i1A', title: 'Hijack (1998) | FULL MOVIE | Action Thriller', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500' },
  { videoId: 'B7RsU9_DTfU', title: 'Knightriders | FULL MOVIE | George A. Romero', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500' },
  { videoId: 'eXPFCTYqCag', title: 'Halo 4: Forward Unto Dawn | FULL MOVIE | Sci-Fi Action', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500' },
  // PizzaFlix
  { videoId: 'FtKpzPDCn80', title: 'The Wild Ride (1960) | Jack Nicholson Classic', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7' },
  { videoId: '8Fs2mLUnO3U', title: 'Santa and the Ice Cream Bunny (1972) | Full 4K Movie', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7' },
  { videoId: 'vpauZqgUZB0', title: 'Renegades (1930) | Full HD Movie', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7' },
  { videoId: 'Mm4l2WKocts', title: 'Sunny (1930) | Full HD Movie', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7' },
  { videoId: 'a646MMMN3Y0', title: 'The Silver Star (1955) | Full HD Western Movie', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7' },
  { videoId: 'RAPmbE_Y9ds', title: 'Three Desperate Men (1951) | Full HD Western', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7' },
  { videoId: 'uxlvxFMcdMU', title: 'Deputy Marshal (1949) | Full HD Movie', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7' },
  // Omoni Oboli TV
  { videoId: 'szslxx18_0s', title: 'SPARKS AND BUTTERFLIES - Latest Full Movie', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55' },
  { videoId: 'D-eZz0IKrFk', title: 'A CHRISTMAS FAIRYTALE - Latest Full Movie', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55' },
  { videoId: 'lL4jB2KM514', title: 'A SECRET FOR THE SEASON - Latest Full Movie', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55' },
  { videoId: 'VUzt40TJCKM', title: "MY MOTHER'S CHRISTMAS GUEST - Latest Full Movie", channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55' },
  { videoId: '1FfwOJzNxfQ', title: 'THE RIVER REMEMBERS - Latest Full Movie', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55' },
  { videoId: 'vrvSNtNYeXY', title: 'THE LOVE CLAUSE - Latest Full Movie', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55' },
  { videoId: 'tCa7-acZ9uM', title: 'LOVE LOOKS GOOD ON YOU - Latest Full Movie', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55' },
  // China Movie Channel ENGLISH
  { videoId: 'ZFPUq_Hqen8', title: 'Songs Of The Steppe | Full Chinese Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF' },
  { videoId: 'OqdjJlN-50g', title: 'The Eight Immortals of Lv Xian | Full Drama Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF' },
  { videoId: 'YVvDxdA4qVc', title: 'Duty in Troubled Times | Full Historical Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF' },
  { videoId: 'LXF4wgwfLes', title: 'Chinese Kung Fu | Full Martial Arts Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF' },
  { videoId: 'OkqbrRZrwpI', title: 'A Special Task | Full Action Spy Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF' },
  { videoId: '9OEYtvm5CTA', title: 'Bloody Dragon 3 | Full Action Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF' },
  { videoId: 'PPQgWTHYe5Y', title: 'Present | Full Drama Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF' },
  // Ultra Movie Parlour
  { videoId: 'SKa5VW6-v5o', title: 'Grahan (2001) Full Hindi Movie (4K)', channelName: 'Ultra Movie Parlour', channelHandle: '@ultramovieparlour', startColor: '#FF3B30', endColor: '#FF9500' },
  { videoId: 'i0VTkerWuIA', title: 'Trimurti 4K Full Movie | Action Classic', channelName: 'Ultra Movie Parlour', channelHandle: '@ultramovieparlour', startColor: '#FF3B30', endColor: '#FF9500' },
  { videoId: 'O0lk9WFeG3A', title: 'Laadla (4K) Hindi Full Movie', channelName: 'Ultra Movie Parlour', channelHandle: '@ultramovieparlour', startColor: '#FF3B30', endColor: '#FF9500' },
  { videoId: 'R_07XrQ5Kgw', title: 'Gaddaar (1995) Full Hindi Movie 4K', channelName: 'Ultra Movie Parlour', channelHandle: '@ultramovieparlour', startColor: '#FF3B30', endColor: '#FF9500' },
  // Sci-Fi Central
  { videoId: 'JLoMAUX-QPk', title: 'Mega Lightning 2 | Full Horror Sci-Fi Movie', channelName: 'Sci-Fi Central', channelHandle: '@sci-ficentral', startColor: '#5856D6', endColor: '#00C7BE' },
  { videoId: 'iVip2TmsEDM', title: 'Sons of Steel | Full Sci-Fi Comedy Movie', channelName: 'Sci-Fi Central', channelHandle: '@sci-ficentral', startColor: '#5856D6', endColor: '#00C7BE' },
  { videoId: 'qtT4uluW0jo', title: 'Road Wars | Full Action Sci-Fi Movie', channelName: 'Sci-Fi Central', channelHandle: '@sci-ficentral', startColor: '#5856D6', endColor: '#00C7BE' },
  { videoId: 'yDqs0Ox-LGE', title: 'End Game: Technology | Full Sci-Fi Movie', channelName: 'Sci-Fi Central', channelHandle: '@sci-ficentral', startColor: '#5856D6', endColor: '#00C7BE' },
  // NollywoodTVNOLLY
  { videoId: 'u01R6F0nsso', title: 'The Other Side of Love | Full Nigerian Movie', channelName: 'NollywoodTVNOLLY', channelHandle: '@tvnolly', startColor: '#FF9500', endColor: '#FF2D55' },
  { videoId: 'xSdI0360a-M', title: 'The Billionaire Secret Son | Full Nigerian Movie', channelName: 'NollywoodTVNOLLY', channelHandle: '@tvnolly', startColor: '#FF9500', endColor: '#FF2D55' },
  { videoId: 'Ml2b3XjFlTc', title: 'The Youngest Husband | Full Nigerian Movie', channelName: 'NollywoodTVNOLLY', channelHandle: '@tvnolly', startColor: '#FF9500', endColor: '#FF2D55' },
  { videoId: 'YhA3EAKc66s', title: 'My Darling Love | Full Nigerian Movie', channelName: 'NollywoodTVNOLLY', channelHandle: '@tvnolly', startColor: '#FF9500', endColor: '#FF2D55' },
  // Twi Films
  { videoId: 'V4pi2dg-Cy4', title: 'BONE BEN | The Unholy Prophet - Ghanaian Twi Movie', channelName: 'Twi Films', channelHandle: '@twifilms8295', startColor: '#34C759', endColor: '#FFD60A' },
  { videoId: 'Qq1Ax2dMSNg', title: 'AYARESABEA BƆNE | The Evil Midwife - Ghanaian Twi Movie', channelName: 'Twi Films', channelHandle: '@twifilms8295', startColor: '#34C759', endColor: '#FFD60A' },
  { videoId: 'eL_nOIP4JJU', title: 'AHONYADEƐ TUNTUM | Wealth From The Darkness - Twi Movie', channelName: 'Twi Films', channelHandle: '@twifilms8295', startColor: '#34C759', endColor: '#FFD60A' },
  { videoId: 'LPDRayuT4X4', title: 'NYAME MRE | Why I Killed Our Father - Twi Movie', channelName: 'Twi Films', channelHandle: '@twifilms8295', startColor: '#34C759', endColor: '#FFD60A' },
  // TRENDING TWI MOVIES
  { videoId: 'bPrwVxvfPwk', title: 'MASEM YE YA 2 - Kumawood Twi Full Movie', channelName: 'TRENDING TWI MOVIES', channelHandle: '@trendingtwimovies', startColor: '#AF52DE', endColor: '#FF2D55' },
  { videoId: '3pt3FW1bG0I', title: 'GIRLS KASA 2 - Kumawood Twi Full Movie', channelName: 'TRENDING TWI MOVIES', channelHandle: '@trendingtwimovies', startColor: '#AF52DE', endColor: '#FF2D55' },
  { videoId: 'awq3yTcimiM', title: 'GIRLS KASA - Kumawood Twi Full Movie', channelName: 'TRENDING TWI MOVIES', channelHandle: '@trendingtwimovies', startColor: '#AF52DE', endColor: '#FF2D55' },
  { videoId: 'RFojHz8EXuA', title: 'MABUSUA YI - English Subtitled Twi Movie', channelName: 'TRENDING TWI MOVIES', channelHandle: '@trendingtwimovies', startColor: '#AF52DE', endColor: '#FF2D55' },
];

export const MIN_MOVIE_DURATION_SECONDS = 3600;

export function getThumbnailUrl(videoId: string, quality: 'hq' | 'mq' = 'hq'): string {
  return `https://i.ytimg.com/vi/${videoId}/${quality}default.jpg`;
}

export function isShortOrClip(linkHref?: string | null, title?: string | null): boolean {
  if (linkHref && linkHref.toLowerCase().includes('/shorts/')) return true;
  if (!title) return true;
  const t = title.toLowerCase();
  if (
    t.includes('#short') ||
    t.includes('#shorts') ||
    t.includes('#reel') ||
    t.includes('#reels') ||
    t.includes('#movieclips') ||
    t.includes('#clips') ||
    t.includes('#clip') ||
    t.includes('#trailer') ||
    t.includes('teaser') ||
    t.includes('official trailer') ||
    t.includes('- trailer') ||
    t.includes('— trailer') ||
    t.includes('| trailer') ||
    t.includes('(trailer)') ||
    t.endsWith(' trailer') ||
    t.includes('behind the scenes') ||
    t.includes('premieres in')
  ) {
    return true;
  }
  // Exclude short episodic TV snippets
  if (/\bs\d{1,2}\s*e\d{1,2}\b/i.test(title)) return true;
  return false;
}

const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'of',
  'and',
  'in',
  'on',
  'to',
  'for',
  'movie',
  'movies',
  'film',
  'films',
  'full',
  'free',
  'watch',
  'online',
  'stream',
  'hd',
  '4k',
  'part',
]);

export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .toLowerCase();
}

export function extractCoreSearchQuery(rawQuery: string): string {
  const norm = normalizeSearchText(rawQuery.trim());
  const rawTokens = norm.split(/[^a-z0-9]+/).filter(Boolean);
  const meaningful = rawTokens.filter((w) => !STOP_WORDS.has(w));
  return (meaningful.length > 0 ? meaningful : rawTokens).join(' ').trim();
}

function withinEditDistanceOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < a.length || j < b.length) edits++;
  return edits <= 1;
}

function tokenMatchesText(tok: string, normalizedText: string, words: string[]): boolean {
  if (normalizedText.includes(tok)) return true;
  if (tok.length >= 5) {
    for (const w of words) {
      if (w.length >= 4 && withinEditDistanceOne(tok, w)) return true;
    }
  }
  return false;
}

export function matchesMovieQuery(rawQuery: string, movie: MovieItem): boolean {
  const q = normalizeSearchText(rawQuery.trim());
  if (!q) return true;
  const tLow = normalizeSearchText(movie.title);
  const cLow = normalizeSearchText(movie.channelName);
  const hLow = normalizeSearchText(movie.channelHandle);
  if (tLow.includes(q) || cLow.includes(q) || hLow.includes(q)) return true;

  const core = extractCoreSearchQuery(rawQuery);
  if (core && tLow.includes(core)) return true;

  const rawTokens = q.split(/[^a-z0-9]+/).filter(Boolean);
  const tokens = rawTokens.filter((w) => !STOP_WORDS.has(w));
  const useTokens = tokens.length > 0 ? tokens : rawTokens;
  if (useTokens.length === 0) return false;

  const titleWords = `${tLow} ${cLow}`.split(/[^a-z0-9]+/).filter(Boolean);
  let hits = 0;
  for (const tok of useTokens) {
    if (tokenMatchesText(tok, `${tLow} ${cLow}`, titleWords)) hits++;
  }
  if (useTokens.length <= 2) return hits === useTokens.length;
  return hits >= Math.ceil(useTokens.length * 0.7);
}

export function matchesMovieQueryRelaxed(rawQuery: string, movie: MovieItem): boolean {
  const q = normalizeSearchText(rawQuery.trim());
  if (!q) return false;
  const tLow = normalizeSearchText(movie.title);
  const rawTokens = q.split(/[^a-z0-9]+/).filter(Boolean);
  const tokens = rawTokens.filter((w) => !STOP_WORDS.has(w) && w.length >= 3);
  if (tokens.length === 0) return false;
  const titleWords = tLow.split(/[^a-z0-9]+/).filter(Boolean);
  return tokens.some((tok) => tokenMatchesText(tok, tLow, titleWords));
}

export function matchesTextTokens(rawQuery: string, text?: string | null): boolean {
  if (!text) return false;
  const q = normalizeSearchText(rawQuery.trim());
  if (!q) return false;
  const norm = normalizeSearchText(text);
  const core = extractCoreSearchQuery(rawQuery);
  if (norm.includes(q) || (core && norm.includes(core))) return true;
  const rawTokens = q.split(/[^a-z0-9]+/).filter(Boolean);
  const tokens = rawTokens.filter((w) => !STOP_WORDS.has(w) && w.length >= 3);
  if (tokens.length === 0) return false;
  const words = norm.split(/[^a-z0-9]+/).filter(Boolean);
  return tokens.some((tok) => tokenMatchesText(tok, norm, words));
}

export function scoreQueryMatch(qLow: string, title: string): number {
  const qNorm = normalizeSearchText(qLow);
  const core = extractCoreSearchQuery(qLow);
  const tNorm = normalizeSearchText(title);
  if (tNorm.includes(qNorm)) return 1000;
  if (core && tNorm.includes(core)) return 900;
  let score = 0;
  const words = tNorm.split(/[^a-z0-9]+/).filter(Boolean);
  for (const tok of qNorm.split(/[^a-z0-9]+/)) {
    if (!tok) continue;
    if (!STOP_WORDS.has(tok) && tokenMatchesText(tok, tNorm, words)) score += 25;
    else if (tNorm.includes(tok)) score += 5;
  }
  return score;
}
