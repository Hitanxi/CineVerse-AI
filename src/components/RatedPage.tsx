import React, { useState, useEffect } from 'react';
import { Star, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useAuth } from '@/components/AuthContext';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { MovieCard } from './MovieCard';
import { useMovieActions } from '@/hooks/useMovieActions';
import { TrailerModal } from '@/components/TrailerModal';
import { MovieDetailModal } from '@/components/MovieDetailModal';

export function RatedPage() {
  const { user, login } = useAuth();
  const [ratedMovies, setRatedMovies] = useState<any[]>([]);
  const { 
    watchTrailer, 
    trailerState, 
    closeTrailer, 
    toggleWatchlist, 
    isInWatchlist, 
    loadingIds,
    openDetails,
    detailsState,
    closeDetails
  } = useMovieActions();

  useEffect(() => {
    if (!user) return;

    const path = `users/${user.uid}/ratings`;
    const q = query(collection(db, path));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRatedMovies(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return unsubscribe;
  }, [user]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center pt-20 text-center">
        <h1 className="text-3xl font-bold">Please Sign In</h1>
        <p className="mb-6 text-muted-foreground">Sign in to see your rated movies.</p>
        <Button onClick={login} size="lg" className="rounded-2xl">Sign In</Button>
      </div>
    );
  }

  return (
    <div className="space-y-12 pt-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black tracking-tighter uppercase italic">My Reviews</h1>
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Your personal critical archive</p>
      </div>

      {ratedMovies.length === 0 ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center space-y-6 rounded-[2.5rem] glass text-center">
           <div className="rounded-full bg-white/5 p-6">
            <Star className="h-10 w-10 text-muted-foreground opacity-20" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold">No Reviews Yet</h2>
            <p className="text-xs text-muted-foreground uppercase tracking-widest">Share your thoughts on the world of cinema</p>
          </div>
          <Link
            to="/search"
            className="h-10 rounded-full px-8 bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-white/90 flex items-center justify-center transition-all"
          >
            Start Reviewing
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
           {ratedMovies.map((movie: any) => (
            <div key={movie.id} className="relative group">
               <MovieCard 
                movie={{
                  id: movie.movieId,
                  title: movie.title || 'Unknown Title',
                  posterUrl: movie.posterUrl || '',
                  year: movie.year || '',
                  genres: movie.genres || [],
                  rating: movie.rating,
                  description: '',
                  director: '',
                  cast: []
                }} 
                onWatchTrailer={watchTrailer}
                onToggleWatchlist={toggleWatchlist}
                onOpenDetails={openDetails}
                isInWatchlist={isInWatchlist(movie.movieId)}
                isLoadingWatchlist={loadingIds[movie.movieId]?.watchlist}
                isLoadingTrailer={loadingIds[movie.movieId]?.trailer}
                isLoadingRating={loadingIds[movie.movieId]?.rating}
              />
              <div className="absolute top-5 left-5 z-20">
                <div className="rounded-full bg-primary px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white shadow-2xl">
                  {movie.rating} / 10
                </div>
              </div>
            </div>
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
