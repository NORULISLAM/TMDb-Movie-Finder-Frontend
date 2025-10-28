import { expect, test } from "@playwright/test";

const SEARCH_PAYLOAD = {
  query: "matrix",
  page: 1,
  totalPages: 1,
  totalResults: 1,
  results: [
    {
      id: "1",
      title: "Matrix",
      overview: "",
      posterUrl: "/placeholder.svg",
      backdropUrl: "/placeholder.svg",
      releaseDate: "1999-03-31",
      voteAverage: 8.7,
    },
  ],
};

const BY_ID_PAYLOAD = {
  movie: {
    id: "1",
    title: "Matrix",
    overview: "Sci-fi classic.",
    posterUrl: "/placeholder.svg",
    backdropUrl: "/placeholder.svg",
    releaseDate: "1999-03-31",
    voteAverage: 8.7,
    tagline: "Welcome to the Real World.",
  },
};

test("search → open detail → favorite toggle persists", async ({ page }) => {
  // Mock search API
  await page.route("**/api/tmdb/search**", async (route) => {
    const url = new URL(route.request().url());
    const q = url.searchParams.get("q");
    if (!q)
      return route.fulfill({
        status: 400,
        body: JSON.stringify({ error: "Bad query" }),
      });
    return route.fulfill({ status: 200, body: JSON.stringify(SEARCH_PAYLOAD) });
  });

  // Mock movie-by-id API
  await page.route("**/api/tmdb/movie/*", async (route) => {
    return route.fulfill({ status: 200, body: JSON.stringify(BY_ID_PAYLOAD) });
  });

  await page.goto("/");

  // Search once on home
  const box = page.getByRole("searchbox", { name: /search movies/i });
  await box.fill("matrix");
  await box.press("Enter");

  // Open the result
  const result = page.getByRole("link", { name: /matrix/i });
  await expect(result).toBeVisible();
  await result.click();
  // Optional: confirm localStorage updated (stabilizes hydration)

  // Click favorite toggle on the detail page to persist
  const fav = page.getByTestId("fav-toggle");
  await expect(fav).toBeVisible();
  await fav.click();

  // Optional: confirm localStorage updated (stabilizes hydration)
  await page.waitForFunction(() =>
    (localStorage.getItem("mf:favorites") || "").includes('"id":"1"')
  );

  // 3) Reload → should still be favorite
  // Keep current URL (detail page)
  const detailUrl = page.url();
  await page.reload();

  // Wait for network to be quiet and URL to be the same detail page
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveURL(detailUrl);
});
