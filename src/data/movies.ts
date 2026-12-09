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

export const MIN_MOVIE_DURATION_SECONDS = 3600;

export const SEED_RESTRICTED_IDS = new Set<string>(['RDc0BGv1SW8', 'R_07XrQ5Kgw']);

export const SEED_MOVIES: MovieItem[] = [
  // Popcornflix
  { videoId: 'RNhrBGZZ_Tc', title: 'Fallout | FULL MOVIE | Action, Thriller, Space Wars | Daniel Baldwin, Frank Zagarino', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500', durationLabel: '1:34:55' },
  { videoId: 'PCoR2-3_Acs', title: 'Safari | FULL MOVIE | Found Footage, Action | Carly Bailey, Carl Beukes, Kim Argetsinger', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500', durationLabel: '1:20:50' },
  { videoId: 'ztv4mLg0MKE', title: 'Jason & the Argonauts | Part 1 of 2 | FULL MOVIE | Epic Adventure, Myth', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500', durationLabel: '1:28:11' },
  { videoId: '3sZpzJLmtFs', title: "The Ranger, The Cook and a Hole in the Sky | FULL MOVIE | Sam Elliot, Jerry O'Connell", channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500', durationLabel: '1:32:56' },
  { videoId: 'qDd3Wuliw3E', title: 'Call of the Wild (1994) | FULL MOVIE | Classic Adventure, Rick Schroder', channelName: 'Popcornflix', channelHandle: '@popcornflix', startColor: '#FF2D55', endColor: '#FF9500', durationLabel: '1:37:18' },
  // PizzaFlix
  { videoId: 'dWt0S_WSX4o', title: '🍕Renegade Girl (1946) Full HD Movie | Ann Savage, Alan Curtis🍕 REVENGE WESTERN', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7', durationLabel: '1:07:14' },
  { videoId: '8YqmPJiaLIs', title: '🍕Dancing Pirate (1936) Full HD Movie | Charles Collins, Frank Morgan, RESTORED TECHNICOLOR🍕', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7', durationLabel: '1:20:14' },
  { videoId: 'jE_gOlwy6Nc', title: 'NEW HD RESTORATION🍕 The Little Rascals, Our Gang 1930 Marathon | OFFICIAL LICENSE🍕', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7', durationLabel: '2:41:20' },
  { videoId: 'o-GDbxHdPJQ', title: '🍕The Hot Heiress (1930) Full HD Movie | Ona Munson, Ben Lyon, Thelma Todd🍕', channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7', durationLabel: '1:19:59' },
  { videoId: 'S602jU2CoQ8', title: "🍕A Lady's Morals (1930) Full HD Movie | Grace Moore, THE SWEDISH NIGHTINGALE 🍕", channelName: 'PizzaFlix', channelHandle: '@pizzaflix', startColor: '#34C759', endColor: '#30B0C7', durationLabel: '1:28:14' },
  // Omoni Oboli TV
  { videoId: '7UV1yrbuKLY', title: 'IF YOU ASK ME TO STAY - Nigerian Movies 2026 Latest Full Movies', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55', durationLabel: '2:26:21' },
  { videoId: 'pG_962LtEf8', title: 'MILLIONAIRE UNTIL MORNING - Nigerian Movies 2026 Latest Full Movies', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55', durationLabel: '2:24:17' },
  { videoId: '7CQXWZ76YUQ', title: 'MARRIED FOR THE WEEKEND - Nigerian Movies 2026 Latest Full Movies', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55', durationLabel: '1:37:46' },
  { videoId: 'zKQoArfptqA', title: 'THE BRIDE SWITCH - Nigerian Movies 2026 Latest Full Movies', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55', durationLabel: '2:39:46' },
  { videoId: 'H9qoC981BAU', title: 'LOVE WAS NOT INVITED - Nigerian Movies 2026 Latest Full Movies', channelName: 'Omoni Oboli TV', channelHandle: '@omoniobolitv', startColor: '#FFCC00', endColor: '#FF2D55', durationLabel: '1:43:26' },
  // China Movie Channel ENGLISH
  { videoId: 'y0PA3mruidE', title: '【ENG DUB】Bloody Dragon 2 | Seven Bandits Terrorized Village, One Man Ended Them All | Action Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF', durationLabel: '1:35:37' },
  { videoId: 'e_kHKMJ823c', title: '【ENG SUB】Roval Guards: The Death Town | Every Ally Was A Suspect In This Town | Action Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF', durationLabel: '1:26:43' },
  { videoId: 'Ag-kH9Y-SiE', title: '【ENG SUB】Chinese Prickly Ash Red | She Followed Love But Got Two Kids Instead | Drama Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF', durationLabel: '1:36:35' },
  { videoId: 'wzkVBHgggM4', title: '【ENG SUB】Hu Sanniang and Stumpy Tiger Wang Ying | A Stolen Chicken Started A War | Drama Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF', durationLabel: '1:31:42' },
  { videoId: 'P0HCAtsuMUM', title: '【ENG DUB】From Riches To Ruin | He Masters The Legendary Drunken Fist | Chinese Movie', channelName: 'China Movie Channel ENGLISH', channelHandle: '@cctv6-english', startColor: '#30B0C7', endColor: '#007AFF', durationLabel: '2:54:50' },
  // Ultra Movie Parlour
  { videoId: 'DSJXCZcRWDk', title: 'WEB - MYSTERY THRILLER 2026 | New Release | Natarajan Subramaniam & Shilpa Manjunath', channelName: 'Ultra Movie Parlour', channelHandle: '@ultramovieparlour', startColor: '#FF3B30', endColor: '#FF9500', durationLabel: '2:00:05' },
  { videoId: 'JlJl5e097-A', title: 'Surrender (2026) South SUSPENSE THRILLER Movie | Tharshan Thiyagarajah, Lal, Sujith Shankar | Action', channelName: 'Ultra Movie Parlour', channelHandle: '@ultramovieparlour', startColor: '#FF3B30', endColor: '#FF9500', durationLabel: '2:23:58' },
  { videoId: 'IMbIQehqTSk', title: 'Krishna - कृष्णा Full Hindi Movie (4K) Suniel Shetty & Karisma Kapoor | Tinu Anand | 90s Action Hit', channelName: 'Ultra Movie Parlour', channelHandle: '@ultramovieparlour', startColor: '#FF3B30', endColor: '#FF9500', durationLabel: '2:50:03' },
  { videoId: '_rHqL4oVbWw', title: 'De Dana Dan (2009) Hindi Full Movie | Akshay Kumar, Suniel Shetty & Paresh Rawal | Katrina Kaif', channelName: 'Ultra Movie Parlour', channelHandle: '@ultramovieparlour', startColor: '#FF3B30', endColor: '#FF9500', durationLabel: '2:54:19' },
  { videoId: '62aG5cY1m_I', title: 'Aatank Ek Cold War Full Movie (4K) Sidharth Dhavan | Anupam Kher & Sadashiv Amrapurkar | 90s Action', channelName: 'Ultra Movie Parlour', channelHandle: '@ultramovieparlour', startColor: '#FF3B30', endColor: '#FF9500', durationLabel: '2:08:01' },
  // Sci-Fi Central
  { videoId: 'vAahgLZvRpk', title: 'A Soldier Guards A Prisoner on a Toxic Planet | 2012 Battle For Supremacy | Full Sci-Fi Movie', channelName: 'Sci-Fi Central', channelHandle: '@sci-ficentral', startColor: '#5856D6', endColor: '#00C7BE', durationLabel: '1:28:32' },
  { videoId: '2p4iL9fn8aM', title: 'He Gets Trapped in a Parallel World | Gary, Barry, Larry and Countess of Noral | Full Sci-Fi Movie', channelName: 'Sci-Fi Central', channelHandle: '@sci-ficentral', startColor: '#5856D6', endColor: '#00C7BE', durationLabel: '1:28:38' },
  { videoId: 'WxDxvV84lSw', title: "He Must Protect His Brother's Family During The Apocalypse | Jack's Apocalypse | Full Sci-Fi Movie", channelName: 'Sci-Fi Central', channelHandle: '@sci-ficentral', startColor: '#5856D6', endColor: '#00C7BE', durationLabel: '1:19:35' },
  { videoId: 'jQlbho-y67Q', title: 'A Forest Lookout Discovers A Way to Predict The Future | For the Plasma | Full Drama Movie', channelName: 'Sci-Fi Central', channelHandle: '@sci-ficentral', startColor: '#5856D6', endColor: '#00C7BE', durationLabel: '1:33:27' },
  { videoId: 'J2OPx9rWUb4', title: 'A Stolen Magic Sword Could Unleash a Demon King | Lady Golden Snake | Full Sci-Fi Action Movie', channelName: 'Sci-Fi Central', channelHandle: '@sci-ficentral', startColor: '#5856D6', endColor: '#00C7BE', durationLabel: '1:17:35' },
  // NollywoodTVNOLLY
  { videoId: 'GngoECbFlZ8', title: 'My Baby Love | Sam Maurice, Ego Nwosu | Full 2026 Latest New Nigerian Movie', channelName: 'NollywoodTVNOLLY', channelHandle: '@tvnolly', startColor: '#FF9500', endColor: '#FF2D55', durationLabel: '1:39:19' },
  { videoId: 'zvP_y9X24VI', title: 'The Godly Love | Sonia Uche, Majid Michael | Full 2026 Latest New Nigerian Movie', channelName: 'NollywoodTVNOLLY', channelHandle: '@tvnolly', startColor: '#FF9500', endColor: '#FF2D55', durationLabel: '2:03:14' },
  { videoId: '6BkplHqZUEE', title: 'Heal My Mind | Sam Maurice, Uche Montana | Full 2026 Latest New Nigerian Movie', channelName: 'NollywoodTVNOLLY', channelHandle: '@tvnolly', startColor: '#FF9500', endColor: '#FF2D55', durationLabel: '2:06:20' },
  { videoId: 'ennk8oiBhgY', title: "The Billionaire's Daughter | Destiny Etiko, Onyii Alex | Full 2026 Latest New Nigerian Movie", channelName: 'NollywoodTVNOLLY', channelHandle: '@tvnolly', startColor: '#FF9500', endColor: '#FF2D55', durationLabel: '2:02:25' },
  { videoId: '3RqIZofqHSo', title: 'The Man I Love | Sam Maurice, Chioma Nwaoha | Full 2026 Latest New Nigerian Movie', channelName: 'NollywoodTVNOLLY', channelHandle: '@tvnolly', startColor: '#FF9500', endColor: '#FF2D55', durationLabel: '1:34:30' },
  // Twi Films
  { videoId: 'xeWdDCLje9o', title: 'OBI NTEASIE| Love Beyond D Curse (Lilwin, Fiifi Robertson, Bernard Nyarko) - Ghanaian Kumawood Movie', channelName: 'Twi Films', channelHandle: '@twifilms8295', startColor: '#34C759', endColor: '#FFD60A', durationLabel: '3:10:29' },
  { videoId: 'ND-BQ5GIPfw', title: 'Y2K| The Presidential Battle (Patricia Bentum, Benedicta Gafah, Akwasi Antwi)- Ghana Kumawood Movies', channelName: 'Twi Films', channelHandle: '@twifilms8295', startColor: '#34C759', endColor: '#FFD60A', durationLabel: '2:41:37' },
  { videoId: 'hTXLOSAw4Mk', title: 'ME HAW| A Forbidden Romance (Emmanuel Antwi, Ruth Ofosuaa, Rev Daniel Afriyie)- Ghana Kumawood Movie', channelName: 'Twi Films', channelHandle: '@twifilms8295', startColor: '#34C759', endColor: '#FFD60A', durationLabel: '2:39:50' },
  { videoId: 'sCPUSlYGAzc', title: 'BOHYE| The Call Of Death (Lilwin, Bill Asamoah, Benedicta Garfah)- Ghanaian Kumawood Movie', channelName: 'Twi Films', channelHandle: '@twifilms8295', startColor: '#34C759', endColor: '#FFD60A', durationLabel: '2:19:36' },
  { videoId: 'Yyoqx4AiMYY', title: 'ASIWA| Loaned In to Early Marriage (Mame Serwaa, Alex Darko, Hanks Hanuku) - Ghanaian Kumawood movie', channelName: 'Twi Films', channelHandle: '@twifilms8295', startColor: '#34C759', endColor: '#FFD60A', durationLabel: '1:24:07' },
  // TRENDING TWI MOVIES
  { videoId: 'dXNG16Nuf0c', title: 'AWO YAA -KUMAWOOD GHANA TWI MOVIE', channelName: 'TRENDING TWI MOVIES', channelHandle: '@trendingtwimovies', startColor: '#AF52DE', endColor: '#FF2D55', durationLabel: '1:25:49' },
  { videoId: '3nwXEVp1tCc', title: 'NIPA SUBAN  - KUMAWOOD GHANA TWI MOVIE', channelName: 'TRENDING TWI MOVIES', channelHandle: '@trendingtwimovies', startColor: '#AF52DE', endColor: '#FF2D55', durationLabel: '2:25:35' },
  { videoId: 'hwvDNHNsTAY', title: 'UNFORGIVING MR BOOM - AKROBETO - AWUNI -GHANA TWI KUMAWOOD MOVIE', channelName: 'TRENDING TWI MOVIES', channelHandle: '@trendingtwimovies', startColor: '#AF52DE', endColor: '#FF2D55', durationLabel: '1:40:29' },
  { videoId: 'Td9n2LMoZMM', title: 'EFIE WURA - KUMAWOOD TWI MOVIE - GHANAIAN MOVIES-', channelName: 'TRENDING TWI MOVIES', channelHandle: '@trendingtwimovies', startColor: '#AF52DE', endColor: '#FF2D55', durationLabel: '1:05:20' },
  { videoId: '4SXR1XaIZ40', title: 'NNOMEE 2  - CLASSIC KUMAWOOD TWI MOVIE - GHANAIAN MOVIES', channelName: 'TRENDING TWI MOVIES', channelHandle: '@trendingtwimovies', startColor: '#AF52DE', endColor: '#FF2D55', durationLabel: '1:23:23' },
];

export function parseDurationSeconds(label?: string): number {
  if (!label) return 0;
  const parts = label.trim().split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

export function isValidFullLengthMovie(movie?: MovieItem | null): boolean {
  if (!movie?.videoId || !movie?.title) return false;
  if (SEED_RESTRICTED_IDS.has(movie.videoId)) return false;
  if (isShortOrClip('', movie.title)) return false;
  return parseDurationSeconds(movie.durationLabel) >= MIN_MOVIE_DURATION_SECONDS;
}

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

const RESTRICTED_VIDEOS_KEY = 'ff_restricted_videos_v1';
const AUTO_SKIP_RESTRICTED_KEY = 'ff_auto_skip_restricted_v1';

export function getRestrictedVideoIds(): Set<string> {
  const merged = new Set<string>(SEED_RESTRICTED_IDS);
  try {
    const raw = localStorage.getItem(RESTRICTED_VIDEOS_KEY);
    if (!raw) return merged;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const id of parsed) {
        if (typeof id === 'string' && id.length > 0) merged.add(id);
      }
    }
    return merged;
  } catch {
    return merged;
  }
}

export function markVideoRestricted(videoId: string): Set<string> {
  const next = getRestrictedVideoIds();
  if (!videoId) return next;
  next.add(videoId);
  try {
    const trimmed = Array.from(next).slice(-400);
    localStorage.setItem(RESTRICTED_VIDEOS_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function clearRestrictedVideos(): Set<string> {
  try {
    localStorage.removeItem(RESTRICTED_VIDEOS_KEY);
  } catch {
    // Ignore storage errors
  }
  return new Set();
}

export function getAutoSkipRestricted(): boolean {
  try {
    return localStorage.getItem(AUTO_SKIP_RESTRICTED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAutoSkipRestricted(enabled: boolean): void {
  try {
    localStorage.setItem(AUTO_SKIP_RESTRICTED_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
}

export function extractBaseMovieTitle(title: string): string {
  const firstSegment = title.split(/[|•]/)[0] || title;
  return extractCoreSearchQuery(
    firstSegment
      .replace(/\(\s*\d{4}\s*\)/g, ' ')
      .replace(/\b(19|20)\d{2}\b/g, ' ')
      .replace(/\bpart\s*\d+\b/gi, ' ')
  );
}

export function findAlternateMovieCandidates(
  target: MovieItem,
  pool: MovieItem[],
  excludedIds: Set<string>
): MovieItem[] {
  const targetCore = extractBaseMovieTitle(target.title);
  if (!targetCore) return [];
  const targetTokens = targetCore.split(/\s+/).filter((t) => t.length >= 2);
  if (targetTokens.length === 0) return [];

  const scored: Array<{ movie: MovieItem; score: number }> = [];
  const seen = new Set<string>();

  for (const candidate of pool) {
    if (!candidate?.videoId || candidate.videoId === target.videoId) continue;
    if (excludedIds.has(candidate.videoId) || seen.has(candidate.videoId)) continue;
    const candCore = extractBaseMovieTitle(candidate.title);
    if (!candCore) continue;

    let overlap = 0;
    const candTokens = candCore.split(/\s+/).filter((t) => t.length >= 2);
    const candSet = new Set(candTokens);
    for (const tok of targetTokens) {
      if (candSet.has(tok) || candCore.includes(tok)) overlap++;
    }

    const ratio = overlap / Math.max(targetTokens.length, candTokens.length);
    if (candCore === targetCore || (overlap >= Math.min(2, targetTokens.length) && ratio >= 0.6)) {
      seen.add(candidate.videoId);
      const score =
        (candCore === targetCore ? 500 : 0) +
        Math.round(ratio * 200) +
        (candidate.channelHandle !== target.channelHandle ? 20 : 0);
      scored.push({ movie: candidate, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.movie);
}

