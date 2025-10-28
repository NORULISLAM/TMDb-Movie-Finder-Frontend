"use client";

import { useFavorites } from "@/hooks/useFavorites";
import type { Movie } from "@/lib/types";
import { Heart } from "lucide-react";

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
};

type Props = { movie: Movie; size?: keyof typeof sizes };

const FavoriteButton = ({ movie, size = "md" }: Props) => {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(movie.id);

  const activeStyles =
    "bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 text-white shadow-lg shadow-rose-500/30 border-transparent";
  const idleStyles =
    "bg-card/90 text-foreground/80 backdrop-blur-sm border-indigo-700/40 hover:border-indigo-400/60 hover:text-foreground";

  return (
    <button
      role="button"
      data-testid="fav-toggle"
      aria-pressed={active}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      onClick={() => toggle(movie)}
      className={`inline-flex items-center gap-1.5 rounded-full border ${sizes[size]} transition-all duration-300 hover:shadow-xl active:scale-95 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${active ? activeStyles : idleStyles}`}
      title={active ? "Remove from favorites" : "Add to favorites"}
    >
      {active ? (
        <>
          <Heart className="h-4 w-4 text-white fill-white drop-shadow-sm" />
          <span className="font-semibold tracking-tight">Favorited</span>
        </>
      ) : (
        <>
          <Heart className="h-4 w-4 text-indigo-300 transition-colors" />
          <span className="font-semibold tracking-tight">Favorite</span>
        </>
      )}
    </button>
  );
};

export default FavoriteButton;
