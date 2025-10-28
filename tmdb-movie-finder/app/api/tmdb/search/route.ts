import { z } from "zod";

const Env = z.object({
  TMDB_API_KEY: z.string().min(1),
  TMDB_BASE_URL: z.string().url().default("https://api.themoviedb.org/3"),
});

const Query = z.object({
  q: z.string().min(1, "q is required"),
  page: z.coerce.number().int().min(1).max(500).optional(),
});

const TmdbMovie = z.object({
  id: z.number(),
  title: z.string().default(""),
  overview: z.string().nullable().default(""),
  poster_path: z.string().nullable().optional(),
  backdrop_path: z.string().nullable().optional(),
  release_date: z.string().nullable().default(""),
  vote_average: z.number().nullable().default(0),
});

const TmdbSearchResponse = z.object({
  page: z.number(),
  total_pages: z.number(),
  total_results: z.number(),
  results: z.array(TmdbMovie),
});

type MovieCard = {
  id: string;
  title: string;
  overview: string;
  posterUrl: string;
  backdropUrl: string;
  releaseDate: string;
  voteAverage: number;
};

const img = (path: string | null | undefined, size: string) =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : "/placeholder.svg";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const parsedQuery = Query.safeParse({
    q: u.searchParams.get("q") ?? "",
    page: u.searchParams.get("page") ?? undefined,
  });
  if (!parsedQuery.success) {
    return Response.json(
      { error: "Bad query", details: parsedQuery.error.flatten() },
      { status: 400 }
    );
  }
  const { q, page } = parsedQuery.data;

  const env = Env.safeParse(process.env);
  if (!env.success) {
    return Response.json({ error: "Missing TMDB env" }, { status: 500 });
  }
  const { TMDB_API_KEY, TMDB_BASE_URL } = env.data;

  const tmdbUrl = new URL(`${TMDB_BASE_URL}/search/movie`);
  tmdbUrl.searchParams.set("api_key", TMDB_API_KEY);
  tmdbUrl.searchParams.set("query", q);
  tmdbUrl.searchParams.set("include_adult", "false");
  tmdbUrl.searchParams.set("language", "en-US");
  if (page) tmdbUrl.searchParams.set("page", String(page));

  const r = await fetch(tmdbUrl.toString(), { cache: "no-store" });
  if (!r.ok) return Response.json({ error: "TMDb error" }, { status: 502 });

  const data = TmdbSearchResponse.parse(await r.json());

  const results: MovieCard[] = data.results.map((m) => ({
    id: String(m.id),
    title: m.title,
    overview: m.overview ?? "",
    posterUrl: img(m.poster_path, "w342"),
    backdropUrl: img(m.backdrop_path, "w780"),
    releaseDate: m.release_date ?? "",
    voteAverage: m.vote_average ?? 0,
  }));

  return new Response(
    JSON.stringify({
      query: q,
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results,
      results,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    }
  );
}
