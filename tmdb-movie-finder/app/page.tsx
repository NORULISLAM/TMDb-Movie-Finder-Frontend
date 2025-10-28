"use client";

import MovieGrid from "@/components/MovieGrid";
import SearchBar from "@/components/SearchBar";
import { useToast } from "@/components/ToastProvider";
import { searchMovies } from "@/lib/tmdb";
import type { Movie } from "@/lib/types";
import { Film, Loader2 } from "lucide-react";
import { useState } from "react";

export default function HomePage() {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setHasSearched(false);
      return;
    }
    setLoading(true);
    setHasSearched(true);

    try {
      const data = await searchMovies(trimmed);
      setResults(data);
      if (data.length === 0) {
        toast({
          title: "No results found",
          description: "Try refining your search with another title.",
        });
      } else {
        toast({
          title: "Search complete",
          description: `${data.length} ${
            data.length === 1 ? "film" : "films"
          } discovered.`,
        });
      }
    } catch (error) {
      console.error("Search failed", error);
      toast({
        title: "Search failed",
        description: "We could not connect to TMDB just now.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <section className="text-center space-y-5 animate-fade-in">
        <p className="inline-flex items-center gap-2 rounded-full border border-indigo-500/40 bg-indigo-500/10 px-4 py-1 text-sm font-medium text-indigo-300">
          Curated for cinephiles
        </p>
        <h1 className="text-6xl md:text-7xl font-black gradient-text-vibrant tracking-tight">
          CineVerse Search Engine
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          Find your next cinematic obsession with a hyper-polished discovery
          experience. Save favorites, toggle immersive themes, and let AI guide
          the vibes.
        </p>
      </section>

      <SearchBar
        value={query}
        onChange={setQuery}
        onSubmit={handleSearch}
        loading={loading}
      />

      {loading && (
        <div className="flex justify-center py-16">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
        </div>
      )}

      {!loading && hasSearched && results.length === 0 && (
        <div className="text-center py-20 space-y-4">
          <Film className="mx-auto h-16 w-16 text-indigo-500 opacity-50" />
          <p className="text-2xl font-semibold text-muted-foreground">
            No cinematic masterpieces found.
          </p>
          <p className="text-muted-foreground">
            Try searching for &ldquo;Cyberpunk&rdquo;, &ldquo;Saga&rdquo;, or your
            favorite director.
          </p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="animate-scale-in">
          <MovieGrid movies={results} />
        </div>
      )}

      {!loading && !hasSearched && (
        <div className="text-center py-16 space-y-2 text-muted-foreground">
          <p className="text-lg">
            Enter a movie title above to begin your cinematic journey.
          </p>
          <p className="text-sm opacity-70">
            Hint: Try searching for &ldquo;Cyberpunk&rdquo; or &ldquo;Saga&rdquo;!
          </p>
        </div>
      )}
    </div>
  );
}
