import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  serverTimestamp,
  getDocs,
  where
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { Movie } from './geminiService';

export const dbService = {
  async addToWatchlist(userId: string, movie: Movie) {
    const path = `users/${userId}/watchlist/${movie.id}`;
    try {
      await setDoc(doc(db, path), {
        movieId: movie.id,
        title: movie.title,
        posterUrl: movie.posterUrl || '',
        year: movie.year,
        genres: movie.genres,
        addedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async removeFromWatchlist(userId: string, movieId: string) {
    const path = `users/${userId}/watchlist/${movieId}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  subscribeToWatchlist(userId: string, callback: (movies: any[]) => void) {
    const path = `users/${userId}/watchlist`;
    const q = query(collection(db, path));
    return onSnapshot(q, (snapshot) => {
      const movies = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(movies);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  async rateMovie(userId: string, movieId: string, rating: number, comment?: string) {
    const path = `users/${userId}/ratings/${movieId}`;
    try {
      await setDoc(doc(db, path), {
        movieId,
        rating,
        comment: comment || '',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async addToHistory(userId: string, movie: Movie) {
    const path = `users/${userId}/history/${movie.id}`;
    try {
      await setDoc(doc(db, path), {
        movieId: movie.id,
        title: movie.title,
        posterUrl: movie.posterUrl || '',
        year: movie.year,
        watchedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  subscribeToHistory(userId: string, callback: (movies: any[]) => void) {
    const path = `users/${userId}/history`;
    const q = query(collection(db, path));
    return onSnapshot(q, (snapshot) => {
      const movies = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a: any, b: any) => (b.watchedAt?.seconds || 0) - (a.watchedAt?.seconds || 0));
      callback(movies);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  }
};
