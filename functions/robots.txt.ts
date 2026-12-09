import type { MovieItem } from '../src/data/movies';
import { SEED_MOVIES } from '../src/data/movies';
import { buildRobotsTxt } from '../src/data/seo';

export async function onRequestGet(context: { request: Request }): Promise<Response> {
  const origin = new URL(context.request.url).origin;
  void (SEED_MOVIES as MovieItem[]);
  return new Response(buildRobotsTxt(origin), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
