"use client";

import MovieGrid from "@/components/MovieGrid";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/useFavorites";
import { Film, Heart } from "lucide-react";
import Link from "next/link";

export default function FavoritesPage() {
  const { favorites } = useFavorites();
  const count = favorites.length;

  return (
    <div className="container mx-auto px-4 py-12 space-y-10">
      <section className="text-center space-y-4 animate-fade-in">
        <div className="flex items-center justify-center gap-3">
          <Heart className="h-10 w-10 text-rose-500 fill-rose-500 drop-shadow-lg" />
          <h1 className="text-5xl md:text-6xl font-black gradient-text-vibrant">
            My Favorites
          </h1>
        </div>
        <p className="text-lg text-muted-foreground">
          {count === 0
            ? "You have not saved any masterpieces yet."
            : `You are treasuring ${count} ${
                count === 1 ? "film" : "films"
              } in your vault.`}
        </p>
      </section>

      {count === 0 ? (
        <div className="rounded-3xl border border-indigo-800/30 bg-card/70 p-12 text-center shadow-lg shadow-indigo-900/10 backdrop-blur">
          <Film className="mx-auto h-16 w-16 text-indigo-500 opacity-50" />
          <p className="mt-4 text-2xl font-semibold text-muted-foreground">
            Your favorites vault is empty.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Explore trending titles and click the heart to keep them close.
          </p>
          <div className="mt-6 flex justify-center">
            <Link href="/">
              <Button variant="default" size="lg" className="gap-2">
                Back to discovery
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <MovieGrid movies={favorites} />
      )}
    </div>
  );
}
