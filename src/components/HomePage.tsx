import React, { useEffect, useState } from 'react';
import { movieService, Movie } from '@/services/geminiService';
import { MovieCard } from '@/components/MovieCard';
import { Sparkles, TrendingUp, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'motion/react';
import { useMovieActions } from '@/hooks/useMovieActions';
import { useAuth } from '@/components/AuthContext';
import { TrailerModal } from '@/components/TrailerModal';
import { MovieDetailModal } from '@/components/MovieDetailModal';
import { cn } from '@/lib/utils';

export function HomePage() {
  const { user } = useAuth();
  const [trending, setTrending] = useState<Movie[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { 
    toggleWatchlist, 
    isInWatchlist, 
    watchlist,
    loadingIds, 
    rateMovie, 
    watchTrailer, 
    trailerState, 
    closeTrailer,
    openDetails,
    detailsState,
    closeDetails,
    history 
  } = useMovieActions();

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const trend = await movieService.getTrendingMovies();
        setTrending(trend);
        
        // Dynamic recommendations based on user data
        let recs: Movie[] = [];
        if (user && (history.length > 0 || watchlist.length > 0)) {
          const titles = [...new Set([
            ...history.map(m => m.title),
            ...watchlist.map(m => m.title)
          ])].slice(0, 5);
          
          const genres = [...new Set([
            ...watchlist.flatMap(m => m.genres || [])
          ])].slice(0, 3);

          recs = await movieService.getRecommendations(titles, genres.length > 0 ? genres : undefined);
        } else {
          // Default recommendations for new users
          recs = await movieService.getRecommendations(['The Dark Knight', 'Interstellar'], ['Sci-Fi', 'Action']);
        }
        setRecommendations(recs);
      } catch (error) {
        console.error("Error loading home page data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [user, history.length, watchlist.length]);

  const heroMovie = trending[0] || {
    id: 'aethelgard-prime',
    title: 'Aethelgard Prime',
    year: '2025',
    rating: 9.4,
    description: 'In a world where memories are traded like currency, one rogue analyst discovers a glitch in the collective consciousness that could rewrite human history.',
    posterUrl: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&q=80&w=2000',
    genres: ['Sci-Fi', 'Thriller', 'Noir'],
    director: 'Elias Thorne',
    cast: ['Sora Valkyrie', 'Julian Mars']
  };

  if (isLoading && trending.length === 0) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground animate-pulse">Initializing your cinema experience...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Banner */}
      <section className="relative h-[450px] overflow-hidden rounded-[2rem] glass group">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" 
          style={{ backgroundImage: `url(${heroMovie.posterUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=2000'})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent" />
        
        <div className="relative h-full flex flex-col justify-end p-8 md:p-14 lg:w-2/3">
          <motion.div
            key={heroMovie.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="mb-4 flex items-center gap-3">
              <span className="px-2.5 py-1 bg-primary text-black text-[10px] font-black uppercase tracking-widest rounded-sm">TRENDING #1</span>
              <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">
                {heroMovie.genres?.join(' • ') || 'Featured Movie'} {heroMovie.year && `• ${heroMovie.year}`}
              </span>
            </div>
            <h1 className="mb-4 text-5xl font-black leading-none md:text-7xl tracking-tighter uppercase italic text-white">
              {heroMovie.title}
            </h1>
            <p className="mb-8 text-base text-white/80 max-w-xl line-clamp-3 leading-relaxed font-medium text-white">
              {heroMovie.description}
            </p>
            <div className="flex flex-wrap gap-4">
              <Button 
                onClick={() => watchTrailer(heroMovie)}
                size="lg" 
                className="h-12 rounded-full px-10 bg-primary text-black font-black text-sm uppercase tracking-widest hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all active:scale-95"
              >
                Watch Trailer
              </Button>
              <Button 
                onClick={() => toggleWatchlist(heroMovie)}
                size="lg" 
                variant="secondary" 
                className={`h-12 rounded-full px-10 glass font-black text-sm uppercase tracking-widest border-none transition-all active:scale-95 ${
                  isInWatchlist(heroMovie.id) ? "bg-white text-black hover:bg-white/90" : "text-white hover:bg-white/10"
                }`}
              >
                {isInWatchlist(heroMovie.id) ? 'Saved' : '+ Add Watchlist'}
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Recently Watched Section */}
      {history.length > 0 && (
        <section>
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-black tracking-tight uppercase italic flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-primary" />
                Continue Watching
              </h2>
              <div className="h-px flex-1 w-24 bg-white/5 hidden md:block" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
            {history.slice(0, 6).map((item) => {
              const movie: Movie = {
                id: item.movieId,
                title: item.title,
                year: item.year,
                posterUrl: item.posterUrl,
                genres: [],
                description: '',
                director: '',
                cast: [],
                rating: 0
              };
              return (
                <MovieCard 
                  key={item.id} 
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
              );
            })}
          </div>
        </section>
      )}

      {/* Trending Section */}
      <section>
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-black tracking-tight uppercase">Trending Now</h2>
            <div className="h-px flex-1 w-24 bg-white/5 hidden md:block" />
          </div>
          <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest opacity-50 hover:opacity-100">View All</Button>
        </div>
        
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {trending.map((movie) => (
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
      </section>

      {/* Recommendations Section */}
      <section className="rounded-[2.5rem] glass p-8 md:p-12">
        <div className="mb-10 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-black tracking-tight uppercase italic">Personalized For You</h2>
            <div className="h-px flex-1 w-24 bg-white/5 hidden md:block" />
          </div>
          <p className="text-[10px] uppercase tracking-widest font-bold opacity-40">AI-powered suggestions based on your profile</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.map((movie) => (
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

      </section>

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
