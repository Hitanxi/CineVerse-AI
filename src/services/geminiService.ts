import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

async function withRetry<T>(fn: () => Promise<T>, retries = 2, delay = 1500): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    // If it's a 429 (Too Many Requests), retry after a delay
    if (retries > 0 && (error?.status === 429 || error?.message?.includes("quota") || error?.message?.includes("429"))) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export interface Movie {
  id: string;
  title: string;
  year: string;
  rating: number;
  description: string;
  posterUrl: string;
  genres: string[];
  director: string;
  cast: string[];
  trailerUrl?: string;
  hasTrailer?: boolean;
}

const FALLBACK_TRENDING: Movie[] = [
  {
    id: "tt15239678",
    title: "Dune: Part Two",
    year: "2024",
    rating: 8.9,
    description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge.",
    posterUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=600",
    genres: ["Sci-Fi", "Adventure"],
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya"],
    hasTrailer: true
  },
  {
    id: "tt1160419",
    title: "Dune",
    year: "2021",
    rating: 8.0,
    description: "A noble family becomes embroiled in a war for control over the galaxy's most valuable asset.",
    posterUrl: "https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&q=80&w=600",
    genres: ["Sci-Fi", "Adventure"],
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya"],
    hasTrailer: true
  }
];

export const movieService = {
  async searchMovies(query: string, genres?: string[]): Promise<Movie[]> {
    if (!query) return [];
    
    try {
      const genreContext = genres && genres.length > 0 
        ? ` and specifically including these genres: ${genres.join(", ")}` 
        : "";
      
      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Search for movies related to: "${query}"${genreContext}. Provide a list of at least 5 movies with their details. For each movie, provide a REAL, WORKING image URL for the movie poster (preferably from TMDB, IMDB, or a high-quality movie database CDN).`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                year: { type: Type.STRING },
                rating: { type: Type.NUMBER },
                description: { type: Type.STRING },
                posterUrl: { 
                  type: Type.STRING,
                  description: "A valid, high-resolution direct image URL for the movie poster."
                },
                genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                director: { type: Type.STRING },
                cast: { type: Type.ARRAY, items: { type: Type.STRING } },
                hasTrailer: { type: Type.BOOLEAN },
              },
              required: ["id", "title", "year", "description", "genres", "hasTrailer", "posterUrl"],
            },
          },
        },
      }));

      return JSON.parse(response.text || "[]");
    } catch (error) {
      console.error("Error searching movies:", error);
      return [];
    }
  },

  async getRecommendations(watchlistTitles: string[], likedGenres: string[]): Promise<Movie[]> {
    try {
      const prompt = `Based on my interest in these movies: ${watchlistTitles.join(", ")} and genres: ${likedGenres.join(", ")}, recommend 6 movies I might like. Provide real data, including high-quality direct image URLs for the movie posters.`;
      
      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                year: { type: Type.STRING },
                rating: { type: Type.NUMBER },
                description: { type: Type.STRING },
                posterUrl: { 
                  type: Type.STRING,
                  description: "A valid, high-resolution direct image URL for the movie poster."
                },
                genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                hasTrailer: { type: Type.BOOLEAN },
              },
              required: ["id", "title", "year", "description", "genres", "hasTrailer", "posterUrl"],
            },
          },
        },
      }));

      return JSON.parse(response.text || "[]");
    } catch (error) {
      console.error("Error getting recommendations:", error);
      return FALLBACK_TRENDING; // Fallback to basic trending if recs fail
    }
  },

  async getTrendingMovies(): Promise<Movie[]> {
    try {
      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "List the top 10 trending movies right now. Include real details and high-quality direct image URLs for their posters.",
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                year: { type: Type.STRING },
                rating: { type: Type.NUMBER },
                description: { type: Type.STRING },
                posterUrl: { 
                  type: Type.STRING,
                  description: "A valid, high-resolution direct image URL for the movie poster."
                },
                genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                hasTrailer: { type: Type.BOOLEAN },
              },
              required: ["id", "title", "year", "description", "genres", "hasTrailer", "posterUrl"],
            },
          },
        },
      }));

      const results = JSON.parse(response.text || "[]");
      return results.length > 0 ? results : FALLBACK_TRENDING;
    } catch (error) {
      console.error("Error getting trending movies:", error);
      return FALLBACK_TRENDING;
    }
  },

  async discoverMovies(filters: {
    genre?: string;
    year?: string;
    rating?: string;
    theme?: string;
    cast?: string;
    director?: string;
    sortBy?: string;
  }): Promise<Movie[]> {
    try {
      const filterDesc = Object.entries(filters)
        .filter(([_, v]) => v)
        .map(([k, v]) => `${k}: ${v}`)
        .join(", ");
        
      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Discover movies with the following criteria: ${filterDesc}. Provide a list of 12 movies with real data and high-quality direct image URLs for posters. If sortBy is provided, try to order them accordingly in your response.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                year: { type: Type.STRING },
                rating: { type: Type.NUMBER },
                description: { type: Type.STRING },
                posterUrl: { 
                  type: Type.STRING,
                  description: "A valid, high-resolution direct image URL for the movie poster."
                },
                genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                director: { type: Type.STRING },
                cast: { type: Type.ARRAY, items: { type: Type.STRING } },
                hasTrailer: { type: Type.BOOLEAN },
              },
              required: ["id", "title", "year", "description", "genres", "hasTrailer", "posterUrl"],
            },
          },
        },
      }));

      return JSON.parse(response.text || "[]");
    } catch (error) {
      console.error("Error discovering movies:", error);
      return [];
    }
  },

  async getTrailerUrl(movieTitle: string, year: string): Promise<string | null> {
    try {
      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Find the official YouTube trailer URL for the movie "${movieTitle}" (${year}). Return only the URL if found, or null if not found.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      }));

      const text = response.text || "";
      const youtubeMatch = text.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
      
      if (youtubeMatch) {
        return `https://www.youtube.com/embed/${youtubeMatch[1]}?autoplay=1`;
      }
      
      // Fallback: search for any URL that looks like a youtube link
      const urlMatch = text.match(/https?:\/\/[^\s]+/);
      return urlMatch ? urlMatch[0] : null;
    } catch (error) {
      console.error("Error getting trailer URL:", error);
      return null;
    }
  },
};

