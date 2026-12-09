import type { MovieItem } from './movies';

export const SITE_NAME = 'Free flix';
export const DEFAULT_SEO_TITLE = 'Free flix – Watch Free Full Movies Online HD (No Sign Up)';
export const DEFAULT_SEO_DESCRIPTION =
  'Watch 850+ free full-length movies online in HD with no sign-up. Stream action, sci-fi, comedy, Nollywood, classic, and thriller films on any device.';

export const HIGH_RANKING_KEYWORDS = [
  'free flix',
  'freeflix',
  'watch free movies online',
  'free full movies online hd',
  'free movies no sign up',
  'watch full length movies free',
  'free movie streaming site',
  'free action movies full movie',
  'free sci fi movies online',
  'free comedy movies full length',
  'free thriller mystery movies',
  'free nollywood movies 2026',
  'free ghanaian twi kumawood movies',
  'free chinese action kung fu movies english',
  'free hindi movies 4k online',
  'free classic western movies hd',
  'free drama movies online',
  'free movies on iphone and android',
];

export interface SeoGenreDef {
  slug: string;
  name: string;
  title: string;
  description: string;
  keywords: string[];
  matchTerms: string[];
  channelHandles?: string[];
}

export const SEO_GENRES: SeoGenreDef[] = [
  {
    slug: 'action',
    name: 'Action Movies',
    title: 'Free Full Action Movies Online HD | Free flix',
    description:
      'Stream free full-length action, martial arts, and spy thriller movies online in HD. Instant playback with no account or subscription needed.',
    keywords: ['free action movies online', 'watch full action movies free hd', 'free spy thriller movies'],
    matchTerms: ['action', 'war', 'spy', 'soldier', 'commando', 'dragon', 'battle', 'fight', 'revenge'],
  },
  {
    slug: 'sci-fi',
    name: 'Sci-Fi Movies',
    title: 'Watch Free Full Sci-Fi Movies Online HD | Free flix',
    description:
      'Watch full-length science fiction, space, dystopian, and futuristic movies free online in HD on mobile and desktop.',
    keywords: ['free sci fi movies online', 'watch full science fiction movies free', 'space movies free'],
    matchTerms: ['sci-fi', 'space', 'planet', 'apocalypse', 'future', 'alien', 'parallel', 'robot'],
    channelHandles: ['@sci-ficentral'],
  },
  {
    slug: 'comedy',
    name: 'Comedy Movies',
    title: 'Free Full Comedy Movies Online HD | Free flix',
    description:
      'Laugh out loud with free full-length comedy movies, classic rom-coms, and family comedies streaming free in HD with zero sign-up.',
    keywords: ['free comedy movies full movie', 'watch funny movies online free', 'free rom com movies'],
    matchTerms: ['comedy', 'funny', 'laugh', 'hilarious', 'rascals', 'heiress'],
  },
  {
    slug: 'thriller',
    name: 'Thriller & Mystery Movies',
    title: 'Free Full Thriller & Mystery Movies Online | Free flix',
    description:
      'Watch suspenseful full-length thriller, mystery, and crime movies free online in HD. Every film is over 1 hour long with instant streaming.',
    keywords: ['free thriller movies online', 'free mystery suspense full movies', 'watch crime movies free'],
    matchTerms: ['thriller', 'mystery', 'suspense', 'murder', 'detective', 'crime', 'secret', 'escape'],
  },
  {
    slug: 'drama',
    name: 'Drama Movies',
    title: 'Free Full Drama Movies Online HD | Free flix',
    description:
      'Discover emotional full-length drama, family, and biographical movies streaming free online in HD without registration.',
    keywords: ['free drama movies online', 'watch full drama films free', 'free family movies hd'],
    matchTerms: ['drama', 'story', 'family', 'heart', 'truth', 'bride', 'daughter'],
  },
  {
    slug: 'nollywood',
    name: 'Nollywood Movies',
    title: 'Free Nollywood Full Movies Online 2026 | Free flix',
    description:
      'Stream the latest 2026 full-length Nollywood Nigerian movies online for free in HD from Omoni Oboli TV and NollywoodTVNOLLY.',
    keywords: ['free nollywood movies 2026', 'watch nigerian full movies online free', 'omoni oboli full movies'],
    matchTerms: ['nigerian', 'nollywood', 'omoni'],
    channelHandles: ['@omoniobolitv', '@tvnolly'],
  },
  {
    slug: 'ghanaian',
    name: 'Ghanaian & Twi Movies',
    title: 'Watch Free Ghanaian Kumawood & Twi Full Movies | Free flix',
    description:
      'Watch full-length Ghanaian Twi and Kumawood movies online free in HD with English subtitles and top stars.',
    keywords: ['free ghanaian movies online', 'kumawood twi full movies free', 'watch twi movies hd'],
    matchTerms: ['twi', 'kumawood', 'ghana', 'ghanaian'],
    channelHandles: ['@twifilms8295', '@trendingtwimovies'],
  },
  {
    slug: 'chinese-action',
    name: 'Chinese Action & Kung Fu',
    title: 'Free Chinese Action & Kung Fu Movies English | Free flix',
    description:
      'Stream free full-length Chinese martial arts, kung fu, and historical action films in English dub and English subtitles.',
    keywords: ['free chinese action movies english', 'watch kung fu full movies free', 'martial arts movies hd'],
    matchTerms: ['eng sub', 'eng dub', 'kung fu', 'drunken', 'chinese', 'sword', 'dynasty'],
    channelHandles: ['@cctv6-english'],
  },
  {
    slug: 'hindi',
    name: 'Hindi Movies 4K',
    title: 'Watch Free Hindi Full Movies Online 4K | Free flix',
    description:
      'Stream full-length Hindi action, drama, and blockbuster movies free online in up to 4K HD quality with instant playback.',
    keywords: ['free hindi full movies 4k', 'watch bollywood full movies free', 'hindi action movies hd'],
    matchTerms: ['hindi', '4k', 'bollywood', 'south'],
    channelHandles: ['@ultramovieparlour'],
  },
  {
    slug: 'western',
    name: 'Western Movies',
    title: 'Watch Free Classic Western Movies Full HD | Free flix',
    description:
      'Stream classic cowboy and frontier Western full-length movies free online in restored HD with no account needed.',
    keywords: ['free western movies full length', 'watch classic cowboy movies free', 'restored western films'],
    matchTerms: ['western', 'cowboy', 'frontier', 'sheriff', 'ranger', 'renegade'],
  },
  {
    slug: 'classic',
    name: 'Classic & Vintage Cinema',
    title: 'Free Classic & Restored HD Full Movies | Free flix',
    description:
      'Enjoy restored golden-age Hollywood classics, vintage Technicolor adventures, and timeless full movies free online.',
    keywords: ['free classic movies online hd', 'watch vintage full movies free', 'public domain restored films'],
    matchTerms: ['restored', 'classic', '1930', '1936', '1946', '1950', '1960', 'technicolor', 'official license'],
    channelHandles: ['@pizzaflix'],
  },
  {
    slug: 'adventure',
    name: 'Adventure & Romance Movies',
    title: 'Free Full Adventure & Romance Movies Online | Free flix',
    description:
      'Watch epic adventure, mythology, and romantic full-length movies online for free in HD on any screen.',
    keywords: ['free adventure movies online', 'free romance full movies hd', 'watch epic movies free'],
    matchTerms: ['adventure', 'myth', 'wild', 'safari', 'love', 'romance', 'marry'],
  },
];

