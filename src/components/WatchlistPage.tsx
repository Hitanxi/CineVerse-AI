import React from 'react';
import { Bookmark, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useMovieActions } from '@/hooks/useMovieActions';
import { MovieCard } from '@/components/MovieCard';
import { TrailerModal } from '@/components/TrailerModal';
import { MovieDetailModal } from '@/components/MovieDetailModal';

export function WatchlistPage() {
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

  return (
    <div className="space-y-12 pt-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black tracking-tighter uppercase italic">Your Archive</h1>
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Curated collection of your next watches</p>
      </div>

      {watchlist.length === 0 ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center space-y-6 rounded-[2.5rem] glass text-center">
          <div className="rounded-full bg-white/5 p-6">
            <Bookmark className="h-10 w-10 text-muted-foreground opacity-20" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold">Archive is Empty</h2>
            <p className="text-xs text-muted-foreground uppercase tracking-widest">Start curating your cinematic journey</p>
          </div>
          <Link
            to="/search"
            className="h-10 rounded-full px-8 bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-white/90 flex items-center justify-center transition-all"
          >
            Explore Universe
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {watchlist.map((movie: any) => (
            <MovieCard 
              key={movie.movieId} 
              movie={{
                id: movie.movieId,
                title: movie.title,
                posterUrl: movie.posterUrl,
                year: movie.year,
                genres: movie.genres || [],
                rating: 0,
                description: '',
                director: '',
                cast: []
              }} 
              onToggleWatchlist={toggleWatchlist}
              onRate={rateMovie}
              onWatchTrailer={watchTrailer}
              onOpenDetails={openDetails}
              isInWatchlist={true}
              isLoadingWatchlist={loadingIds[movie.movieId]?.watchlist}
              isLoadingTrailer={loadingIds[movie.movieId]?.trailer}
              isLoadingRating={loadingIds[movie.movieId]?.rating}
            />
          ))}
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

