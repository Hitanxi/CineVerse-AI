import React, { useState, useEffect } from 'react';
import { Filter, SlidersHorizontal, Sparkles, Loader2, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MovieCard } from '@/components/MovieCard';
import { movieService, Movie } from '@/services/geminiService';
import { useMovieActions } from '@/hooks/useMovieActions';
import { motion, AnimatePresence } from 'motion/react';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { TrailerModal } from '@/components/TrailerModal';
import { MovieDetailModal } from '@/components/MovieDetailModal';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

const GENRES = [
  "Action", "Adventure", "Comedy", "Drama", "Sci-Fi", "Horror", "Thriller", 
  "Romance", "Documentary", "Animation", "Crime", "Mystery"
];

const YEARS = ["2024", "2023", "2022", "2021", "2020", "2010s", "2000s", "1990s", "1980s", "Classic"];

export function DiscoverPage() {
  const [results, setResults] = useState<Movie[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecsLoading, setIsRecsLoading] = useState(false);
  const [filters, setFilters] = useState({
    genres: [] as string[],
    yearRange: [1970, 2024],
    theme: '',
    cast: '',
    director: '',
    sortBy: 'newest'
  });
  const { 
    watchlist, 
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

  const fetchRecommendations = async () => {
    if (watchlist.length === 0 && filters.genres.length === 0) {
      setRecommendations([]);
      return;
    }
    
    setIsRecsLoading(true);
    try {
      const watchlistTitles = watchlist.map(m => m.title || m.movieTitle); // Handle both for safety
      const recs = await movieService.getRecommendations(watchlistTitles, filters.genres);
      setRecommendations(recs);
    } catch (error) {
      console.error("Failed to fetch recommendations:", error);
    } finally {
      setIsRecsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [watchlist.length, filters.genres.length]);

  const sortedResults = [...results].sort((a, b) => {
    const yearA = parseInt(a.year) || 0;
    const yearB = parseInt(b.year) || 0;
    
    switch (filters.sortBy) {
      case 'newest':
        return yearB - yearA;
      case 'oldest':
        return yearA - yearB;
      case 'rating-high':
        return b.rating - a.rating;
      case 'rating-low':
        return a.rating - b.rating;
      case 'cast-asc':
        const castA = a.cast?.[0] || '';
        const castB = b.cast?.[0] || '';
        return castA.localeCompare(castB);
      case 'director-asc':
        return (a.director || '').localeCompare(b.director || '');
      default:
        return 0;
    }
  });

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const [yearError, setYearError] = useState<string | null>(null);

  const handleYearChange = (index: number, value: string) => {
    const newYear = parseInt(value);
    const newRange = [...filters.yearRange];
    
    if (isNaN(newYear)) return;

    newRange[index] = newYear;

    // Validation logic
    if (newRange[0] > newRange[1]) {
      setYearError("Start year cannot be after end year");
    } else if (newRange[0] < 1950 || newRange[1] > 2024) {
      setYearError("Years must be between 1950 and 2024");
    } else {
      setYearError(null);
      handleFilterChange('yearRange', newRange);
    }
  };

  const handleSliderChange = (val: number[]) => {
    setYearError(null);
    handleFilterChange('yearRange', val);
  };

  const toggleGenre = (genre: string) => {
    setFilters(prev => {
      const genres = prev.genres.includes(genre)
        ? prev.genres.filter(g => g !== genre)
        : [...prev.genres, genre];
      return { ...prev, genres };
    });
  };

  const fetchResults = async () => {
    setIsLoading(true);
    // Convert array filters to strings for the AI service
    const movies = await movieService.discoverMovies({
      genre: filters.genres.join(', '),
      year: `${filters.yearRange[0]}-${filters.yearRange[1]}`,
      theme: filters.theme,
      cast: filters.cast,
      director: filters.director,
      sortBy: filters.sortBy
    });
    setResults(movies);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const clearFilters = () => {
    setFilters({
      genres: [],
      yearRange: [1970, 2024],
      theme: '',
      cast: '',
      director: '',
      sortBy: 'newest'
    });
  };

  return (
    <div className="space-y-12 pt-8 pb-20">
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-black tracking-tighter uppercase italic">Discovery Lab</h1>
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 max-w-xl">
          Advanced filtering engine leveraging neural networks to find your next cinematic obsession through complex thematic mapping.
        </p>
      </div>

      <div className="glass rounded-[2rem] p-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Genre Checkboxes */}
          <div className="lg:col-span-12 space-y-4">
            <label className="text-[10px] font-black uppercase tracking-widest opacity-40 pl-1">Genetic Genre (Select Multiple)</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((genre) => {
                const isActive = filters.genres.includes(genre);
                return (
                  <button
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                    className={cn(
                      "group flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all",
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

          {/* Temporal Range Slider */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex items-center justify-between pl-1">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40">Temporal Range</label>
              <div className="flex items-center gap-2">
                <input 
                  type="number"
                  min={1950}
                  max={filters.yearRange[1]}
                  value={filters.yearRange[0]}
                  onChange={(e) => handleYearChange(0, e.target.value)}
                  className="w-12 bg-transparent text-[10px] font-black text-primary border-none focus:ring-0 p-0 text-center"
                />
                <span className="text-[10px] opacity-20">—</span>
                <input 
                  type="number"
                  min={filters.yearRange[0]}
                  max={2024}
                  value={filters.yearRange[1]}
                  onChange={(e) => handleYearChange(1, e.target.value)}
                  className="w-12 bg-transparent text-[10px] font-black text-primary border-none focus:ring-0 p-0 text-center"
                />
              </div>
            </div>
            <div className="px-2 space-y-4">
              <Slider
                value={filters.yearRange}
                min={1950}
                max={2024}
                step={1}
                onValueChange={handleSliderChange}
                className={cn("py-4", yearError && "opacity-50")}
              />
              {yearError && (
                <motion.p 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[8px] font-black uppercase tracking-widest text-red-500 text-center"
                >
                  {yearError}
                </motion.p>
              )}
            </div>
            <div className="flex justify-between text-[8px] font-black opacity-20 uppercase tracking-widest px-1">
              <span>1950</span>
              <span>2024</span>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-2">
             <label className="text-[10px] font-black uppercase tracking-widest opacity-40 pl-1">Director</label>
             <Input 
                value={filters.director}
                onChange={(e) => handleFilterChange('director', e.target.value)}
                placeholder="Christopher Nolan..."
                className="glass rounded-xl border-none h-11 text-xs font-bold placeholder:opacity-30 focus-visible:ring-0"
             />
          </div>

          <div className="lg:col-span-3 space-y-2">
             <label className="text-[10px] font-black uppercase tracking-widest opacity-40 pl-1">Cast Members</label>
             <Input 
                value={filters.cast}
                onChange={(e) => handleFilterChange('cast', e.target.value)}
                placeholder="Leonardo DiCaprio..."
                className="glass rounded-xl border-none h-11 text-xs font-bold placeholder:opacity-30 focus-visible:ring-0"
             />
          </div>

          <div className="lg:col-span-3 space-y-2">
             <label className="text-[10px] font-black uppercase tracking-widest opacity-40 pl-1">Thematic Mapping</label>
             <Input 
                value={filters.theme}
                onChange={(e) => handleFilterChange('theme', e.target.value)}
                placeholder="Inception-like..."
                className="glass rounded-xl border-none h-11 text-xs font-bold placeholder:opacity-30 focus-visible:ring-0"
             />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-white/5">
          <div className="flex gap-2 flex-wrap">
             {filters.genres.map(g => (
               <Badge key={g} className="bg-primary/10 text-primary border-transparent rounded-full px-3 py-1 text-[10px] uppercase font-bold flex items-center gap-1">
                 {g}
                 <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => toggleGenre(g)} />
               </Badge>
             ))}
             {filters.theme && (
               <Badge className="glass border-transparent rounded-full px-3 py-1 text-[10px] uppercase font-bold flex items-center gap-1">
                 THEME: {filters.theme}
                 <X className="w-3 h-3 cursor-pointer hover:text-primary" onClick={() => handleFilterChange('theme', '')} />
               </Badge>
             )}
             {filters.director && (
               <Badge className="glass border-transparent rounded-full px-3 py-1 text-[10px] uppercase font-bold flex items-center gap-1">
                 DIR: {filters.director}
                 <X className="w-3 h-3 cursor-pointer hover:text-primary" onClick={() => handleFilterChange('director', '')} />
               </Badge>
             )}
             {filters.cast && (
               <Badge className="glass border-transparent rounded-full px-3 py-1 text-[10px] uppercase font-bold flex items-center gap-1">
                 CAST: {filters.cast}
                 <X className="w-3 h-3 cursor-pointer hover:text-primary" onClick={() => handleFilterChange('cast', '')} />
               </Badge>
             )}
          </div>
          <div className="flex gap-3">
             <Button variant="ghost" onClick={clearFilters} className="text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100">Reset</Button>
             <Button onClick={fetchResults} disabled={isLoading} className="h-10 rounded-full px-8 bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-white/90">
               {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Sparkles className="mr-2 h-4 w-4" /> Run Search</>}
             </Button>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {(recommendations.length > 0 || isRecsLoading) && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-primary" />
              <h2 className="text-xl font-black tracking-tight uppercase italic">Neural Affinities</h2>
              <div className="h-px flex-1 bg-primary/20" />
            </div>

            {isRecsLoading ? (
              <div className="flex h-32 items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Synthesizing personalized mapping...</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {recommendations.map((movie) => (
                  <div key={movie.id} className="transform scale-90 origin-top">
                    <MovieCard 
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
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <h2 className="text-xl font-black tracking-tight uppercase">Extracted results</h2>
            <div className="h-px flex-1 bg-white/5" />
          </div>
          
          <div className="flex items-center gap-3">
            <label className="text-[10px] font-black uppercase tracking-widest opacity-40 whitespace-nowrap">Sort By</label>
            <Select value={filters.sortBy} onValueChange={(val) => handleFilterChange('sortBy', val)}>
              <SelectTrigger className="glass rounded-full border-none h-9 w-[160px] text-[10px] font-bold uppercase tracking-widest ring-0 focus:ring-0">
                <SelectValue placeholder="Sort results" />
              </SelectTrigger>
              <SelectContent className="glass border-none rounded-xl">
                <SelectItem value="newest" className="text-[10px] font-bold uppercase focus:bg-white/10">Newest First</SelectItem>
                <SelectItem value="oldest" className="text-[10px] font-bold uppercase focus:bg-white/10">Oldest First</SelectItem>
                <SelectItem value="rating-high" className="text-[10px] font-bold uppercase focus:bg-white/10">Highest Rated</SelectItem>
                <SelectItem value="rating-low" className="text-[10px] font-bold uppercase focus:bg-white/10">Lowest Rated</SelectItem>
                <SelectItem value="cast-asc" className="text-[10px] font-bold uppercase focus:bg-white/10">Cast (A-Z)</SelectItem>
                <SelectItem value="director-asc" className="text-[10px] font-bold uppercase focus:bg-white/10">Director (A-Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedResults.map((movie) => (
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
          <div className="flex min-h-[300px] flex-col items-center justify-center text-center space-y-4 opacity-40">
             <SlidersHorizontal className="w-12 h-12" />
             <p className="text-xs font-black uppercase tracking-[0.2em]">Adjust parameters to initiate movie extraction</p>
          </div>
        )}
      </div>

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


