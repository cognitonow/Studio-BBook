
import { Heart, X } from 'lucide-react';

interface SwipeButtonsProps {
  onLike: () => void;
  onDislike: () => void;
}

export function SwipeButtons({ onLike, onDislike }: SwipeButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-8 mt-8">
      <button 
        type="button"
        onClick={onDislike} 
        className="p-4 rounded-full bg-white shadow-lg transform transition-transform hover:scale-110 active:scale-95"
        aria-label="Dislike"
      >
        <X className="w-8 h-8 text-red-500" />
      </button>
      <button 
        type="button"
        onClick={onLike} 
        className="p-6 rounded-full bg-white shadow-lg transform transition-transform hover:scale-110 active:scale-95"
        aria-label="Like"
      >
        <Heart className="w-10 h-10 text-green-400 fill-current" />
      </button>
    </div>
  );
}
