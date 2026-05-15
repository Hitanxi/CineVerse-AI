import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

interface TrailerModalProps {
  isOpen: boolean;
  onClose: () => void;
  movieTitle: string;
  trailerUrl: string | null;
  isLoading: boolean;
}

export function TrailerModal({ isOpen, onClose, movieTitle, trailerUrl, isLoading }: TrailerModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl glass border-white/5 p-0 overflow-hidden rounded-2xl">
        <DialogHeader className="p-4 border-b border-white/5">
          <DialogTitle className="text-lg font-black tracking-tighter uppercase italic">
            Watch Trailer: <span className="text-primary">{movieTitle}</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="aspect-video w-full bg-black flex items-center justify-center">
          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Searching for official trailer...</p>
            </div>
          ) : trailerUrl ? (
            <iframe
              src={trailerUrl}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={`${movieTitle} Trailer`}
            />
          ) : (
            <div className="text-center p-8">
              <p className="text-sm font-bold opacity-60">Official trailer not found</p>
              <p className="text-[10px] uppercase font-black tracking-widest opacity-30 mt-2">Try searching on YouTube directly</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
