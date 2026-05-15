import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Movie } from '@/services/geminiService';
import { Button } from '@/components/ui/button';
import { Star, Clock, Calendar, Users, Film, PlayCircle, Bookmark, Plus, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { motion } from 'motion/react';

interface MovieDetailModalProps {
  movie: Movie | null;
  isOpen: boolean;
  onClose: () => void;
  onWatchTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  isInWatchlist: boolean;
}

export function MovieDetailModal({ 
  movie, 
  isOpen, 
  onClose,
  onWatchTrailer,
  onToggleWatchlist,
  isInWatchlist
}: MovieDetailModalProps) {
  if (!movie) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl glass border-none p-0 overflow-hidden rounded-[2rem] gap-0">
        <div className="relative aspect-video w-full overflow-hidden">
          <img 
            src={movie.posterUrl || 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&q=80&w=1200'} 
            className="w-full h-full object-cover grayscale-[0.3] brightness-75 transition-transform duration-700 hover:scale-105"
            alt={movie.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent" />
          
          <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <Badge className="bg-primary text-black font-black text-[10px] px-3 py-1 uppercase tracking-wider rounded-sm">
                  {movie.year}
                </Badge>
                {movie.genres?.map(genre => (
                  <Badge key={genre} variant="secondary" className="glass text-white border-none font-bold text-[10px] px-3 py-1 uppercase tracking-wider">
                    {genre}
                  </Badge>
                ))}
              </div>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic text-white mb-6">
                {movie.title}
              </h2>
              
              <div className="flex flex-wrap gap-4">
                <Button 
                  onClick={() => onWatchTrailer(movie)}
                  className="h-12 rounded-full px-8 bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-white/90"
                >
                  <PlayCircle className="mr-2 h-4 w-4" /> Watch Trailer
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={() => onToggleWatchlist(movie)}
                  className={`h-12 rounded-full px-8 glass font-black text-xs uppercase tracking-widest border-none transition-all ${isInWatchlist ? 'bg-primary text-black hover:bg-primary/90' : 'text-white hover:bg-white/10'}`}
                >
                  {isInWatchlist ? <Check className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                  {isInWatchlist ? 'In Archive' : 'Add to Archive'}
                </Button>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="p-8 md:p-12 bg-[#050505] grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4">Synopsis</h3>
              <p className="text-lg text-white/80 leading-relaxed font-medium">
                {movie.description}
              </p>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-8">
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4 flex items-center gap-2">
                  <Film className="w-3 h-3" /> Director
                </h3>
                <p className="font-black uppercase tracking-tight text-white">{movie.director || 'Unknown'}</p>
              </div>
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4 flex items-center gap-2">
                  <Star className="w-3 h-3" /> Rating
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-4xl font-black italic tracking-tighter text-white">
                    {movie.rating?.toFixed(1) || 'N/A'}
                  </span>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} className={`w-3 h-3 ${i <= (movie.rating || 0)/2 ? 'fill-yellow-500 text-yellow-500' : 'text-white/20'}`} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8 lg:border-l lg:border-white/5 lg:pl-12">
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4 flex items-center gap-2">
                <Users className="w-3 h-3" /> Cast
              </h3>
              <div className="flex flex-col gap-3">
                {movie.cast?.map(actor => (
                  <p key={actor} className="text-xs font-bold uppercase tracking-widest text-white/60 hover:text-primary transition-colors cursor-default">
                    {actor}
                  </p>
                )) || <p className="text-xs font-bold opacity-30">N/A</p>}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
