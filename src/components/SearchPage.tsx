import React, { useState, useEffect, useCallback } from 'react';
import { Search as SearchIcon, Loader2, Sparkles, SlidersHorizontal, Check, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { movieService, Movie } from '@/services/geminiService';
import { MovieCard } from '@/components/MovieCard';
import { ScrollArea } from '@/components/ui/scroll-area';
import { motion, AnimatePresence } from 'motion/react';
import { useMovieActions } from '@/hooks/useMovieActions';
import { TrailerModal } from '@/components/TrailerModal';
import { MovieDetailModal } from '@/components/MovieDetailModal';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const GENRES = [
  "Action", "Adventure", "Comedy", "Drama", "Sci-Fi", "Horror", "Thriller", 
  "Romance", "Documentary", "Animation", "Crime", "Mystery"
];

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [results, setResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { 
    toggleWatchlist, 
    isInWatchlist, 
    loadingIds, 
    rateMovie, 
    watchTrailer, 
    trailerState, 
    closeTrailer,
    openDetails,
    detailsState,
    closeDetails 
  } = useMovieActions();

  const fetchResults = async (searchQuery: string, genres: string[] = selectedGenres) => {
    if (!searchQuery.trim() && genres.length === 0) return;
    setIsLoading(true);
    const movies = await movieService.searchMovies(searchQuery, genres);
    setResults(movies);
    setIsLoading(false);
    setShowSuggestions(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResults(query);
  };

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev => {
      const next = prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : [...prev, genre];
      
      // If we have a query, re-fetch automatically or wait for search?
      // Let's re-fetch if there's a query to make it responsive
      if (query.trim()) {
        fetchResults(query, next);
      }
      return next;
    });
  };

  // Simple debounce for suggestions
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length > 2) {
        // In a real app we'd have a specific endpoint, here we just use search results as suggestions
        // or ask Gemini for suggestions
        setSuggestions(['Trending Movies', 'Marvel Cinematic Universe', 'Best Horror 2024', 'Sci-Fi Classics']);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="space-y-12 pb-20 pt-8">
      <div className="mx-auto max-w-2xl text-center">
        <motion.h1 
          className="mb-4 text-4xl font-black tracking-tighter md:text-6xl uppercase italic"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          Find Your <span className="text-primary italic">Essence</span>
        </motion.h1>
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Precision search through the cinematic universe</p>
      </div>

      <div className="relative mx-auto max-w-2xl">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1 group">
            <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => query.length > 2 && setShowSuggestions(true)}
              placeholder="Search titles, directors, genres..."
              className="h-12 pl-11 rounded-full glass border-transparent focus-visible:border-white/20 focus-visible:ring-0 transition-all text-sm font-medium"
            />
          </div>
          <Button type="submit" size="lg" className="h-12 rounded-full px-8 bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-white/90">
            Search
          </Button>
        </form>

        <AnimatePresence>
          {showSuggestions && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute left-0 right-0 top-full z-50 mt-4 rounded-2xl glass p-2 shadow-2xl"
            >
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setQuery(suggestion);
                    fetchResults(suggestion);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all hover:bg-white/5 group"
                >
                  <Sparkles className="h-4 w-4 text-primary opacity-50 group-hover:opacity-100" />
                  <span className="text-xs font-bold">{suggestion}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black uppercase tracking-widest opacity-40 pl-1">Refine by Genre</label>
            {selectedGenres.length > 0 && (
              <button 
                onClick={() => {
                  setSelectedGenres([]);
                  if (query.trim()) fetchResults(query, []);
                }}
                className="text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity flex items-center gap-1"
              >
                Clear all <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((genre) => {
              const isActive = selectedGenres.includes(genre);
              return (
                <button
                  key={genre}
                  onClick={() => toggleGenre(genre)}
                  className={cn(
                    "group flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest transition-all",
                    isActive 
                      ? "bg-primary text-white shadow-lg shadow-primary/20" 
                      : "glass hover:border-white/20 text-muted-foreground"
                  )}
                >
                  {isActive ? <Check className="h-3 w-3" /> : <div className="h-3 w-3 rounded-sm border border-white/20 group-hover:border-white/40" />}
                  {genre}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center pt-20 text-muted-foreground">
          <Loader2 className="mb-4 h-10 w-10 animate-spin text-primary" />
          <p>Scouring the film archives...</p>
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((movie) => (
            <MovieCard 
              key={movie.id} 
              movie={movie} 
              onToggleWatchlist={toggleWatchlist}
              onRate={rateMovie}
              onWatchTrailer={watchTrailer}
              onOpenDetails={openDetails}
              isInWatchlist={isInWatchlist(movie.id)}
              isLoadingWatchlist={loadingIds[movie.id]?.watchlist}
              isLoadingTrailer={loadingIds[movie.id]?.trailer}
              isLoadingRating={loadingIds[movie.id]?.rating}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center pt-20 text-center opacity-50">
          <div className="mb-6 rounded-3xl bg-accent p-8">
            <SlidersHorizontal className="h-12 w-12 text-muted-foreground" />
          </div>
          <p className="text-xl font-medium">No results yet. Try searching for something above!</p>
        </div>
      )}

      <TrailerModal 
        isOpen={trailerState.isOpen}
        onClose={closeTrailer}
        movieTitle={trailerState.movieTitle}
        trailerUrl={trailerState.trailerUrl}
        isLoading={trailerState.isLoading}
      />

      <MovieDetailModal 
        isOpen={detailsState.isOpen}
        onClose={closeDetails}
        movie={detailsState.movie}
        onWatchTrailer={watchTrailer}
        onToggleWatchlist={toggleWatchlist}
        isInWatchlist={detailsState.movie ? isInWatchlist(detailsState.movie.id) : false}
      />
    </div>
  );
}