export function findSeoGenre(slug: string): SeoGenreDef | undefined {
  const clean = slug.trim().toLowerCase();
  return SEO_GENRES.find((g) => g.slug === clean);
}

export function filterMoviesBySeoGenre(movies: MovieItem[], genre: SeoGenreDef): MovieItem[] {
  const handles = new Set((genre.channelHandles || []).map((h) => h.toLowerCase()));
  return movies.filter((m) => {
    if (handles.size > 0 && handles.has((m.channelHandle || '').toLowerCase())) return true;
    const t = `${m.title} ${m.channelName}`.toLowerCase();
    return genre.matchTerms.some((term) => t.includes(term));
  });
}

export function cleanSeoMovieTitle(rawTitle: string): string {
  return rawTitle
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function durationLabelToSeconds(label?: string): number {
  if (!label) return 5400;
  const parts = label.trim().split(':').map((n) => Number(n));
  if (parts.some((n) => Number.isNaN(n))) return 5400;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 5400;
}

export function durationLabelToIso(label?: string): string {
  const secs = Math.max(3600, durationLabelToSeconds(label));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `PT${h}H${m}M${s}S`;
}

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildRobotsTxt(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Googlebot-Video',
    'Allow: /',
    '',
    'User-agent: Googlebot-Image',
    'Allow: /',
    '',
    `Sitemap: ${cleanOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function pickBalancedSitemapMovies(movies: MovieItem[], limit = 300): MovieItem[] {
  const byChannel = new Map<string, MovieItem[]>();
  for (const m of movies) {
    if (!m?.videoId || !m?.title) continue;
    const key = m.channelHandle || m.channelName || 'other';
    const arr = byChannel.get(key) || [];
    arr.push(m);
    byChannel.set(key, arr);
  }
  const queues = Array.from(byChannel.values());
  const out: MovieItem[] = [];
  const seen = new Set<string>();
  let idx = 0;
  while (out.length < limit) {
    let added = false;
    for (const q of queues) {
      if (idx < q.length) {
        const item = q[idx];
        if (!seen.has(item.videoId)) {
          seen.add(item.videoId);
          out.push(item);
          added = true;
          if (out.length >= limit) break;
        }
      }
    }
    if (!added) break;
    idx++;
  }
  return out;
}

export function buildSitemapXml(origin: string, movies: MovieItem[]): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    '  <url>',
    `    <loc>${escapeXml(`${cleanOrigin}/`)}</loc>`,
    `    <lastmod>${today}</lastmod>`,
    '    <changefreq>daily</changefreq>',
    '    <priority>1.0</priority>',
    '    <image:image>',
    `      <image:loc>${escapeXml(`${cleanOrigin}/og-banner.jpg`)}</image:loc>`,
    `      <image:title>${escapeXml('Free flix - Watch Free Full Movies Online HD')}</image:title>`,
    '    </image:image>',
    '  </url>',
    '  <url>',
    `    <loc>${escapeXml(`${cleanOrigin}/trending`)}</loc>`,
    `    <lastmod>${today}</lastmod>`,
    '    <changefreq>daily</changefreq>',
    '    <priority>0.9</priority>',
    '  </url>',
  ];

  for (const genre of SEO_GENRES) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(`${cleanOrigin}/movies/${genre.slug}`)}</loc>`);
    lines.push(`    <lastmod>${today}</lastmod>`);
    lines.push('    <changefreq>daily</changefreq>');
    lines.push('    <priority>0.85</priority>');
    lines.push('  </url>');
  }

  const featured = pickBalancedSitemapMovies(movies, 300);
  for (const movie of featured) {
    const cleanTitle = cleanSeoMovieTitle(movie.title);
    const durSecs = Math.max(3600, durationLabelToSeconds(movie.durationLabel));
    const thumb = `https://i.ytimg.com/vi/${movie.videoId}/hqdefault.jpg`;
    const watchUrl = `${cleanOrigin}/watch/${encodeURIComponent(movie.videoId)}`;
    const desc = `Watch ${cleanTitle} free full-length movie online in HD (${movie.durationLabel || 'Full Movie'}) on Free flix with no sign-up.`;
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(watchUrl)}</loc>`);
    lines.push(`    <lastmod>${today}</lastmod>`);
    lines.push('    <changefreq>weekly</changefreq>');
    lines.push('    <priority>0.8</priority>');
    lines.push('    <image:image>');
    lines.push(`      <image:loc>${escapeXml(thumb)}</image:loc>`);
    lines.push(`      <image:title>${escapeXml(cleanTitle)}</image:title>`);
    lines.push('    </image:image>');
    lines.push('    <video:video>');
    lines.push(`      <video:thumbnail_loc>${escapeXml(thumb)}</video:thumbnail_loc>`);
    lines.push(`      <video:title>${escapeXml(cleanTitle.slice(0, 100))}</video:title>`);
    lines.push(`      <video:description>${escapeXml(desc.slice(0, 2000))}</video:description>`);
    lines.push(`      <video:player_loc allow_embed="yes">${escapeXml(watchUrl)}</video:player_loc>`);
    lines.push(`      <video:duration>${durSecs}</video:duration>`);
    lines.push('      <video:family_friendly>yes</video:family_friendly>');
    lines.push('      <video:requires_subscription>no</video:requires_subscription>');
    lines.push('    </video:video>');
    lines.push('  </url>');
  }

  lines.push('</urlset>');
  return lines.join('\n');
}

export interface SeoPageMeta {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  ogType: string;
  ogImage: string;
  jsonLdPayloads: Record<string, unknown>[];
}

export function getSeoPageMeta(
  pathname: string,
  origin: string,
  movies: MovieItem[],
  searchQuery?: string
): SeoPageMeta {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const defaultBanner = `${cleanOrigin}/og-banner.jpg`;

  const baseAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    alternateName: ['Free Flix', 'Freeflix'],
    url: cleanOrigin,
    applicationCategory: 'EntertainmentApplication',
    operatingSystem: 'All',
    inLanguage: 'en',
    description: DEFAULT_SEO_DESCRIPTION,
    image: defaultBanner,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: [
      'Free full-length movies over 1 hour in HD',
      'Instant cross-channel movie search',
      'No registration or subscription required',
      'English closed captions and manual resolution selection',
    ],
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: 'Free Flix',
    url: cleanOrigin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${cleanOrigin}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Can I watch full movies for free on Free flix without signing up?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Free flix lets you stream 850+ full-length movies online for free in HD with zero sign-up, no account, and no subscription fees.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are all movies on Free flix full-length feature films?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Every title on Free flix is verified to be at least 1 hour long, with no short clips or trailers.',
        },
      },
      {
        '@type': 'Question',
        name: 'What movie genres can I watch on Free flix?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'You can watch free action, sci-fi, comedy, thriller, drama, Western, Nollywood, Ghanaian Twi, Chinese martial arts, Hindi 4K, and restored classic movies.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does Free flix work on mobile phones and desktops?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Free flix adapts automatically to iPhone, Android smartphones, tablets, and desktop browsers with full-screen landscape playback and English captions.',
        },
      },
    ],
  };

  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.trim();
    return {
      title: `Search "${q}" Free Full Movies | Free flix`,
      description: `Search results for "${q}" full-length free HD movies across 9 curated cinema channels on Free flix.`,
      keywords: [q, `watch ${q} free full movie`, ...HIGH_RANKING_KEYWORDS].join(', '),
      canonicalUrl: `${cleanOrigin}/?q=${encodeURIComponent(q)}`,
      ogType: 'website',
      ogImage: defaultBanner,
      jsonLdPayloads: [baseAppSchema, websiteSchema],
    };
  }

  const watchMatch = cleanPath.match(/^\/watch\/([A-Za-z0-9_-]{6,20})$/);
  if (watchMatch) {
    const vid = watchMatch[1];
    const movie = movies.find((m) => m.videoId === vid);
    const movieTitle = movie ? cleanSeoMovieTitle(movie.title) : `Free Full Movie (${vid})`;
    const thumb = `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
    const canonicalUrl = `${cleanOrigin}/watch/${vid}`;
    const desc = movie
      ? `Watch ${movieTitle} full movie free online in HD (${movie.durationLabel || 'Full Movie'}). Instant streaming on Free flix with English captions and no sign-up.`
      : DEFAULT_SEO_DESCRIPTION;

    const movieSchema = {
      '@context': 'https://schema.org',
      '@type': 'Movie',
      name: movieTitle,
      url: canonicalUrl,
      image: thumb,
      thumbnailUrl: thumb,
      duration: durationLabelToIso(movie?.durationLabel),
      description: desc,
      isAccessibleForFree: true,
      potentialAction: {
        '@type': 'WatchAction',
        target: canonicalUrl,
      },
    };

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${cleanOrigin}/` },
        { '@type': 'ListItem', position: 2, name: movieTitle, item: canonicalUrl },
      ],
    };

    return {
      title: `${movieTitle.slice(0, 48)} – Watch Free HD | Free flix`,
      description: desc.slice(0, 158),
      keywords: [movieTitle, `watch ${movieTitle} free full movie`, ...HIGH_RANKING_KEYWORDS.slice(0, 8)].join(', '),
      canonicalUrl,
      ogType: 'video.movie',
      ogImage: thumb,
      jsonLdPayloads: [movieSchema, breadcrumbSchema, websiteSchema],
    };
  }

  const genreMatch = cleanPath.match(/^\/movies\/([a-z0-9-]+)$/i);
  if (genreMatch) {
    const genre = findSeoGenre(genreMatch[1]);
    if (genre) {
      const canonicalUrl = `${cleanOrigin}/movies/${genre.slug}`;
      const matched = filterMoviesBySeoGenre(movies, genre).slice(0, 12);
      const collectionSchema = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: genre.title,
        description: genre.description,
        url: canonicalUrl,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: matched.length,
          itemListElement: matched.map((m, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${cleanOrigin}/watch/${m.videoId}`,
            name: cleanSeoMovieTitle(m.title),
          })),
        },
      };
      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${cleanOrigin}/` },
          { '@type': 'ListItem', position: 2, name: genre.name, item: canonicalUrl },
        ],
      };

      return {
        title: genre.title,
        description: genre.description,
        keywords: [...genre.keywords, ...HIGH_RANKING_KEYWORDS.slice(0, 10)].join(', '),
        canonicalUrl,
        ogType: 'website',
        ogImage: defaultBanner,
        jsonLdPayloads: [collectionSchema, breadcrumbSchema, websiteSchema],
      };
    }
  }

  if (cleanPath === '/trending') {
    const canonicalUrl = `${cleanOrigin}/trending`;
    return {
      title: 'Trending Free Full Movies Online HD | Free flix',
      description:
        'Explore the most-watched trending full-length movies streaming free today in HD on Free flix with no registration required.',
      keywords: ['trending free movies', 'popular free full movies hd', ...HIGH_RANKING_KEYWORDS.slice(0, 10)].join(', '),
      canonicalUrl,
      ogType: 'website',
      ogImage: defaultBanner,
      jsonLdPayloads: [baseAppSchema, websiteSchema],
    };
  }

  const featuredListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Featured Free Full Movies on Free flix',
    itemListElement: pickBalancedSitemapMovies(movies, 18).map((m, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Movie',
        name: cleanSeoMovieTitle(m.title),
        url: `${cleanOrigin}/watch/${m.videoId}`,
        image: `https://i.ytimg.com/vi/${m.videoId}/hqdefault.jpg`,
        duration: durationLabelToIso(m.durationLabel),
        isAccessibleForFree: true,
      },
    })),
  };

  return {
    title: DEFAULT_SEO_TITLE,
    description: DEFAULT_SEO_DESCRIPTION,
    keywords: HIGH_RANKING_KEYWORDS.join(', '),
    canonicalUrl: `${cleanOrigin}/`,
    ogType: 'website',
    ogImage: defaultBanner,
    jsonLdPayloads: [baseAppSchema, websiteSchema, faqSchema, featuredListSchema],
  };
}

