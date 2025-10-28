"use client";

import { Card } from "@/components/ui/card";
import type { Movie } from "@/lib/types";
import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import FavoriteButton from "./FavoriteButton";

const MovieCard = ({ movie }: { movie: Movie }) => (
  <Card className="group relative overflow-hidden cursor-pointer movie-card-pro-max border-indigo-800/30 bg-card/70 backdrop-blur-md">
    <Link
      href={`/movie/${movie.id}`}
      className="block"
      aria-label={`View details for ${movie.title}`}
    >
      <div className="aspect-[2/3] relative overflow-hidden bg-neutral-800 dark:bg-neutral-200">
        <Image
          src={movie.posterUrl}
          alt={movie.title}
          title={movie.title}
          width={300}
          height={450}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-70 group-hover:opacity-90 transition-all duration-500" />
        <div className="absolute top-3 left-3 rounded-full bg-indigo-600/90 px-3 py-1 text-xs font-semibold text-white shadow-lg shadow-indigo-500/30 flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-white text-white" />
          <span>{movie.voteAverage?.toFixed(1)}</span>
        </div>
      </div>

      <div className="p-4 space-y-2">
        <h3 className="font-extrabold text-foreground line-clamp-1 text-lg">
          {movie.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {movie.overview || "No synopsis available."}
        </p>

        <span className="inline-flex items-center gap-2 text-xs font-mono text-indigo-200 bg-indigo-600/20 px-2.5 py-1 rounded-full border border-indigo-500/40">
          {movie.releaseDate
            ? new Date(movie.releaseDate).getFullYear()
            : "N/A"}
        </span>
      </div>
    </Link>

    <div className="absolute top-3 right-3 z-10">
      <FavoriteButton movie={movie} size="sm" />
    </div>
  </Card>
);
export default MovieCard;
