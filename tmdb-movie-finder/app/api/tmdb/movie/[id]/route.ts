import { z } from "zod";

const Env = z.object({
  TMDB_API_KEY: z.string().min(1),
  TMDB_BASE_URL: z.string().url().default("https://api.themoviedb.org/3"),
});

const Params = z.object({ id: z.string().min(1) });

const TmdbGenre = z.object({
  id: z.number(),
  name: z.string(),
});

const TmdbMovie = z.object({
  id: z.number(),
  title: z.string().default(""),
  overview: z.string().nullable().default(""),
  poster_path: z.string().nullable().optional(),
  backdrop_path: z.string().nullable().optional(),
  release_date: z.string().nullable().default(""),
  vote_average: z.number().nullable().default(0),
  tagline: z.string().nullable().optional(),
  runtime: z.number().nullable().optional(),
  genres: z.array(TmdbGenre).optional(),
});

type Movie = {
  id: string;
  title: string;
  overview: string;
  posterUrl: string;
  backdropUrl: string;
  releaseDate: string;
  voteAverage: number;
  tagline: string;
  runtime: number | null;
  genres: { id: number; name: string }[];
};

const img = (path: string | null | undefined, size: string) =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : "/placeholder.svg";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = Params.parse(await params);

  const env = Env.safeParse(process.env);
  if (!env.success) {
    return Response.json({ error: "Missing TMDB env" }, { status: 500 });
  }
  const { TMDB_API_KEY, TMDB_BASE_URL } = env.data;

  const url = `${TMDB_BASE_URL}/movie/${encodeURIComponent(
    id
  )}?api_key=${TMDB_API_KEY}`;

  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) return Response.json({ error: "TMDb error" }, { status: 502 });

  const tmdb = TmdbMovie.parse(await r.json());

  const movie: Movie = {
    id: String(tmdb.id),
    title: tmdb.title,
    overview: tmdb.overview ?? "",
    posterUrl: img(tmdb.poster_path, "w500"),
    backdropUrl: img(tmdb.backdrop_path, "w780"),
    releaseDate: tmdb.release_date ?? "",
    voteAverage: tmdb.vote_average ?? 0,
    tagline: tmdb.tagline ?? "",
    runtime: tmdb.runtime ?? null,
    genres: tmdb.genres ?? [],
  };

  return new Response(JSON.stringify({ movie }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}
