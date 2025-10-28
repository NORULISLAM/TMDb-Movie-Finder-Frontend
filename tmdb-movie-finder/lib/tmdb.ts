import { getBaseUrl } from "./base-url";
import type { Movie } from "./types";

type SearchResponse = {
  query: string;
  page: number;
  totalPages: number;
  totalResults: number;
  results: Movie[];
};
type ByIdResponse = { movie: Movie };

const noStore: RequestInit = { cache: "no-store" };

export async function searchMovies(q: string, page?: number): Promise<Movie[]> {
  if (!q.trim()) return [];
  const base = getBaseUrl();
  const params = new URLSearchParams({ q });
  if (page) params.set("page", String(page));
  const path = `/api/tmdb/search?${params.toString()}`;
  const url = base ? `${base}${path}` : path;

  const r = await fetch(url, noStore);
  if (!r.ok) throw new Error(`Search failed (${r.status})`);
  const data: SearchResponse = await r.json();
  return data.results;
}

export async function getMovie(id: string): Promise<Movie> {
  if (!id) throw new Error("id required");
  const base = getBaseUrl();
  const path = `/api/tmdb/movie/${encodeURIComponent(id)}`;
  const url = base ? `${base}${path}` : path;

  const r = await fetch(url, noStore);
  if (!r.ok) throw new Error(`Movie fetch failed (${r.status})`);
  const data: ByIdResponse = await r.json();
  return data.movie;
}