export function buildNoscriptSeoHtml(origin: string, movies: MovieItem[]): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const genreLinks = SEO_GENRES.map(
    (g) => `<li><a href="${escapeHtmlAttr(`${cleanOrigin}/movies/${g.slug}`)}">${escapeXml(g.name)}</a></li>`
  ).join('');
  const movieLinks = pickBalancedSitemapMovies(movies, 36)
    .map(
      (m) =>
        `<li><a href="${escapeHtmlAttr(`${cleanOrigin}/watch/${m.videoId}`)}">${escapeXml(cleanSeoMovieTitle(m.title))} (${escapeXml(m.durationLabel || 'Full Movie')})</a></li>`
    )
    .join('');

  return `<noscript>
  <main style="max-width:960px;margin:24px auto;padding:16px;font-family:sans-serif;line-height:1.6;">
    <h1>Free flix – Watch Free Full-Length Movies Online in HD</h1>
    <p>${escapeXml(DEFAULT_SEO_DESCRIPTION)}</p>
    <h2>Browse Free Movie Categories</h2>
    <ul>${genreLinks}</ul>
    <h2>Featured Full-Length Movies</h2>
    <ul>${movieLinks}</ul>
  </main>
</noscript>`;
}

export function injectSeoIntoHtml(
  rawHtml: string,
  pathname: string,
  origin: string,
  movies: MovieItem[],
  searchQuery?: string
): string {
  const meta = getSeoPageMeta(pathname, origin, movies, searchQuery);
  const cleanOrigin = origin.replace(/\/+$/, '');
  const safeTitle = escapeXml(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeKeys = escapeHtmlAttr(meta.keywords);
  const safeCanonical = escapeHtmlAttr(meta.canonicalUrl);
  const safeOgImage = escapeHtmlAttr(meta.ogImage);
  const jsonLdTags = meta.jsonLdPayloads
    .map((payload) => `<script type="application/ld+json" data-ff-seo="1">${JSON.stringify(payload)}</script>`)
    .join('\n    ');

  let out = rawHtml;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  out = out.replace(
    /<meta\s+name="description"[\s\S]*?\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );
  out = out.replace(
    /<meta\s+name="keywords"[\s\S]*?\/?>/i,
    `<meta name="keywords" content="${safeKeys}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"[\s\S]*?\/?>/i,
    `<link rel="canonical" href="${safeCanonical}" />`
  );
  out = out.replace(
    /<meta\s+property="og:type"[\s\S]*?\/?>/i,
    `<meta property="og:type" content="${escapeHtmlAttr(meta.ogType)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"[\s\S]*?\/?>/i,
    `<meta property="og:url" content="${safeCanonical}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"[\s\S]*?\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"[\s\S]*?\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  out = out.replace(
    /<meta\s+property="og:image"[\s\S]*?\/?>/i,
    `<meta property="og:image" content="${safeOgImage}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/?>/i,
    `<meta name="twitter:image" content="${safeOgImage}" />`
  );

  // Strip static JSON-LD blocks and inject route-specific structured data
  out = out.replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
  out = out.replace('</head>', `    ${jsonLdTags}\n  </head>`);

  // Replace static noscript SEO directory with origin-aware links
  const noscriptHtml = buildNoscriptSeoHtml(cleanOrigin, movies);
  if (/<noscript>[\s\S]*?<\/noscript>/i.test(out)) {
    out = out.replace(/<noscript>[\s\S]*?<\/noscript>/i, noscriptHtml);
  } else {
    out = out.replace('<div id="root"></div>', `<div id="root"></div>\n    ${noscriptHtml}`);
  }

  return out;
}
