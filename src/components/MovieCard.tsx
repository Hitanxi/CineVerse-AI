import React from 'react';
import { Star, Plus, BookmarkCheck, Play } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Movie } from '@/services/geminiService';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface MovieCardProps {
  movie: Movie;
  onToggleWatchlist?: (movie: Movie) => void;
  onRate?: (movie: Movie, rating: number) => void;
  onWatchTrailer?: (movie: Movie) => void;
  onOpenDetails?: (movie: Movie) => void;
  isInWatchlist?: boolean;
  isLoadingWatchlist?: boolean;
  isLoadingTrailer?: boolean;
  isLoadingRating?: boolean;
}

export const MovieCard: React.FC<MovieCardProps> = ({ 
  movie, 
  onToggleWatchlist, 
  onRate, 
  onWatchTrailer, 
  onOpenDetails,
  isInWatchlist, 
  isLoadingWatchlist,
  isLoadingTrailer,
  isLoadingRating
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="h-full"
    >
      <Card 
        onClick={() => onOpenDetails?.(movie)}
        className="group glass h-full overflow-hidden rounded-2xl border-transparent p-3 transition-all hover:border-white/20 hover:shadow-2xl cursor-pointer"
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-muted">
          <img
            src={movie.posterUrl || `https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&q=80&w=600`}
            alt={movie.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&q=80&w=600';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          
          <div className="absolute top-2 right-2 flex gap-1">
            <Badge className="glass rounded-md border-none px-2 py-1 text-[10px] font-black tracking-wider text-white">
              <Star className="mr-1 h-3 w-3 fill-yellow-500 text-yellow-500 leading-none" />
              {movie.rating || 'N/A'}
            </Badge>
          </div>

          <div className="absolute top-2 left-2 flex flex-col gap-2">
            <Tooltip>
              <TooltipTrigger
                className={cn(
                  "glass h-8 w-8 rounded-full border-none text-white opacity-0 transition-all duration-300 group-hover:opacity-100 hover:bg-primary hover:text-white flex items-center justify-center outline-none transition-colors disabled:opacity-50 disabled:pointer-events-none",
                  movie.hasTrailer === false && "cursor-not-allowed opacity-20"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  if (movie.hasTrailer !== false) onWatchTrailer?.(movie);
                }}
                disabled={isLoadingTrailer || movie.hasTrailer === false}
              >
                {isLoadingTrailer ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <Play className={cn("h-4 w-4 fill-current", movie.hasTrailer === false && "opacity-50")} />
                )}
              </TooltipTrigger>
              <TooltipContent side="right">
                <p className="text-[10px] font-bold uppercase tracking-widest">
                  {isLoadingTrailer ? "Preparing..." : (movie.hasTrailer === false ? "Trailer Unavailable" : "Watch Trailer")}
                </p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                className="glass h-8 w-8 rounded-full border-none text-white opacity-0 transition-all duration-300 group-hover:opacity-100 hover:bg-yellow-500 hover:text-black flex items-center justify-center outline-none transition-colors disabled:opacity-50 disabled:pointer-events-none"
                onClick={(e) => {
                  e.stopPropagation();
                  const rating = prompt('Rate this movie (1-10):', '8');
                  if (rating) onRate?.(movie, parseInt(rating));
                }}
                disabled={isLoadingRating}
              >
                {isLoadingRating ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <Star className="h-4 w-4" />
                )}
              </TooltipTrigger>
              <TooltipContent side="right">
                <p className="text-[10px] font-bold uppercase tracking-widest">
                  {isLoadingRating ? "Saving..." : "Rate Movie"}
                </p>
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="absolute bottom-3 left-3 right-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <Tooltip>
              <TooltipTrigger
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatchlist?.(movie);
                }}
                disabled={isLoadingWatchlist}
                className={cn(
                  "w-full h-8 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center transition-all outline-none disabled:opacity-50 disabled:pointer-events-none",
                  isInWatchlist ? "glass text-white hover:bg-white/10" : "bg-white text-black hover:bg-white/90"
                )}
              >
                {isLoadingWatchlist ? (
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : isInWatchlist ? (
                  <>
                    <BookmarkCheck className="mr-1 h-3 w-3" />
                    Saved
                  </>
                ) : (
                  <>
                    <Plus className="mr-1 h-3 w-3" />
                    Add
                  </>
                )}
              </TooltipTrigger>
              <TooltipContent side="top">
                <p className="text-[10px] font-bold uppercase tracking-widest">
                  {isLoadingWatchlist ? "Processing..." : (isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist")}
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
        
        <div className="mt-4 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="line-clamp-1 text-xs font-bold tracking-tight text-foreground">{movie.title}</h3>
            <span className="text-[10px] font-black text-muted-foreground/40">{movie.year}</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
            <span className="line-clamp-1 truncate font-bold text-primary/80">Dir. {movie.director || 'Unknown'}</span>
            <span className="h-0.5 w-0.5 rounded-full bg-muted-foreground/30" />
            <span className="line-clamp-1 truncate">{movie.genres[0]}</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

