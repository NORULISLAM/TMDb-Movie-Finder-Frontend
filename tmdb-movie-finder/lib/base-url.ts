const strip = (u: string) => u.replace(/\/+$/, "");

export const getBaseUrl = (): string => {
  // Client: use relative paths
  if (typeof window !== "undefined") return "";

  const { NEXT_PUBLIC_SITE_URL, APP_URL, VERCEL_URL } = process.env;
  if (NEXT_PUBLIC_SITE_URL) return strip(NEXT_PUBLIC_SITE_URL);
  if (APP_URL) return strip(APP_URL);
  if (VERCEL_URL) return `https://${strip(VERCEL_URL)}`;

  // Local dev fallback
  return "http://localhost:3000";
};
