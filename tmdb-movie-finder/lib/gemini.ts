"use client";

type GenerationConfig = Record<string, unknown>;

export type GeminiSource = {
  uri: string;
  title: string;
};

export type GeminiResponse = {
  text: string;
  sources: GeminiSource[];
};

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY ?? "";
const GEMINI_MODEL =
  process.env.NEXT_PUBLIC_GEMINI_MODEL ?? "gemini-2.0-flash";
const MAX_RETRIES = 5;

const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${API_KEY}`;

export const hasGeminiKey = Boolean(API_KEY);

const delay = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Calls the Gemini API with exponential backoff.
 */
export const callGeminiApi = async (
  userQuery: string,
  systemInstruction: string,
  generationConfig: GenerationConfig = {},
  useGrounding = false
): Promise<GeminiResponse> => {
  if (!hasGeminiKey) {
    throw new Error("Gemini API key is not configured.");
  }

  const payload: Record<string, unknown> = {
    contents: [{ parts: [{ text: userQuery }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
  };

  if (useGrounding) {
    payload.tools = [{ google_search: {} }];
  }

  if (Object.keys(generationConfig).length > 0) {
    payload.generationConfig = generationConfig;
  }

  let lastError: unknown = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      const backoff =
        Math.pow(2, attempt) * 1000 + Math.floor(Math.random() * 1000);
      await delay(backoff);
    }

    try {
      const response = await fetch(GEMINI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if (response.status === 429 && attempt < MAX_RETRIES - 1) {
          lastError = new Error(`HTTP Error: ${response.status}`);
          continue;
        }
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const result = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
          groundingMetadata?: {
            groundingAttributions?: Array<{
              web?: { uri?: string; title?: string };
            }>;
          };
        }>;
      };

      const candidate = result.candidates?.[0];
      const text = candidate?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error("Invalid response structure from Gemini API.");
      }

      const sources =
        candidate?.groundingMetadata?.groundingAttributions
          ?.map((attribution) => ({
            uri: attribution.web?.uri ?? "",
            title: attribution.web?.title ?? "",
          }))
          .filter((source) => source.uri && source.title) ?? [];

      return { text, sources };
    } catch (error) {
      lastError = error;
      if (attempt === MAX_RETRIES - 1) throw error;
    }
  }

  throw lastError ?? new Error("Gemini API call failed after retries.");
};

