import { isValidFullLengthMovie, SEED_MOVIES, type MovieItem } from '../src/data/movies';
import { buildSitemapXml } from '../src/data/seo';

interface EdgeEnv {
  ASSETS?: {
    fetch: (input: Request | URL | string) => Promise<Response>;
  };
}

export async function onRequestGet(context: {
  request: Request;
  env: EdgeEnv;
}): Promise<Response> {
  const reqUrl = new URL(context.request.url);
  const origin = reqUrl.origin;
  let movies: MovieItem[] = SEED_MOVIES.filter(isValidFullLengthMovie);

  try {
    if (context.env?.ASSETS) {
      const catRes = await context.env.ASSETS.fetch(new URL('/catalog.json', origin));
      if (catRes.ok) {
        const parsed = (await catRes.json()) as MovieItem[];
        const valid = Array.isArray(parsed) ? parsed.filter(isValidFullLengthMovie) : [];
        if (valid.length > 0) movies = valid;
      }
    }
  } catch {
    // Fall back to verified SEED_MOVIES
  }

  return new Response(buildSitemapXml(origin, movies), {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
