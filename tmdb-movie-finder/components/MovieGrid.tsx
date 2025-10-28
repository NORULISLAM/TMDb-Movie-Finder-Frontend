import type { Movie } from "@/lib/types";
import MovieCard from "./MovieCard";

type Props = { movies: Movie[]; emptyMessage?: string };

const MovieGrid = ({ movies, emptyMessage }: Props) => {
  if (!movies?.length)
    return (
      <div className="rounded-3xl border border-indigo-800/30 bg-card/60 p-12 text-center text-muted-foreground shadow-inner shadow-indigo-900/10 backdrop-blur-sm">
        {emptyMessage ?? "No results yet. Try another search term."}
      </div>
    );
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 lg:gap-8">
      {movies.map((m) => (
        <div key={m.id} className="animate-scale-in">
          <MovieCard movie={m} />
        </div>
      ))}
    </div>
  );
};
export default MovieGrid;
