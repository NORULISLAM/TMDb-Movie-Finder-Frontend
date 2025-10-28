"use client";

import { FavoritesStore } from "@/lib/favorites";
import type { Movie } from "@/lib/types";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const Ctx = createContext<{
  favorites: Movie[];
  isFavorite: (id: string) => boolean;
  toggle: (m: Movie) => void;
}>({ favorites: [], isFavorite: () => false, toggle: () => {} });

export const FavoritesProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [favorites, setFavorites] = useState<Movie[]>([]);

  useEffect(() => {
    setFavorites(FavoritesStore.list());
  }, []);

  const api = useMemo(
    () => ({
      favorites,
      isFavorite: (id: string) => favorites.some((f) => f.id === id),
      toggle: (m: Movie) => {
        FavoritesStore.toggle(m);
        setFavorites(FavoritesStore.list());
      },
    }),
    [favorites]
  );

  return React.createElement(Ctx.Provider, { value: api }, children);
};

export const useFavorites = () => useContext(Ctx);
