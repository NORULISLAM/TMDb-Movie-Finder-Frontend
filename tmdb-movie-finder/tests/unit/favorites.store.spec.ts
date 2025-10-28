import { FavoritesStore } from "@/lib/favorites";
import { beforeEach, describe, expect, it } from "vitest";

type Movie = {
  id: string;
  title: string;
  overview: string;
  posterUrl: string;
  backdropUrl: string;
  releaseDate: string;
  voteAverage: number;
  tagline?: string;
};

class StorageMock implements Storage {
  private store: Record<string, string> = {};
  clear(): void {
    this.store = {};
  }
  getItem(key: string): string | null {
    return this.store[key] ?? null;
  }
  key(index: number): string | null {
    return Object.keys(this.store)[index] ?? null;
  }
  removeItem(key: string): void {
    delete this.store[key];
  }
  setItem(key: string, value: string): void {
    this.store[key] = value;
  }
  get length(): number {
    return Object.keys(this.store).length;
  }
}

declare global {
  var localStorage: Storage; // allow test-time global
}

// Intentionally override for test env

globalThis.localStorage = new StorageMock();

const m: Movie = {
  id: "1",
  title: "A",
  overview: "",
  posterUrl: "",
  backdropUrl: "",
  releaseDate: "",
  voteAverage: 0,
};

describe("FavoritesStore", () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  it("adds & checks", () => {
    FavoritesStore.add(m);
    expect(FavoritesStore.has("1")).toBe(true);
  });

  it("toggle add/remove", () => {
    FavoritesStore.toggle(m);
    FavoritesStore.toggle(m);
    expect(FavoritesStore.has("1")).toBe(false);
  });

  it("remove is idempotent", () => {
    FavoritesStore.remove("nope");
    expect(FavoritesStore.list().length).toBe(0);
  });

  it("ignores duplicate add", () => {
    FavoritesStore.add(m);
    FavoritesStore.add(m);
    expect(FavoritesStore.list().length).toBe(1);
  });

  it("handles corrupted JSON gracefully", () => {
    globalThis.localStorage.setItem("mf:favorites", "{oops");
    expect(FavoritesStore.list()).toEqual([]);
  });
});
