// lib/favorites.ts
import type { Movie } from "./types";

const KEY = "mf:favorites";

// Minimal storage facade: browser localStorage if present, else in-memory.
const memory: Record<string, string> = {};
const getStorage = (): Storage => {
  const ls = (globalThis as unknown as { localStorage?: Storage }).localStorage;
  if (ls) return ls;

  // In-memory fallback for SSR/Node
  return {
    getItem: (k: string) => (k in memory ? memory[k] : null),
    setItem: (k: string, v: string) => {
      memory[k] = v;
    },
    removeItem: (k: string) => {
      delete memory[k];
    },
    clear: () => {
      for (const k of Object.keys(memory)) delete memory[k];
    },
    key: (i: number) => Object.keys(memory)[i] ?? null,
    get length() {
      return Object.keys(memory).length;
    },
  } as Storage;
};

function read(): Movie[] {
  try {
    const raw = getStorage().getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    // basic shape guard: require id + title
    return parsed.filter(
      (m): m is Movie =>
        m &&
        typeof m === "object" &&
        typeof (m as Movie).id === "string" &&
        typeof (m as Movie).title === "string"
    );
  } catch {
    return [];
  }
}

function write(list: Movie[]) {
  try {
    getStorage().setItem(KEY, JSON.stringify(list));
  } catch {
    // ignore quota/serialization errors
  }
}

export const FavoritesStore = {
  list(): Movie[] {
    return read();
  },
  add(m: Movie) {
    const s = read();
    if (!s.some((x) => x.id === m.id)) {
      s.push(m);
      write(s);
    }
  },
  remove(id: string) {
    write(read().filter((x) => x.id !== id));
  },
  toggle(m: Movie) {
    if (this.has(m.id)) {
      this.remove(m.id);
    } else {
      this.add(m);
    }
  },
  has(id: string) {
    return read().some((x) => x.id === id);
  },
  /** helper for tests/debug */
  clear() {
    write([]);
  },
};
