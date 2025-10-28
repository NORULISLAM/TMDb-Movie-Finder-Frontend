import { searchMovies } from "@/lib/tmdb";
import { describe, expect, it, vi } from "vitest";

describe("tmdb adapter", () => {
  it("throws on non-ok search", async () => {
    const fakeFetch = vi.fn(async () => ({ ok: false, status: 500 }));
    // We intentionally override global fetch in the test env:
    vi.stubGlobal("fetch", fakeFetch);

    await expect(searchMovies("a")).rejects.toThrow();

    // cleanup
    vi.unstubAllGlobals();
  });
});
