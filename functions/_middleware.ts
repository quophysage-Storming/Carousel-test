import { isValidFullLengthMovie, SEED_MOVIES, type MovieItem } from '../src/data/movies';
import { injectSeoIntoHtml } from '../src/data/seo';

interface EdgeContext {
  request: Request;
  env: {
    ASSETS?: {
      fetch: (input: Request | URL | string) => Promise<Response>;
    };
  };
  next: () => Promise<Response>;
}

const STATIC_EXT_RE = /\.(?:js|css|json|xml|txt|png|jpe?g|webp|svg|ico|woff2?|map|swb)$/i;

export async function onRequest(context: EdgeContext): Promise<Response> {
  const url = new URL(context.request.url);
  const pathname = url.pathname;

  if (
    context.request.method !== 'GET' ||
    pathname.startsWith('/api/') ||
    pathname === '/sitemap.xml' ||
    pathname === '/robots.txt' ||
    STATIC_EXT_RE.test(pathname)
  ) {
    return context.next();
  }

  let res = await context.next();
  const ct = res.headers.get('content-type') || '';

  // For SPA deep links (/trending, /movies/*, /watch/*) ensure index.html is served cleanly with HTTP 200
  if ((!res.ok || !ct.includes('text/html')) && context.env?.ASSETS) {
    res = await context.env.ASSETS.fetch(new URL('/index.html', url.origin));
  }

  const finalCt = res.headers.get('content-type') || '';
  if (!finalCt.includes('text/html')) {
    return res;
  }

  let movies: MovieItem[] = SEED_MOVIES.filter(isValidFullLengthMovie);
  try {
    if (context.env?.ASSETS) {
      const catRes = await context.env.ASSETS.fetch(new URL('/catalog.json', url.origin));
      if (catRes.ok) {
        const parsed = (await catRes.json()) as MovieItem[];
        const valid = Array.isArray(parsed) ? parsed.filter(isValidFullLengthMovie) : [];
        if (valid.length > 0) movies = valid;
      }
    }
  } catch {
    // Keep verified SEED_MOVIES
  }

  const rawHtml = await res.text();
  const q = url.searchParams.get('q') || undefined;
  const injected = injectSeoIntoHtml(rawHtml, pathname, url.origin, movies, q);
  const headers = new Headers(res.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.delete('content-length');

  return new Response(injected, {
    status: 200,
    headers,
  });
}
