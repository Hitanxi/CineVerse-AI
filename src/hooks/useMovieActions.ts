import { useState, useEffect } from 'react';
import { dbService } from '@/services/dbService';
import { useAuth } from '@/components/AuthContext';
import { Movie, movieService } from '@/services/geminiService';
import { toast } from 'sonner';

export function useMovieActions() {
  const { user, login } = useAuth();
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingIds, setLoadingIds] = useState<Record<string, { watchlist?: boolean; trailer?: boolean; rating?: boolean }>>({});
  
  // Trailer state
  const [trailerState, setTrailerState] = useState<{
    isOpen: boolean;
    movieTitle: string;
    movieYear: string;
    trailerUrl: string | null;
    isLoading: boolean;
  }>({
    isOpen: false,
    movieTitle: '',
    movieYear: '',
    trailerUrl: null,
    isLoading: false,
  });

  // Details modal state
  const [detailsState, setDetailsState] = useState<{
    isOpen: boolean;
    movie: Movie | null;
  }>({
    isOpen: false,
    movie: null,
  });

  useEffect(() => {
    if (!user) {
      setWatchlist([]);
      setHistory([]);
      return;
    }

    const unsubWatchlist = dbService.subscribeToWatchlist(user.uid, (movies) => {
      setWatchlist(movies);
    });

    const unsubHistory = dbService.subscribeToHistory(user.uid, (movies) => {
      setHistory(movies);
    });

    return () => {
      unsubWatchlist();
      unsubHistory();
    };
  }, [user]);

  const openDetails = (movie: Movie) => {
    setDetailsState({
      isOpen: true,
      movie: movie,
    });
  };

  const closeDetails = () => {
    setDetailsState(prev => ({ ...prev, isOpen: false }));
  };

  const toggleWatchlist = async (movie: Movie) => {
    if (!user) {
      toast.info('Please sign in to manage your watchlist', {
        action: {
          label: 'Sign In',
          onClick: () => login(),
        },
      });
      return;
    }

    const isInWatchlist = watchlist.some((item) => item.movieId === movie.id);
    
    setLoadingIds(prev => ({ ...prev, [movie.id]: { ...prev[movie.id], watchlist: true } }));
    try {
      if (isInWatchlist) {
        await dbService.removeFromWatchlist(user.uid, movie.id);
        toast.success(`Removed ${movie.title} from watchlist`);
      } else {
        await dbService.addToWatchlist(user.uid, movie);
        toast.success(`Added ${movie.title} to watchlist`);
      }
    } catch (error) {
      toast.error('Failed to update watchlist');
    } finally {
      setLoadingIds(prev => ({ ...prev, [movie.id]: { ...prev[movie.id], watchlist: false } }));
    }
  };

  const rateMovie = async (movie: Movie, rating: number) => {
    if (!user) {
      toast.info('Please sign in to rate movies', {
        action: {
          label: 'Sign In',
          onClick: () => login(),
        },
      });
      return;
    }

    if (isNaN(rating) || rating < 1 || rating > 10) {
      toast.error('Please enter a valid rating between 1 and 10');
      return;
    }

    setLoadingIds(prev => ({ ...prev, [movie.id]: { ...prev[movie.id], rating: true } }));
    try {
      await dbService.rateMovie(user.uid, movie.id, rating);
      toast.success(`You rated ${movie.title} ${rating}/10!`);
    } catch (error) {
      toast.error('Failed to save rating');
    } finally {
      setLoadingIds(prev => ({ ...prev, [movie.id]: { ...prev[movie.id], rating: false } }));
    }
  };

  const watchTrailer = async (movie: Movie) => {
    setLoadingIds(prev => ({ ...prev, [movie.id]: { ...prev[movie.id], trailer: true } }));
    
    // Add to history if user is signed in
    if (user) {
      dbService.addToHistory(user.uid, movie).catch(err => console.error("Error adding to history:", err));
    }

    setTrailerState({
      isOpen: true,
      movieTitle: movie.title,
      movieYear: movie.year,
      trailerUrl: null,
      isLoading: true,
    });

    try {
      const url = await movieService.getTrailerUrl(movie.title, movie.year);
      setTrailerState(prev => ({
        ...prev,
        trailerUrl: url,
        isLoading: false,
      }));
    } catch (error) {
      setTrailerState(prev => ({
        ...prev,
        isLoading: false,
      }));
      toast.error('Could not find trailer');
    } finally {
      setLoadingIds(prev => ({ ...prev, [movie.id]: { ...prev[movie.id], trailer: false } }));
    }
  };

  const closeTrailer = () => {
    setTrailerState(prev => ({ ...prev, isOpen: false, trailerUrl: null }));
  };

  return {
    watchlist,
    history,
    toggleWatchlist,
    rateMovie,
    loadingIds,
    watchTrailer,
    trailerState,
    closeTrailer,
    openDetails,
    detailsState,
    closeDetails,
    isInWatchlist: (movieId: string) => watchlist.some((item) => item.movieId === movieId),
  };
}
