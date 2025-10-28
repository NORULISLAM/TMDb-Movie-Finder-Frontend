"use client";

import { Button } from "@/components/ui/button";
import FavoriteButton from "./FavoriteButton";
import { useToast } from "@/components/ToastProvider";
import { callGeminiApi, hasGeminiKey } from "@/lib/gemini";
import { getMovie } from "@/lib/tmdb";
import type { Movie } from "@/lib/types";
import {
  Calendar,
  Clock,
  Loader2,
  Sparkles,
  Star,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";

type MoodSuggestions = {
  moods: string[];
  snack_pairing: string;
};

type Props = { id: string };

const shimmer =
  "bg-gradient-to-r from-indigo-500/20 via-indigo-300/20 to-indigo-500/20";

const DetailSkeleton = () => (
  <div className="grid gap-6 lg:grid-cols-[minmax(260px,300px),1fr]">
    <div className={`aspect-[2/3] rounded-3xl ${shimmer} animate-pulse`} />
    <div className="space-y-4">
      <div className={`h-12 w-3/4 rounded-2xl ${shimmer} animate-pulse`} />
      <div className={`h-6 w-1/2 rounded-xl ${shimmer} animate-pulse`} />
      <div className="space-y-2">
        <div className={`h-4 w-full rounded-lg ${shimmer} animate-pulse`} />
        <div className={`h-4 w-5/6 rounded-lg ${shimmer} animate-pulse`} />
        <div className={`h-4 w-2/3 rounded-lg ${shimmer} animate-pulse`} />
      </div>
    </div>
  </div>
);

const MovieDetailsClient = ({ id }: Props) => {
  const toast = useToast();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<string | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [moods, setMoods] = useState<MoodSuggestions | null>(null);
  const [moodsLoading, setMoodsLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    setReview(null);
    setMoods(null);

    (async () => {
      try {
        const data = await getMovie(id);
        if (mounted) setMovie(data);
      } catch (err) {
        console.error(err);
        if (mounted) setError("Failed to load movie details.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id]);

  const releaseInfo = useMemo(() => {
    if (!movie?.releaseDate) return null;
    const date = new Date(movie.releaseDate);
    if (Number.isNaN(date.valueOf())) return null;
    return {
      year: date.getFullYear(),
      formatted: date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    };
  }, [movie]);

  const generateReview = useCallback(async () => {
    if (!movie || reviewLoading || !hasGeminiKey) return;
    setReview(null);
    setReviewLoading(true);
    try {
      const systemInstruction =
        "You are a dramatic, fictional movie critic. Write a short, single-paragraph, highly enthusiastic 5-star review (max 60 words) based on the movie's title and description. Do not use markdown formatting.";
      const userQuery = `Write a review for the movie "${movie.title}" with the summary: "${movie.overview}".`;
      const { text } = await callGeminiApi(userQuery, systemInstruction);
      setReview(text.replace(/\*/g, "").trim());
      toast({
        title: "Critic review crafted!",
        description: "Our AI critic has delivered a glowing take.",
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "AI review failed",
        description: "Gemini could not complete the request.",
        variant: "destructive",
      });
    } finally {
      setReviewLoading(false);
    }
  }, [movie, reviewLoading, toast]);

  const generateMoods = useCallback(async () => {
    if (!movie || moodsLoading || !hasGeminiKey) return;
    setMoods(null);
    setMoodsLoading(true);
    try {
      const systemInstruction =
        "You are a movie night concierge. Based on the provided movie details, suggest three distinct viewing moods and one perfect snack pairing. Respond strictly as JSON with keys `moods` (array of strings) and `snack_pairing` (string).";
      const genres = movie.genres?.map((g) => g.name).join(", ") ?? "Unknown";
      const userQuery = `Movie title: ${movie.title}. Overview: ${movie.overview}. Genres: ${genres}.`;

      const { text } = await callGeminiApi(userQuery, systemInstruction, {
        responseMimeType: "application/json",
      });

      const parsed = JSON.parse(text) as MoodSuggestions;
      if (!Array.isArray(parsed.moods) || !parsed.snack_pairing) {
        throw new Error("Unexpected Gemini response shape.");
      }
      setMoods(parsed);
      toast({
        title: "Viewing vibes locked in!",
        description: "Gemini tailored the perfect atmosphere.",
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Mood suggestions failed",
        description: "Gemini could not produce suggestions.",
        variant: "destructive",
      });
    } finally {
      setMoodsLoading(false);
    }
  }, [movie, moodsLoading, toast]);

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-500/40 bg-rose-500/10 p-8 text-rose-100 shadow-lg">
        {error}
      </div>
    );
  }

  if (loading || !movie) {
    return (
      <div className="rounded-3xl border border-indigo-800/30 bg-card/70 p-8">
        <DetailSkeleton />
      </div>
    );
  }

  return (
    <article className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-indigo-800/30 bg-card/80 shadow-2xl shadow-indigo-900/20 backdrop-blur-md">
        <div className="absolute inset-0">
          <Image
            src={movie.backdropUrl}
            alt={`${movie.title} backdrop`}
            fill
            className="object-cover opacity-40"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        </div>

        <div className="relative grid gap-8 lg:grid-cols-[minmax(260px,320px),1fr] p-6 md:p-10">
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-indigo-700/40 shadow-2xl shadow-indigo-900/30">
              <Image
                alt={movie.title}
                src={movie.posterUrl}
                width={400}
                height={600}
                className="w-full object-cover"
                priority
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <h1 className="text-4xl font-black text-white drop-shadow-lg">
                  {movie.title}
                </h1>
                {movie.tagline && (
                  <p className="text-lg italic text-indigo-200">
                    {movie.tagline}
                  </p>
                )}
              </div>
              <FavoriteButton movie={movie} />
            </div>

            <div className="flex flex-wrap gap-3 text-sm font-semibold">
              <span className="inline-flex items-center gap-2 rounded-full bg-indigo-600/30 px-3 py-1 text-indigo-200 border border-indigo-400/60">
                <Star className="h-4 w-4 fill-current" />
                {movie.voteAverage.toFixed(1)}/10
              </span>
              {releaseInfo && (
                <span className="inline-flex items-center gap-2 rounded-full bg-neutral-900/40 px-3 py-1 text-neutral-200 border border-white/10">
                  <Calendar className="h-4 w-4" />
                  {releaseInfo.formatted}
                </span>
              )}
              {movie.runtime ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-neutral-900/40 px-3 py-1 text-neutral-200 border border-white/10">
                  <Clock className="h-4 w-4" />
                  {movie.runtime} min
                </span>
              ) : null}
            </div>

            <p className="text-base leading-relaxed text-indigo-100/90">
              {movie.overview || "No overview available for this title."}
            </p>

            {movie.genres && movie.genres.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {movie.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="rounded-full border border-indigo-500/50 bg-indigo-500/10 px-3 py-1 text-sm text-indigo-100"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-3xl border border-indigo-800/20 bg-card/80 p-8 shadow-xl shadow-indigo-900/10 backdrop-blur">
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Synopsis
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            {movie.overview || "No synopsis available."}
          </p>
        </div>

        <aside className="space-y-4">
          <div className="rounded-3xl border border-purple-600/40 bg-purple-900/20 p-6 shadow-lg shadow-purple-900/20">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-purple-100">
              <Sparkles className="h-5 w-5 text-purple-300" />
              Gemini Enhancements
            </h3>
            <div className="grid gap-3">
              <Button
                variant="llm"
                onClick={generateReview}
                disabled={reviewLoading || !hasGeminiKey}
                className="justify-center gap-2"
                title={
                  hasGeminiKey
                    ? "Generate an AI-powered critic review"
                    : "Set NEXT_PUBLIC_GEMINI_API_KEY to enable this action"
                }
              >
                {reviewLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>Generate Critic Review ✨</>
                )}
              </Button>
              <Button
                variant="llm"
                onClick={generateMoods}
                disabled={moodsLoading || !hasGeminiKey}
                className="justify-center gap-2"
                title={
                  hasGeminiKey
                    ? "Suggest watch moods and a snack pairing"
                    : "Set NEXT_PUBLIC_GEMINI_API_KEY to enable this action"
                }
              >
                {moodsLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Suggesting…
                  </>
                ) : (
                  <>Suggest Viewing Moods ✨</>
                )}
              </Button>
            </div>
            {!hasGeminiKey && (
              <p className="mt-3 text-xs text-purple-200/70">
                Provide <code className="text-purple-100">NEXT_PUBLIC_GEMINI_API_KEY</code> to unlock AI powered insights.
              </p>
            )}
          </div>

          {review && (
            <div className="rounded-3xl border border-purple-600/30 bg-purple-900/20 p-5 text-purple-100 shadow-lg shadow-purple-900/20 animate-fade-in">
              <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-purple-200">
                AI Critic&apos;s Take
              </h4>
              <p className="text-sm leading-relaxed italic">{review}</p>
            </div>
          )}

          {moods && (
            <div className="rounded-3xl border border-purple-600/30 bg-purple-900/20 p-5 text-purple-100 shadow-lg shadow-purple-900/20 animate-fade-in space-y-3">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-purple-200">
                Perfect Viewing Vibe
              </h4>
              <div className="flex flex-wrap gap-2">
                {moods.moods.map((mood) => (
                  <span
                    key={mood}
                    className="rounded-full bg-purple-600 px-3 py-1 text-xs font-semibold text-white shadow-md shadow-purple-900/40"
                  >
                    {mood}
                  </span>
                ))}
              </div>
              <p className="text-sm text-purple-100/90">
                🍿 Snack pairing:{" "}
                <span className="font-semibold text-white">
                  {moods.snack_pairing}
                </span>
              </p>
            </div>
          )}
        </aside>
      </section>
    </article>
  );
};

export default MovieDetailsClient;
